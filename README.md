# Comandas La 53

App de **Comidas Rápidas La 53** para tomar pedidos (mesa, para llevar y domicilio), pantalla de cocina con tiempos, despacho con domiciliarios, caja protegida con clave e impresión de comprobantes. Funciona en cualquier navegador (computador, tablet o celular) y usa **Firebase** como base de datos en tiempo real. Se publica gratis con **GitHub Pages**.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La aplicación |
| `firebase-config.js` | **Aquí pegas los datos de tu proyecto de Firebase** y los del comprobante |
| `firestore.rules` | Reglas de seguridad para pegar en Firebase |
| `logo.png`, `icon-*.png`, `apple-touch-icon.png`, `manifest.json` | Logo e íconos para instalarla en el celular |
| `.nojekyll` | Le indica a GitHub Pages que publique los archivos tal cual |

---

## Parte 1 — Firebase (la base de datos)

### 1. Crear el proyecto
1. Entra a <https://console.firebase.google.com> con una cuenta de Google del negocio.
2. **Agregar proyecto** → nombre (ej. `comandas-la53`) → puedes desactivar Google Analytics → **Crear**.

### 2. Crear la base de datos
1. **Compilación → Firestore Database → Crear base de datos**.
2. **Modo de producción**. Ubicación: `southamerica-east1 (São Paulo)` o `nam5`. No se puede cambiar después.

### 3. Reglas de seguridad
1. En Firestore, pestaña **Reglas**.
2. Borra lo que hay y pega todo `firestore.rules`.
3. **Cambia `dueno@tucorreo.com` por el correo del dueño** → **Publicar**.

### 4. Usuarios
1. **Compilación → Authentication → Comenzar** → activa **Correo electrónico/contraseña**.
2. **Usuarios → Agregar usuario**: crea el del **dueño** (mismo correo de las reglas) y los de los empleados (ej. `cocina@la53.com`, `caja@la53.com`).

Solo los usuarios que crees pueden entrar. **Solo el dueño** ve la pestaña Caja, los gastos y las facturas.

### 5. Conectar la app
1. Engranaje ⚙ → **Configuración del proyecto** → **Tus apps** → botón **`</>`** (Web) → registra la app (no marques Hosting).
2. Copia los valores de `firebaseConfig` en `firebase-config.js`.
3. Escribe el correo del dueño en `OWNER_EMAIL`.
4. En `NEGOCIO`, escribe NIT, dirección, teléfono y tamaño de papel (`80mm` o `58mm`).

> Los datos de `firebaseConfig` **no son secretos**: Google los diseñó para ir dentro de páginas públicas. Lo que protege tu información son las reglas de seguridad del paso 3 y los usuarios del paso 4.

---

## Parte 2 — Publicar en GitHub Pages

### 1. Subir los archivos
1. Crea una cuenta en <https://github.com> (gratis).
2. Arriba a la derecha **+ → New repository**. Nombre: `comandas-la53`. Elige **Public** (GitHub Pages gratis requiere repositorio público) → **Create repository**.
3. En el repositorio nuevo: **uploading an existing file** (o **Add file → Upload files**).
4. Arrastra **todos los archivos de esta carpeta** (no la carpeta, su contenido). Si `.nojekyll` no se ve en tu computador, no pasa nada, la app funciona igual.
5. Abajo, **Commit changes**.

### 2. Activar GitHub Pages
1. En el repositorio: **Settings → Pages**.
2. En **Source** elige **Deploy from a branch**, rama **main**, carpeta **/ (root)** → **Save**.
3. Espera 1 o 2 minutos y recarga la página. Arriba aparece el enlace, por ejemplo:
   `https://tu-usuario.github.io/comandas-la53/`

### 3. Autorizar el dominio en Firebase (obligatorio)
1. Firebase → **Authentication → Configuración → Dominios autorizados → Agregar dominio**.
2. Escribe `tu-usuario.github.io` (sin `https://` y sin `/comandas-la53`).

Sin este paso el inicio de sesión no funciona.

### 4. Actualizar la app más adelante
En GitHub abre el archivo (por ejemplo `firebase-config.js`) → ícono del lápiz ✏️ → cambia → **Commit changes**. En 1 o 2 minutos se actualiza para todos. Si un equipo sigue viendo la versión anterior, recarga con `Ctrl + F5`.

---

## Parte 3 — Usarla en cada dispositivo

- **Computador de la caja:** abre el enlace en Chrome y guárdalo en favoritos. Desde el ícono de instalar en la barra de direcciones puedes dejarla como app de escritorio.
- **Celulares y tablets:**
  - Android (Chrome): menú ⋮ → **Agregar a la pantalla principal** o **Instalar app**.
  - iPhone/iPad (Safari): botón Compartir → **Agregar a inicio**.
  Queda con el logo de La 53 y se abre a pantalla completa.
- **Cocina:** entra con un usuario de empleado, abre **Cocina**, toca **Activar sonido** y **Pantalla completa**.

### Primer uso (con el usuario del dueño)
1. **Menú:** reemplaza el menú de ejemplo por tus productos → **Guardar menú**. Agrega los **domiciliarios**.
2. **Caja:** crea tu clave (6 a 8 números). También activa la clave para **editar o eliminar pedidos** en Despacho.

---

## Impresión de comprobantes

- Se imprime al enviar cada pedido si está marcada **"Imprimir comprobante al enviar"**. Cada equipo recuerda su elección.
- En Despacho, botón **Imprimir** para reimprimir.
- Impresora térmica de 80 mm o 58 mm en el computador de la caja, como **predeterminada** y con el tamaño de papel correcto.
- **Imprimir directo sin ventana de confirmación (Chrome en Windows):** clic derecho en el acceso directo de Chrome → **Propiedades** → en **Destino**, al final y después de las comillas, agrega ` --kiosk-printing`. Cierra todas las ventanas de Chrome y ábrelo desde ese acceso directo.

> Este comprobante **no reemplaza la factura electrónica de la DIAN**. Si tu negocio está obligado a facturar electrónicamente, hazlo con un proveedor autorizado.

---

## Preguntas frecuentes

**¿Cuánto cuesta?** Nada para este uso. El plan gratuito de Firebase (Spark) da unas 50.000 lecturas y 20.000 escrituras al día, y GitHub Pages es gratis.

**¿El repositorio público deja ver mis ventas?** No. En GitHub solo está el programa. Los pedidos, gastos y la clave están en Firebase, y solo los ven los usuarios que tú creaste, según las reglas de seguridad.

**¿Olvidé la clave de la Caja?** Firebase → Firestore → borra los documentos `secreto/pin` y `config/autoriza`. Al entrar a Caja te pedirá una nueva.

**¿Cómo cambio la contraseña de un empleado o lo saco?** Firebase → Authentication → Usuarios → los tres puntos junto al usuario.

**¿Cambiar el correo del dueño?** En `firebase-config.js` **y** en las reglas de Firestore.

**Para probar en el computador sin publicar:** abre una terminal en la carpeta, ejecuta `npx serve .` y entra a `http://localhost:3000` (`localhost` ya viene autorizado en Firebase). No funciona abriendo `index.html` con doble clic.
