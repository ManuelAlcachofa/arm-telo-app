# Armátelo

Se hace un revamp completo a la idea principal y se cambia solo para que sea una tienda de componentes. Ademas que se implementa todo lo relacionado a la Prueba Parcial 2 (:


Una tienda online de componentes de PC hecha con React, Bootstrap y React Router.

Se puede navegar la tienda, agregar productos al carrito, comprar (con un pago simulado) y, si entras como administrador, manejar productos, categorías, usuarios y órdenes.

## Cómo abrirlo

El frontend necesita el backend encendido (repositorio `arm-telo-app-backend`): todos los datos vienen de su API REST.

1. Levanta el backend: en la carpeta del backend, con Docker Desktop abierto, ejecuta `docker compose up -d --build`.
2. Instala [Node.js](https://nodejs.org) (una sola vez).
3. Abre esta carpeta en VS Code y, en la terminal, escribe:
   ```
   npm install
   npm run dev
   ```
4. Entra a http://localhost:5173.

El backend solo acepta peticiones desde `http://localhost:5173` (desarrollo) y `http://localhost:4173` (`npm run preview`), así que abrir `dist/index.html` con doble clic ya no sirve.

Si estás en Windows y PowerShell te bloquea `npm`, ejecuta esto una vez y vuelve a intentar:
```
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Otros comandos útiles:

- `npm run build` crea la carpeta `dist` con la versión final (`npm run preview` la sirve en el puerto 4173).
- `npm test` corre las pruebas con Karma y Jasmine (necesita Google Chrome). No necesitan el backend: usan un backend simulado.

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@armatelo.cl` | `Admin1234` |
| Vendedor | `vendedor@armatelo.cl` | `Vendedor1234` |
| Cliente | `cliente@armatelo.cl` | `Cliente1234` |

El administrador entra al **Panel de administración** desde el menú con su nombre. El vendedor entra directo a **Órdenes** y solo ve órdenes y productos.

## Cómo se conecta con el backend

- `src/services/api.js` hace las peticiones a `http://localhost:9090/api/v1` (el API Gateway) y agrega el token JWT en `Authorization: Bearer ...`.
- Al iniciar sesión se guardan el token y el usuario en `localStorage`, así la sesión sigue al recargar la página. Al abrir la tienda se pide un token nuevo (`POST /auth/renovar`). Si el backend responde 401, la sesión se cierra.
- `src/data/db.js` guarda en memoria lo que llega de la API y avisa a las pantallas cuando cambia. Crear, editar y eliminar llaman a la API (POST, PUT y DELETE).
- Los precios se guardan netos. El carrito muestra el IVA (19%) y el backend vuelve a calcular el total al crear la orden.
- El pago es simulado: en el checkout tú eliges si queda aprobado o rechazado.

## Dónde está cada cosa

```
src/
  components/   piezas reutilizables (botones, tarjetas, barra de navegación…)
  pages/        una página por vista; pages/admin/ es el panel de administración
  context/      el carrito y la sesión del usuario
  data/         caché de los datos del backend (db.js) y hooks para usarla
  services/     cliente de la API (api.js) y lógica de compras
  utils/        validaciones, formato de precios y reglas de productos
  test/         ayudas de las pruebas y backend simulado (servidorFalso.js)
```
