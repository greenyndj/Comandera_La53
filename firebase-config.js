// ============================================================
//  Comandas La 53 - Configuración de la base de datos
// ============================================================
//  1) Datos del proyecto de Firebase
//     (Firebase > Configuración del proyecto > Tus apps > App web).
//  2) OWNER_EMAIL: correo del dueño. Solo ese correo podrá abrir la
//     Caja, ver gastos y cambiar la clave. Debe ser el MISMO correo
//     que pongas en las reglas de Firestore (firestore.rules).
// ============================================================

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDUZISBh5XH2agiXd2aadITprUcdFdRsDU",
  authDomain: "comandas-la53.firebaseapp.com",
  projectId: "comandas-la53",
  storageBucket: "comandas-la53.firebasestorage.app",
  messagingSenderId: "280091036763",
  appId: "1:280091036763:web:45d89c5d8a1e7d3786037e"
};

window.OWNER_EMAIL = "greenyndj@gmail.com";

// ============================================================
//  Datos que salen impresos en el comprobante de cada pedido.
//  Deja en "" lo que no quieras que aparezca.
//  papel: "80mm" o "58mm" según tu impresora térmica.
// ============================================================
window.NEGOCIO = {
  nombre: "Comidas Rápidas La 53",
  nit: "",
  direccion: "",
  telefono: "",
  titulo: "COMPROBANTE DE VENTA",
  pie: "¡Gracias por su compra!",
  papel: "80mm"
};
