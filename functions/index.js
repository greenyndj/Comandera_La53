/* Funciones de Firebase para WhatsApp — Comandas La 53
   - whatsapp:        recibe los mensajes de WhatsApp (webhook) y los guarda en Firestore
   - waEnviar:        envía los mensajes que el personal escribe en la pestaña WhatsApp
   - waAvisosPedido:  avisa al cliente cuando su pedido se recibe y cuando sale a domicilio
   Las claves NO van en este archivo: se guardan como secretos de Firebase (ver README). */
'use strict';
const { onRequest } = require('firebase-functions/v2/https');
const { onDocumentCreated, onDocumentWritten } = require('firebase-functions/v2/firestore');
const { defineSecret, defineString } = require('firebase-functions/params');
const { setGlobalOptions } = require('firebase-functions/v2');
const admin = require('firebase-admin');
const crypto = require('crypto');
const W = require('./wa');

admin.initializeApp();
const db = admin.firestore();
const FV = admin.firestore.FieldValue;

// Debe ser la misma región de tu base Firestore (ver functions/.env)
const REGION = defineString('WA_REGION', { default: 'us-central1' });
setGlobalOptions({ region: REGION, maxInstances: 3, memory: '256MiB' });

// "360dialog" (tu mismo número, con proveedor) o "meta" (conexión directa)
const PROVEEDOR = defineString('WA_PROVEEDOR', { default: '360dialog' });
const PHONE_ID = defineString('WA_PHONE_ID', { default: '' });          // solo para "meta"
const VERIFY = defineString('WA_VERIFY_TOKEN', { default: 'la53' });    // solo para "meta"
const TOKEN = defineSecret('WA_TOKEN');                                  // API key de 360dialog o token de Meta
const CLAVE = defineSecret('WA_WEBHOOK_KEY');                            // clave larga inventada por ti

const cfg = () => ({ proveedor: PROVEEDOR.value(), phoneId: PHONE_ID.value(), token: TOKEN.value() });

exports.whatsapp = onRequest({ secrets: [TOKEN, CLAVE], cors: false }, async (req, res) => {
  // Verificación inicial de Meta (solo conexión directa)
  if (req.method === 'GET' && req.query['hub.mode'] === 'subscribe') {
    if (req.query['hub.verify_token'] === VERIFY.value() && W.claveOk(crypto, req.query.k, CLAVE.value())) return res.status(200).send(String(req.query['hub.challenge'] || ''));
    return res.sendStatus(403);
  }
  if (!W.claveOk(crypto, req.query.k, CLAVE.value())) return res.sendStatus(403);

  // Abrir este enlace una vez en el navegador conecta 360dialog con esta función
  if (req.method === 'GET') {
    if (req.query.configurar === '1' && PROVEEDOR.value() !== 'meta') {
      const proyecto = process.env.GCLOUD_PROJECT || JSON.parse(process.env.FIREBASE_CONFIG || '{}').projectId;
      const urlFinal = 'https://' + REGION.value() + '-' + proyecto + '.cloudfunctions.net/whatsapp?k=' + encodeURIComponent(req.query.k);
      const r = await W.configurar360(cfg(), urlFinal);
      res.set('Content-Type', 'text/html; charset=utf-8');
      return res.status(r.ok ? 200 : 500).send(r.ok
        ? '<h2>✅ Listo</h2><p>360dialog enviará los mensajes de WhatsApp a la app de Comandas La 53. Ya puedes cerrar esta página.</p>'
        : '<h2>❌ No se pudo conectar</h2><p>Revisa que el secreto WA_TOKEN tenga la API key correcta de 360dialog.</p><pre>' + String(JSON.stringify(r.respuesta || r.status)).replace(/</g, '&lt;') + '</pre>');
    }
    return res.status(200).send('Webhook de WhatsApp de Comandas La 53 activo.');
  }
  if (req.method !== 'POST') return res.sendStatus(405);

  try {
    const r = await W.procesarWebhook(db, FV, req.body || {});
    if (r.nuevosChats.length) await W.saludar(db, r.nuevosChats);
  } catch (e) {
    console.error('Webhook WhatsApp', e);
  }
  // Siempre 200 para que el proveedor no reintente sin fin
  return res.sendStatus(200);
});

exports.waEnviar = onDocumentCreated({ document: 'wa_msgs/{id}', secrets: [TOKEN] }, async (ev) => {
  const snap = ev.data;
  if (!snap) return;
  await W.enviarPendiente(db, cfg(), snap.ref, snap.data());
});

exports.waAvisosPedido = onDocumentWritten('orders/{id}', async (ev) => {
  const antes = ev.data && ev.data.before && ev.data.before.exists ? ev.data.before.data() : null;
  const despues = ev.data && ev.data.after && ev.data.after.exists ? ev.data.after.data() : null;
  await W.avisoPedido(db, antes, despues);
});
