// Backend simulado para las pruebas: responde como el API Gateway de Armatelo (mismas rutas, permisos,
// reglas y forma de los JSON), pero en memoria. Así las pruebas no necesitan el backend encendido.
import { API_URL } from '../services/api.js';
import { SEMILLAS } from '../data/seed.js';

const CUENTAS = [
  { id: 1, nombre: 'Administrador', apellidos: 'Armatelo', correo: 'admin@armatelo.cl', password: 'Admin1234', rol: 'admin' },
  { id: 2, nombre: 'Vendedor', apellidos: 'Armatelo', correo: 'vendedor@armatelo.cl', password: 'Vendedor1234', rol: 'vendedor' },
];

let db;
export function reiniciarServidor() {
  db = {
    usuarios: CUENTAS.map((u) => ({ telefono: null, region: null, comuna: null, calle: null, departamento: null, ...u })),
    categorias: SEMILLAS.categorias.map((c) => ({ ...c })),
    productos: [],
    ordenes: [],
    mensajes: [],
  };
}
reiniciarServidor();

/** Acceso directo a los datos del servidor simulado (para preparar y revisar las pruebas). */
export function datosServidor() {
  return db;
}

const siguienteId = (lista) => lista.reduce((m, x) => Math.max(m, x.id), 0) + 1;
const sinPassword = ({ password, ...u }) => u;
const ok = (cuerpo, status = 200) => ({ status, cuerpo });
const error = (status, mensaje, campos = null) => ({ status, cuerpo: { status, mensaje, campos } });

const enOferta = (p) => p.precioOferta != null && p.precioOferta > 0 && p.precioOferta < p.precio;
const precioFinal = (p) => (enOferta(p) ? p.precioOferta : p.precio);
const stock = (p) => p.stock ?? 0;
const iva = (neto) => Math.round(neto * 0.19);

function usuarioDelToken(token) {
  const id = Number(String(token ?? '').replace('token-', ''));
  return db.usuarios.find((u) => u.id === id) ?? null;
}

function sesion(u) {
  return { token: `token-${u.id}`, tipo: 'Bearer', expiraEnMinutos: 480, usuario: sinPassword(u) };
}

/** Responde una petición: devuelve { status, cuerpo }. */
export function responder(metodo, ruta, cuerpo, token) {
  const [camino, consulta = ''] = ruta.split('?');
  const params = new URLSearchParams(consulta);
  const partes = camino.split('/').filter(Boolean);
  const [recurso, id, accion] = partes;
  const yo = token ? usuarioDelToken(token) : null;
  if (token && !yo) return error(401, 'Debes iniciar sesión (token JWT ausente, inválido o expirado).');
  const esAdmin = yo?.rol === 'admin';
  const esStaff = esAdmin || yo?.rol === 'vendedor';
  const soloAdmin = () => (!yo ? error(401, 'Debes iniciar sesión.') : error(403, 'No tienes permisos para realizar esta acción.'));

  if (recurso === 'auth') {
    if (id === 'login') {
      const u = db.usuarios.find((x) => x.correo === String(cuerpo.correo).toLowerCase() && x.password === cuerpo.password);
      return u ? ok(sesion(u)) : error(401, 'Correo o contraseña incorrectos.');
    }
    if (id === 'registro') {
      if (db.usuarios.some((x) => x.correo === cuerpo.correo.toLowerCase())) return error(409, 'Ya existe una cuenta con ese correo.');
      const u = { ...cuerpo, correo: cuerpo.correo.toLowerCase(), id: siguienteId(db.usuarios), rol: 'cliente' };
      db.usuarios.push(u);
      return ok(sesion(u), 201);
    }
    if (!yo) return error(401, 'Debes iniciar sesión.');
    if (id === 'renovar') return ok(sesion(yo));
    if (id === 'me') return ok(sinPassword(yo));
  }

  if (recurso === 'usuarios') {
    if (id === 'me') {
      if (!yo) return error(401, 'Debes iniciar sesión.');
      if (metodo === 'PUT') Object.assign(yo, cuerpo.password ? cuerpo : { ...cuerpo, password: yo.password });
      return ok(sinPassword(yo));
    }
    if (!esAdmin) return soloAdmin();
    if (metodo === 'GET') return ok(db.usuarios.map(sinPassword));
    if (metodo === 'POST') {
      const u = { ...cuerpo, id: siguienteId(db.usuarios) };
      db.usuarios.push(u);
      return ok(sinPassword(u), 201);
    }
    const u = db.usuarios.find((x) => x.id === Number(id));
    if (!u) return error(404, 'No existe el usuario.');
    if (metodo === 'PUT') {
      Object.assign(u, { ...cuerpo, password: cuerpo.password || u.password });
      return ok(sinPassword(u));
    }
    if (metodo === 'DELETE') {
      if (u.id === yo.id) return error(400, 'No puedes eliminar tu propia cuenta.');
      db.usuarios = db.usuarios.filter((x) => x !== u);
      return ok(null, 204);
    }
  }

  if (recurso === 'productos' || recurso === 'categorias') {
    const lista = db[recurso];
    if (metodo === 'GET') {
      if (recurso === 'productos' && id === 'criticos') return esAdmin ? ok(lista.filter((p) => stock(p) <= p.stockCritico)) : soloAdmin();
      if (recurso === 'productos' && id === 'ofertas') return ok(lista.filter(enOferta));
      if (!id) return ok(lista);
      const x = lista.find((y) => y.id === Number(id));
      return x ? ok(x) : error(404, 'No existe el registro.');
    }
    if (!esAdmin) return soloAdmin();
    if (metodo === 'POST') {
      const x = { ...cuerpo, id: siguienteId(lista) };
      lista.push(x);
      return ok(x, 201);
    }
    const x = lista.find((y) => y.id === Number(id));
    if (!x) return error(404, 'No existe el registro.');
    if (metodo === 'PUT') return ok(Object.assign(x, cuerpo));
    if (metodo === 'DELETE') {
      if (recurso === 'categorias' && db.productos.some((p) => p.categoriaId === x.id)) {
        return error(409, 'No se puede eliminar una categoría que tiene productos.');
      }
      db[recurso] = lista.filter((y) => y !== x);
      return ok(null, 204);
    }
  }

  if (recurso === 'ordenes') {
    if (metodo === 'POST' && !id) {
      const sinStock = [];
      const items = cuerpo.items.map(({ productoId, cantidad }) => {
        const p = db.productos.find((y) => y.id === productoId);
        if (cantidad > stock(p)) sinStock.push(p.nombre);
        return { productoId, categoriaId: p.categoriaId, nombre: p.nombre, precio: precioFinal(p), cantidad, subtotal: precioFinal(p) * cantidad };
      });
      if (sinStock.length) return error(409, `No hay stock suficiente de: ${sinStock.join(', ')}. Ajusta las cantidades en tu carrito.`);
      const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
      const envio = cuerpo.entrega === 'despacho' ? 3990 : 0;
      const nuevo = siguienteId(db.ordenes);
      const orden = {
        id: nuevo, numero: `20261213${String(nuevo).padStart(2, '0')}`, codigo: `ORDER${String(nuevo).padStart(5, '0')}`,
        usuarioId: yo?.id ?? null, cliente: cuerpo.cliente, direccion: cuerpo.direccion ?? null, entrega: cuerpo.entrega,
        items, subtotal, iva: iva(subtotal), envio, total: subtotal + iva(subtotal) + envio,
        estado: 'pendiente', motivo: null, fecha: '2026-12-13T12:00:00', fechaPago: null,
      };
      db.ordenes.push(orden);
      return ok(orden, 201);
    }
    if (metodo === 'POST' && accion === 'pago') {
      const orden = db.ordenes.find((o) => o.id === Number(id));
      if (!orden) return error(404, 'No existe la orden.');
      if (orden.estado === 'pagada') return error(409, 'La orden ya está pagada.');
      if (cuerpo.resultado === 'rechazado') {
        Object.assign(orden, { estado: 'rechazada', motivo: 'El banco rechazó la transacción.' });
        return ok({ ok: false, codigo: null, motivo: orden.motivo, orden });
      }
      orden.items.forEach((i) => {
        const p = db.productos.find((y) => y.id === i.productoId);
        if (p.stock != null) p.stock -= i.cantidad;
      });
      Object.assign(orden, { estado: 'pagada', motivo: null, fechaPago: '2026-12-13T12:01:00' });
      return ok({ ok: true, codigo: orden.codigo, motivo: null, orden });
    }
    if (id === 'mias') return yo ? ok(db.ordenes.filter((o) => o.usuarioId === yo.id || o.cliente.correo === yo.correo)) : error(401, 'Debes iniciar sesión.');
    if (!id) {
      if (!esStaff) return soloAdmin();
      return ok([...db.ordenes].reverse().filter((o) => !params.get('estado') || o.estado === params.get('estado')));
    }
    const orden = db.ordenes.find((o) => o.id === Number(id));
    if (!orden) return error(404, 'No existe la orden.');
    const puedeVer = esStaff || (yo && (orden.usuarioId === yo.id || orden.cliente.correo === yo.correo))
      || (params.get('correo') ?? '').toLowerCase() === orden.cliente.correo.toLowerCase();
    return puedeVer ? ok(orden) : error(403, 'No tienes acceso a esta orden.');
  }

  if (recurso === 'mensajes') {
    if (metodo === 'POST') {
      const m = { ...cuerpo, id: siguienteId(db.mensajes), fecha: '2026-12-13T12:00:00' };
      db.mensajes.push(m);
      return ok(m, 201);
    }
    if (!esAdmin) return soloAdmin();
    return ok(db.mensajes);
  }

  return error(404, `Ruta no encontrada: ${metodo} ${ruta}`);
}

/** Reemplazo de window.fetch que contesta con el servidor simulado. */
export async function fetchFalso(url, opciones = {}) {
  const ruta = String(url).replace(API_URL, '');
  const token = opciones.headers?.Authorization?.replace('Bearer ', '') ?? null;
  const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined;
  const { status, cuerpo: respuesta } = responder(opciones.method ?? 'GET', ruta, cuerpo, token);
  const texto = respuesta === null || respuesta === undefined ? '' : JSON.stringify(respuesta);
  return { ok: status >= 200 && status < 300, status, text: async () => texto };
}
