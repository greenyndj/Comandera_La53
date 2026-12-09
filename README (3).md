# Comandas La 53

App de **Comidas Rápidas La 53** para tomar pedidos (mesa, para llevar y domicilio), pantalla de cocina con tiempos, despacho con domiciliarios, roles (administrador, mesero y cocina), cuentas del negocio e impresión de comprobantes. Funciona en cualquier navegador (computador, tablet o celular) y usa **Firebase** como base de datos en tiempo real. Se publica gratis con **GitHub Pages**.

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
0. **Cuentas → Ajustes → Usuarios y roles:** asigna el rol de cada cuenta (mesero, cocina o administrador).
1. **Menú → Productos:** reemplaza el menú de ejemplo por tus productos → **Guardar menú**.
   **Menú → Domiciliarios:** agrega quienes llevan los domicilios.
   **Menú → Promociones del mes:** crea las promociones con precio, lo que incluyen y sus fechas. Solo aparecen en Tomar pedido mientras estén vigentes y activas.
2. **Caja → Crear clave de autorización** (6 a 8 números). Con ella autorizas a los meseros a **editar pedidos**.

---

## Turnos (también nocturnos)

Todo se organiza por **turno**, no por la medianoche: un turno puede empezar un día y terminar al día siguiente.

- **Abrir turno:** botón en la barra de arriba (Tomar pedido, Cocina, Despacho o Caja). Se elige la **jornada** (la fecha del turno; si se abre antes de las 5 a. m. propone el día anterior) y la **base de caja** (efectivo con el que se empieza).
- Mientras no haya turno abierto **no se pueden tomar pedidos**; la app lo avisa y ofrece abrirlo.
- Todo lo del turno queda junto aunque pase la medianoche: la cocina y Despacho no se vacían a las 12, la numeración sigue y las ventas cuentan para la **jornada** en que se abrió el turno (en Caja y en Cuentas).
- **Cerrar turno:** se escribe el **efectivo contado** en caja. El administrador ve en el cierre las ventas por medio de pago y el efectivo esperado; el mesero solo escribe lo contado.
- **Arqueo** (en Caja, solo administrador): base + ventas en efectivo − gastos pagados en efectivo = **efectivo esperado**, comparado con lo contado: **Cuadra**, **Sobra** o **Falta**.
- Los pedidos que queden sin terminar (en cocina, listos sin entregar o mesas por cobrar) **pasan solos al siguiente turno** cuando se abra; sus ventas siguen contando para la jornada en que se hicieron.
- Pueden abrir y cerrar turnos el **administrador y el mesero**. La cocina solo ve si hay turno abierto.
- Al abrir el primer turno, los pedidos de las últimas horas que se hicieron antes de esta actualización se pasan a ese turno.

> Requiere las reglas de `firestore.rules` actualizadas (colecciones `turnos` y `config/turno`).

---

## Roles: quién ve qué

| Rol | Ve |
|---|---|
| **Administrador** | Todas las pestañas: Tomar pedido, Cocina, Despacho, Caja, Cuentas, Inventario y Menú |
| **Mesero** | Abrir y cerrar turnos, Tomar pedido, Cocina (solo seguimiento, sin mover pedidos) y la Carta (menú y promociones, sin poder cambiar precios). Puede **editar un pedido** desde Cocina si el administrador escribe la **clave de autorización** |
| **Cocina** | Solo la pantalla de Cocina |

- El correo de `OWNER_EMAIL` (el dueño) es **siempre administrador**.
- El administrador entra a Caja, Inventario y Cuentas **sin clave**, y edita o elimina pedidos en Despacho sin clave.
- **Editar pedidos en despacho** (listos o entregados): solo se cambian pago, cliente, teléfono, dirección, domiciliario y notas; los **productos quedan bloqueados**. Al guardar un pedido *listo*, la app pregunta si debe volver a la cocina (por defecto no; si dices que sí, aparece con la etiqueta **Devuelto**). Los pedidos que siguen en cocina sí permiten cambiar productos.
- **Cliente, teléfono y dirección son opcionales** en todos los tipos de pedido; solo el número de mesa es obligatorio en pedidos en mesa.
- La **clave de autorización** se crea y se cambia en **Caja → Crear / Cambiar clave de autorización**. Sirve para que un administrador autorice en el celular del mesero la edición de un pedido. Al editar un pedido en preparación o listo, vuelve a la cocina marcado como **Modificado**.
- Para dar acceso a alguien: 1) crea su cuenta en Firebase → **Authentication → Usuarios → Agregar usuario**; 2) en la app, **Cuentas → Ajustes → Usuarios y roles**, escribe el correo y elige el rol.
- Una cuenta **sin rol** no puede entrar (ve un aviso para pedirle el rol al administrador).
- Los roles se hacen cumplir en las reglas de Firebase (`firestore.rules`), no solo en la pantalla.

---

## Cuentas (antes la app Caja La 53)

Pestaña solo para administradores con: **Semana, Mes, Facturas, Gastos, Obligaciones, Cierre de mes y Ajustes**.

- **Ventas del día:** se llenan solas con los pedidos (efectivo, transferencias, tarjeta). En **Semana** los días con pedidos salen como *Sin confirmar*: tócalos para revisarlos, corrígelos si no cuadran con la caja y **confirma**. También puedes **Confirmar N días** de una vez. Solo lo confirmado cuenta en el balance, el mes y el cierre. Las mesas *por cobrar* no se incluyen hasta que se cobren.
- **Caja del día** sigue automática como siempre. Los gastos y facturas que registras ahí aparecen en Cuentas y al revés (es un solo registro).
- **Facturas** pueden cargar productos al inventario con su precio de compra. **Consumo del día** descuenta del mismo inventario.
- **Obligaciones** (arriendo, servicios, créditos): al pagarlas se registra el gasto y, si es mensual, se crea la del mes siguiente.

### Pasar los datos de la app Caja La 53

1. Abre la app anterior (Caja La 53) → **Ajustes → Copiar respaldo**.
2. En esta app: **Cuentas → Ajustes → Copia de seguridad**, pega el texto y toca **Restaurar respaldo**.
3. Se pasan ventas (quedan confirmadas), facturas, gastos, obligaciones, ganancias reales por semana, días cerrados y el inventario (productos con precio de compra y su historial). Si un producto ya existe en el inventario con el mismo nombre, conserva su cantidad actual y solo se completan el precio, el proveedor y la categoría.

Los gastos que tenías en la Caja del día se pasan solos a Cuentas la primera vez que el administrador abre la pestaña.

---

## Inventario

La pestaña **Inventario** es solo para administradores y se abre directo, sin clave.

- **Existencias:** crea cada insumo o producto (pan, carne, queso, gaseosas, empaques, servilletas, gas…) con su unidad, la cantidad actual, el mínimo para avisar, la categoría, el **precio de compra** y el proveedor. Arriba ves el **valor del inventario** (cantidad × precio de compra). Botones por insumo: **+ Entrada** (compras), **− Salida** (consumo, daños, uso manual), **Ajustar conteo** (pones la cantidad real contada) y **Editar**.
- **Recetas:** para cada producto y promoción indica qué insumos gasta **una unidad** (ej. Hamburguesa sencilla = 1 pan + 1 carne + 1 tajada de queso). Cada pedido descuenta eso automáticamente. Si se **edita** un pedido se ajusta la diferencia, y si se **elimina** se devuelve lo descontado.
- **Movimientos:** historial de los últimos 150 movimientos (pedidos, entradas, salidas, ajustes).
- Los insumos **bajos** o **agotados** aparecen primero y la pestaña muestra cuántos hay.
- Los productos sin receta no descuentan nada; las existencias se pueden mover solo a mano.

> Requiere las reglas de `firestore.rules` actualizadas.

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

**¿Olvidé la clave de autorización?** Firebase → Firestore → borra los documentos `secreto/pin` y `config/autoriza`. Luego en Caja toca **Crear clave de autorización**.

**¿Cómo cambio la contraseña de un empleado o lo saco?** Firebase → Authentication → Usuarios → los tres puntos junto al usuario.

**¿Cambiar el correo del dueño?** En `firebase-config.js` **y** en las reglas de Firestore.

**Para probar en el computador sin publicar:** abre una terminal en la carpeta, ejecuta `npx serve .` y entra a `http://localhost:3000` (`localhost` ya viene autorizado en Firebase). No funciona abriendo `index.html` con doble clic.
