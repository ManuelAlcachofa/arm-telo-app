# Armátelo

Se hace un revamp completo a la idea principal y se cambia solo para que sea una tienda de componentes. Ademas que se implementa todo lo relacionado a la Prueba Parcial 2 (:


Una tienda online de componentes de PC hecha con React, Bootstrap y React Router.

Se puede navegar la tienda, agregar productos al carrito, comprar (con un pago simulado) y, si entras como administrador, manejar productos, categorías, usuarios y órdenes.

## Cómo abrirlo

<<<<<<< HEAD
El frontend necesita el backend encendido (repositorio `arm-telo-app-backend`): todos los datos vienen de su API REST.

1. Levanta el backend: en la carpeta del backend, con Docker Desktop abierto, ejecuta `docker compose up -d --build`.
2. Instala [Node.js](https://nodejs.org) (una sola vez).
3. Abre esta carpeta en VS Code y, en la terminal, escribe:
=======
La tienda obtiene sus datos del **backend** (microservicios Spring Boot con MySQL), así que primero hay que levantarlo.

1. **Backend:** con Docker Desktop abierto, en la carpeta del backend ejecuta:
   ```
   docker compose up -d --build
   ```
   Queda disponible en `http://localhost:9090/api/v1` (API Gateway). Más detalles en el README del backend.
2. **Frontend:** instala [Node.js](https://nodejs.org) (una sola vez) y, en la carpeta de este proyecto, ejecuta:
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
   ```
   npm install
   npm run dev
   ```
<<<<<<< HEAD
4. Entra a http://localhost:5173.

El backend solo acepta peticiones desde `http://localhost:5173` (desarrollo) y `http://localhost:4173` (`npm run preview`), así que abrir `dist/index.html` con doble clic ya no sirve.
=======
3. Entra a http://localhost:5173.

Si el backend no está levantado, la tienda muestra el mensaje *"No se pudo conectar con el servidor"* con un botón para reintentar.

Para probar la versión compilada usa `npm run build` y luego `npm run preview` (http://localhost:4173).
Abrir `dist/index.html` con doble clic ya no funciona, porque el navegador bloquea las llamadas al backend desde `file://` (CORS).
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75

Si estás en Windows y PowerShell te bloquea `npm`, ejecuta esto una vez y vuelve a intentar:
```
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Otros comandos útiles:

<<<<<<< HEAD
- `npm run build` crea la carpeta `dist` con la versión final (`npm run preview` la sirve en el puerto 4173).
- `npm test` corre las pruebas con Karma y Jasmine (necesita Google Chrome). No necesitan el backend: usan un backend simulado.

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@armatelo.cl` | `Admin1234` |
| Vendedor | `vendedor@armatelo.cl` | `Vendedor1234` |
| Cliente | `cliente@armatelo.cl` | `Cliente1234` |

El administrador entra al **Panel de administración** desde el menú con su nombre. El vendedor entra directo a **Órdenes** y solo ve órdenes y productos.
=======
- `npm run build` vuelve a crear la carpeta `dist` con la versión final.
- `npm test` corre las pruebas con Karma (necesita Google Chrome instalado).
- `npm run test:vitest` corre las mismas pruebas con Vitest.

- `npm run test:integracion` prueba el frontend **contra el backend real** (debe estar levantado): catálogo, login, permisos 401/403, CRUD de productos, checkout de invitado y de cliente, pago rechazado y aprobado, descuento de stock, contacto y reportes. Crea datos de prueba en la base.

Las pruebas de `npm test` y `npm run test:vitest` no necesitan el backend: usan un backend falso en memoria (`src/test/servidorFalso.js`) con las mismas rutas y reglas.

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@armatelo.cl` | `Admin1234` |
| Cliente | `cliente@armatelo.cl` | `Cliente1234` |

Inicia sesión como administrador, haz clic en tu nombre arriba a la derecha y elige **Panel de administración**.
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75

## Cómo se conecta con el backend

<<<<<<< HEAD
- `src/services/api.js` hace las peticiones a `http://localhost:9090/api/v1` (el API Gateway) y agrega el token JWT en `Authorization: Bearer ...`.
- Al iniciar sesión se guardan el token y el usuario en `localStorage`, así la sesión sigue al recargar la página. Al abrir la tienda se pide un token nuevo (`POST /auth/renovar`). Si el backend responde 401, la sesión se cierra.
- `src/data/db.js` guarda en memoria lo que llega de la API y avisa a las pantallas cuando cambia. Crear, editar y eliminar llaman a la API (POST, PUT y DELETE).
- Los precios se guardan netos. El carrito muestra el IVA (19%) y el backend vuelve a calcular el total al crear la orden.
- El pago es simulado: en el checkout tú eliges si queda aprobado o rechazado.
=======
El backend trae 9 productos de ejemplo. Para sumar más:

1. Entra al panel de administración.
2. Ve a **Productos > Nuevo producto** y llena el formulario.

Si dejas el stock vacío, el producto se muestra como "Stock por definir" y no se puede comprar hasta que le pongas uno.

Para las imágenes pega la URL de la foto. Se ven mejor las cuadradas, de 600×600 px o más.

## Cosas que conviene saber

- Los datos (productos, categorías, usuarios, órdenes y mensajes) se guardan en **MySQL** a través del backend. Las contraseñas se guardan cifradas (BCrypt).
- La sesión usa un **token JWT**: al iniciar sesión se guarda en el navegador (`localStorage`, clave `armatelo:sesion`) y se envía en cada petición. Si vence, la tienda cierra la sesión.
- El carrito sigue guardándose en el navegador hasta que se compra.
- El pago es de mentira: en el checkout tú eliges si queda aprobado o rechazado. El backend vuelve a calcular los totales, valida el stock y lo descuenta al aprobar.
- La URL del backend está en `src/services/api.js` (`http://localhost:9090/api/v1`).
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75

## Dónde está cada cosa

```
src/
  components/   piezas reutilizables (botones, tarjetas, barra de navegación…)
  pages/        una página por vista; pages/admin/ es el panel de administración
<<<<<<< HEAD
  context/      el carrito y la sesión del usuario
  data/         caché de los datos del backend (db.js) y hooks para usarla
  services/     cliente de la API (api.js) y lógica de compras
  utils/        validaciones, formato de precios y reglas de productos
  test/         ayudas de las pruebas y backend simulado (servidorFalso.js)
=======
  context/      el carrito y la sesión del usuario (login con JWT)
  data/         db.js: caché de datos conectada al backend · adaptadores.js: formato API ↔ frontend
  services/     api.js: cliente HTTP (axios) · compras.js: órdenes y pago
  utils/        validaciones, formato de precios y reglas de productos
  test/         ayudas de pruebas y backend falso en memoria
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
```
