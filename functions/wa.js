/* Lógica de WhatsApp para Comandas La 53.
   Separada de index.js para poder probarla sin Firebase.
   Recibe "db" (Firestore Admin), "FV" (FieldValue) y "cfg" (proveedor, claves). */
'use strict';

const API360 = 'https://waba-v2.360dialog.io';
const GRAPH = 'https://graph.facebook.com/v23.0';

const TIPOS = { image: 'Imagen', audio: 'Nota de voz', video: 'Video', document: 'Documento', sticker: 'Sticker', contacts: 'Contacto', order: 'Pedido de catálogo', unsupported: 'Mensaje no compatible' };

/* Texto legible de un mensaje de WhatsApp (formato Cloud API) */
function textoDe(m) {
  if (!m || typeof m !== 'object') return { tipo: 'otro', texto: '' };
  const t = m.type;
  if (t === 'text') return { tipo: 'text', texto: String(m.text && m.text.body || '') };
  if (t === 'interactive') {
    const i = m.interactive || {};
    const r = i.button_reply || i.list_reply || {};
    return { tipo: 'text', texto: String(r.title || '') };
  }
  if (t === 'button') return { tipo: 'text', texto: String(m.button && m.button.text || '') };
  if (t === 'location') {
    const l = m.location || {};
    const lat = Number(l.latitude), lng = Number(l.longitude);
    const partes = [l.name, l.address].filter(Boolean).join(' · ');
    return { tipo: 'location', texto: 'Ubicación' + (partes ? ': ' + partes : ''), loc: isFinite(lat) && isFinite(lng) ? { lat, lng, nombre: String(l.name || ''), dir: String(l.address || '') } : null };
  }
  if (t === 'reaction') return { tipo: 'reaction', texto: '' };
  const media = m[t] || {};
  const nombre = TIPOS[t] || 'Mensaje';
  return { tipo: t || 'otro', texto: '[' + nombre + ']' + (media.caption ? ' ' + media.caption : '') };
}

const corto = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 90 ? s.slice(0, 89) + '…' : s; };

/* Guarda un mensaje una sola vez (Meta reintenta los webhooks) */
async function crearUnaVez(ref, data) {
  try { await ref.create(data); return true; }
  catch (e) { if (e && (e.code === 6 || e.code === 'already-exists' || /already exists/i.test(String(e.message)))) return false; throw e; }
}

const idSeguro = s => String(s || '').replace(/[\/]/g, '_').slice(0, 300) || null;
const refMsg = (db, id) => { const c = db.collection('wa_msgs'), k = idSeguro(id); return k ? c.doc(k) : c.doc(); };

/* Procesa el cuerpo de un webhook (360dialog reenvía el mismo formato de Meta) */
async function procesarWebhook(db, FV, body, opts = {}) {
  const res = { entrantes: 0, ecos: 0, estados: 0, nuevosChats: [] };
  const entries = Array.isArray(body && body.entry) ? body.entry : [];
  for (const en of entries) {
    for (const ch of (Array.isArray(en.changes) ? en.changes : [])) {
      const v = ch.value || {};
      const nombres = {};
      (v.contacts || []).forEach(c => { if (c && c.wa_id) nombres[c.wa_id] = c.profile && c.profile.name || ''; });

      // Mensajes que escribe el cliente
      for (const m of (v.messages || [])) {
        const wa = String(m.from || '').replace(/\D/g, '');
        if (!wa) continue;
        const x = textoDe(m);
        if (x.tipo === 'reaction') continue;
        const ts = (Number(m.timestamp) || Math.floor(Date.now() / 1000)) * 1000;
        const ref = refMsg(db, m.id);
        const nuevo = await crearUnaVez(ref, { chat: wa, dir: 'in', tipo: x.tipo, texto: x.texto, ts, wamid: String(m.id || ''), ...(x.loc ? { loc: x.loc } : {}) });
        if (!nuevo) continue;
        res.entrantes++;
        const cref = db.collection('wa_chats').doc(wa);
        const antes = await cref.get();
        const prev = antes.exists ? antes.data() : null;
        const upd = { wa, ultimo: corto(x.texto), ultimoTs: ts, ultimoIn: ts, ultimoDir: 'in', noLeidos: FV.increment(1) };
        if (nombres[wa]) upd.nombre = nombres[wa];
        if (x.loc) upd.loc = x.loc;
        if (!prev) upd.creado = ts;
        await cref.set(upd, { merge: true });
        if (!prev || !prev.ultimoIn || ts - prev.ultimoIn > 12 * 3600e3) res.nuevosChats.push({ wa, nombre: nombres[wa] || (prev && prev.nombre) || '' });
      }

      // Mensajes que el negocio escribe desde el celular (coexistencia)
      for (const m of (v.message_echoes || [])) {
        const wa = String(m.to || '').replace(/\D/g, '');
        if (!wa) continue;
        const x = textoDe(m);
        if (x.tipo === 'reaction') continue;
        const ts = (Number(m.timestamp) || Math.floor(Date.now() / 1000)) * 1000;
        const ya = m.id ? await db.collection('wa_msgs').where('wamid', '==', String(m.id)).limit(1).get() : { empty: true };
        if (!ya.empty) continue;
        const nuevo = await crearUnaVez(refMsg(db, m.id), { chat: wa, dir: 'out', tipo: x.tipo, texto: x.texto, ts, wamid: String(m.id || ''), estado: 'enviado', por: 'celular' });
        if (!nuevo) continue;
        res.ecos++;
        await db.collection('wa_chats').doc(wa).set({ wa, ultimo: corto(x.texto), ultimoTs: ts, ultimoDir: 'out', noLeidos: 0 }, { merge: true });
      }

      // Confirmaciones: enviado, entregado, leído, fallido
      for (const s of (v.statuses || [])) {
        if (!s || !s.id) continue;
        const q = await db.collection('wa_msgs').where('wamid', '==', String(s.id)).limit(1).get();
        if (q.empty) continue;
        const d = q.docs[0];
        const nuevo = s.status === 'failed' ? 'error' : s.status === 'sent' ? 'enviado' : s.status === 'delivered' ? 'entregado' : s.status === 'read' ? 'leido' : null;
        if (!nuevo) continue;
        const act = d.data().estado;
        const rank = e => ({ pendiente: 0, enviado: 1, entregado: 2, leido: 3, error: 9 })[e] ?? 0;
        if (nuevo !== 'error' && rank(act) >= rank(nuevo)) continue;
        const patch = { estado: nuevo };
        if (nuevo === 'error') patch.error = explicarError((s.errors || [])[0]);
        await d.ref.update(patch);
        res.estados++;
      }
    }
  }
  return res;
}

function explicarError(e) {
  if (!e) return 'WhatsApp no entregó el mensaje.';
  const c = Number(e.code);
  if (c === 131047 || c === 470) return 'Pasaron más de 24 horas desde el último mensaje del cliente: WhatsApp solo deja responder dentro de esas 24 horas. Escríbele desde el celular o espera a que te escriba.';
  if (c === 131026) return 'El número no puede recibir el mensaje (quizá no tiene WhatsApp).';
  if (c === 131049 || c === 131050) return 'WhatsApp no entregó el mensaje para cuidar la experiencia del cliente.';
  if (c === 190 || c === 401) return 'La clave de la API (WA_TOKEN) no es válida o venció.';
  return (e.title || e.message || 'Error de WhatsApp') + (e.code ? ' (' + e.code + ')' : '');
}

/* Envía un texto por 360dialog o por la API oficial de Meta */
async function enviarTexto(cfg, to, texto, fetchFn = fetch) {
  const body = { messaging_product: 'whatsapp', recipient_type: 'individual', to: String(to), type: 'text', text: { body: String(texto).slice(0, 4096), preview_url: false } };
  let url, headers = { 'Content-Type': 'application/json' };
  if (cfg.proveedor === 'meta') {
    if (!cfg.phoneId) throw new Error('Falta WA_PHONE_ID (identificador del número en Meta).');
    url = GRAPH + '/' + cfg.phoneId + '/messages'; headers.Authorization = 'Bearer ' + cfg.token;
  } else { url = API360 + '/messages'; headers['D360-API-KEY'] = cfg.token; }
  const r = await fetchFn(url, { method: 'POST', headers, body: JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { j = null; }
  if (!r.ok) { const err = new Error(explicarError(j && j.error || { code: r.status, message: 'HTTP ' + r.status })); err.respuesta = j; throw err; }
  const id = j && j.messages && j.messages[0] && j.messages[0].id;
  return String(id || '');
}

/* Envía un mensaje que la app (o un aviso automático) dejó en wa_msgs con estado "pendiente" */
async function enviarPendiente(db, cfg, ref, m, fetchFn) {
  if (!m || m.dir !== 'out' || m.estado !== 'pendiente') return null;
  const texto = String(m.texto || '').trim();
  if (!texto || !m.chat) { await ref.update({ estado: 'error', error: 'Mensaje vacío.' }); return 'error'; }
  try {
    const wamid = await enviarTexto(cfg, m.chat, texto, fetchFn);
    await ref.update({ estado: 'enviado', wamid, enviado: Date.now() });
    await db.collection('wa_chats').doc(String(m.chat)).set({ ultimo: corto(texto), ultimoTs: Date.now(), ultimoDir: 'out' }, { merge: true });
    return 'enviado';
  } catch (e) {
    await ref.update({ estado: 'error', error: String(e.message || e).slice(0, 400) });
    return 'error';
  }
}

const fmt = n => '$' + Math.round(Number(n) || 0).toLocaleString('es-CO').replace(/,/g, '.');
function rellenar(plantilla, o) {
  const items = (o.items || []).map(i => (i.q || 1) + ' ' + i.n).join(', ');
  return String(plantilla || '')
    .replace(/\{nombre\}/g, String(o.cliente || '').split(' ')[0] || '')
    .replace(/\{num\}/g, String(o.num || ''))
    .replace(/\{total\}/g, fmt(o.total))
    .replace(/\{domiciliario\}/g, String(o.domiciliario || 'nuestro domiciliario'))
    .replace(/\{productos\}/g, items)
    .replace(/[ \t]+([,.!?])/g, '$1').replace(/ {2,}/g, ' ').trim();
}

const DEF = {
  saludoActivo: false,
  saludo: '¡Hola {nombre}! 👋 Gracias por escribir a Comidas Rápidas La 53. Cuéntanos qué quieres pedir y la dirección de entrega.',
  saludoMenu: true,
  recibidoActivo: true,
  recibido: '✅ ¡Recibimos tu pedido #{num}! Total: {total}. Ya lo estamos preparando.',
  caminoActivo: true,
  camino: '🛵 Tu pedido #{num} va en camino con {domiciliario}. ¡Buen provecho!',
};
async function leerAjustes(db) {
  try { const s = await db.collection('config').doc('whatsapp').get(); return { ...DEF, ...(s.exists ? s.data() : {}) }; }
  catch (e) { return { ...DEF }; }
}

function textoCarta(menu) {
  const items = Array.isArray(menu && menu.items) ? menu.items : [];
  if (!items.length) return '';
  const porCat = {};
  items.forEach(p => { const c = p.c || 'Otros'; (porCat[c] = porCat[c] || []).push(p); });
  return '📋 *Nuestra carta*\n' + Object.keys(porCat).map(c => '\n*' + c + '*\n' + porCat[c].map(p => '• ' + p.n + ' — ' + fmt(p.p)).join('\n')).join('\n');
}

/* Deja en cola un mensaje automático (el disparador de wa_msgs lo envía) */
async function encolar(db, chat, texto, por) {
  texto = String(texto || '').trim();
  if (!chat || !texto) return null;
  return db.collection('wa_msgs').add({ chat: String(chat), dir: 'out', tipo: 'text', texto: texto.slice(0, 4096), estado: 'pendiente', por: por || 'auto', ts: Date.now() });
}

async function saludar(db, nuevosChats) {
  if (!nuevosChats.length) return 0;
  const a = await leerAjustes(db);
  if (!a.saludoActivo) return 0;
  let carta = '';
  if (a.saludoMenu) { try { const s = await db.collection('config').doc('menu').get(); carta = textoCarta(s.exists ? s.data() : null); } catch (e) { carta = ''; } }
  let n = 0;
  for (const c of nuevosChats) {
    const t = rellenar(a.saludo, { cliente: c.nombre }) + (carta ? '\n\n' + carta : '');
    if (await encolar(db, c.wa, t, 'auto')) n++;
  }
  return n;
}

/* Avisos al cliente cuando cambia un pedido que vino de WhatsApp */
async function avisoPedido(db, antes, despues) {
  if (!despues || !despues.wa) return null;
  // Solo a clientes que ya escribieron al negocio
  const chat = await db.collection('wa_chats').doc(String(despues.wa)).get();
  if (!chat.exists) return null;
  const a = await leerAjustes(db);
  if (!antes) {
    if (a.recibidoActivo && despues.estado !== 'cancelado') return (await encolar(db, despues.wa, rellenar(a.recibido, despues), 'auto')) ? 'recibido' : null;
    return null;
  }
  if (despues.tipo === 'domicilio' && despues.estado === 'entregado' && antes.estado !== 'entregado' && a.caminoActivo)
    return (await encolar(db, despues.wa, rellenar(a.camino, despues), 'auto')) ? 'camino' : null;
  return null;
}

/* Comparación de tiempo constante para la clave del webhook */
function claveOk(crypto, recibida, esperada) {
  const a = Buffer.from(String(recibida || '')), b = Buffer.from(String(esperada || ''));
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function configurar360(cfg, urlWebhook, fetchFn = fetch) {
  const r = await fetchFn(API360 + '/v1/configs/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', 'D360-API-KEY': cfg.token }, body: JSON.stringify({ url: urlWebhook }) });
  let j = null; try { j = await r.json(); } catch (e) { j = null; }
  return { ok: r.ok, status: r.status, respuesta: j };
}

module.exports = { textoDe, procesarWebhook, enviarTexto, enviarPendiente, rellenar, leerAjustes, textoCarta, encolar, saludar, avisoPedido, claveOk, configurar360, explicarError, DEF };
