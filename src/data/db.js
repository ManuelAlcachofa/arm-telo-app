<<<<<<< HEAD
// Datos de la tienda en el frontend: una caché en memoria de lo que entrega el backend (API REST).
// Las pantallas leen de aquí con useColeccion() y se actualizan solas cuando los datos cambian.
// Crear, actualizar y eliminar llaman al backend y, si responde bien, actualizan la caché.
import { api, leerUsuarioGuardado } from '../services/api.js';

export const COLECCIONES = ['productos', 'categorias', 'usuarios', 'ordenes', 'mensajes'];

const vacio = (texto) => (texto === null || texto === undefined ? '' : texto);

/** El backend usa null para "sin oferta" o "stock por definir"; los formularios usan ''. */
function normalizarProducto(p) {
  return {
    ...p,
    marca: vacio(p.marca),
    descripcion: vacio(p.descripcion),
    imagen: vacio(p.imagen),
    precioOferta: vacio(p.precioOferta),
    stock: vacio(p.stock),
  };
}

function productoParaEnviar(p) {
  const nulo = (v) => (v === '' || v === undefined ? null : v);
  return { ...p, precioOferta: nulo(p.precioOferta), stock: nulo(p.stock), marca: nulo(p.marca), imagen: nulo(p.imagen) };
}

function normalizarUsuario(u) {
  const copia = { ...u };
  ['telefono', 'region', 'comuna', 'calle', 'departamento'].forEach((c) => {
    copia[c] = vacio(copia[c]);
  });
  return copia;
}

/** El backend llama "entrega" al tipo de entrega; las pantallas usan "entregaId". */
export function normalizarOrden(o) {
  return { ...o, entregaId: o.entrega, direccion: o.direccion ?? {} };
}

const mismo = (x) => x;

/** Cómo se lee y se escribe cada colección en la API. */
const RECURSOS = {
  productos: { ruta: '/productos', normalizar: normalizarProducto, enviar: productoParaEnviar },
  categorias: { ruta: '/categorias' },
  usuarios: { ruta: '/usuarios', normalizar: normalizarUsuario },
  mensajes: { ruta: '/mensajes' },
  ordenes: {
    ruta: '/ordenes',
    normalizar: normalizarOrden,
    // Admin y vendedor ven todas las órdenes; un cliente solo las suyas; un invitado ninguna.
    rutaListar: () => {
      const usuario = leerUsuarioGuardado();
      if (!usuario) return null;
      return ['admin', 'vendedor'].includes(usuario.rol) ? '/ordenes' : '/ordenes/mias';
    },
  },
};

const ESTADO_INICIAL = { datos: [], cargado: false, error: '' };
let estados = {};
const pendientes = {};
let generacion = 0; // cambia al iniciar/cerrar sesión para descartar respuestas viejas
=======
// Capa de datos del frontend conectada al backend (microservicios a través del API Gateway).
//
// Mantiene las mismas funciones que la antigua base simulada en localStorage
// (listar, obtener, crear, actualizar, eliminar, suscribir), para que los componentes no cambien:
//  - Lectura (listar / obtener): síncrona, desde una caché en memoria que se llena con la API.
//  - Escritura (crear / actualizar / eliminar): asíncrona; llama a la API y actualiza la caché.
// Cada cambio avisa a los suscriptores, por eso useColeccion() vuelve a dibujar los componentes.
import { api, leerSesion, mensajeDeError } from '../services/api.js';
import { desdeApi, haciaApi } from './adaptadores.js';

export const COLECCIONES = ['productos', 'categorias', 'usuarios', 'ordenes', 'mensajes'];

/** Colecciones que dependen de quién inició sesión (se recargan al entrar o salir). */
export const COLECCIONES_PRIVADAS = ['usuarios', 'ordenes', 'mensajes'];

const RUTAS = { productos: '/productos', categorias: '/categorias', usuarios: '/usuarios', ordenes: '/ordenes', mensajes: '/mensajes' };
const VACIA = Object.freeze([]);
const CLAVE_ORDENES_INVITADO = 'armatelo:ordenes-invitado';

// estado[coleccion] = { datos, carga: 'pendiente' | 'cargando' | 'lista' | 'error', error, cargadaAlgunaVez }
let estado = {};
let version = 0;
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
const oyentes = new Set();
const agregadosDuranteCarga = {};

function avisar() {
<<<<<<< HEAD
  oyentes.forEach((fn) => fn());
}

function fijar(coleccion, cambios) {
  estados = { ...estados, [coleccion]: { ...estadoDe(coleccion), ...cambios } };
  avisar();
}

const normalizador = (coleccion) => RECURSOS[coleccion]?.normalizar ?? mismo;

/** Estado de una colección: { datos, cargado, error }. */
export function estadoDe(coleccion) {
  return estados[coleccion] ?? ESTADO_INICIAL;
}

/** READ (desde la caché): lista completa de una colección. */
export function listar(coleccion) {
  return estadoDe(coleccion).datos;
=======
  version += 1;
  oyentes.forEach((avisarA) => avisarA());
}

function entrada(coleccion) {
  if (!estado[coleccion]) estado[coleccion] = { datos: VACIA, carga: 'pendiente', error: '', cargadaAlgunaVez: false, promesa: null };
  return estado[coleccion];
}

function fijar(coleccion, cambios) {
  estado[coleccion] = { ...entrada(coleccion), ...cambios };
  avisar();
}

const mismaId = (a, b) => String(a) === String(b);
const adaptar = (coleccion, registro) => (desdeApi[coleccion] ? desdeApi[coleccion](registro) : registro);

// ---------- Órdenes de invitados (compras sin cuenta) ----------
// El backend solo muestra una orden a un invitado si indica el correo de la compra.
// Se recuerdan en la pestaña para que Compra exitosa / Compra error funcionen al recargar.

function ordenesDeInvitado() {
  try {
    return JSON.parse(window.sessionStorage.getItem(CLAVE_ORDENES_INVITADO)) ?? [];
  } catch {
    return [];
  }
}

export function recordarOrdenInvitado(orden) {
  try {
    const lista = ordenesDeInvitado().filter((o) => !mismaId(o.id, orden.id));
    window.sessionStorage.setItem(CLAVE_ORDENES_INVITADO, JSON.stringify([...lista, { id: orden.id, correo: orden.cliente.correo }]));
  } catch {
    // sin almacenamiento disponible
  }
}

async function descargarOrdenesInvitado() {
  const respuestas = await Promise.all(
    ordenesDeInvitado().map((o) =>
      api.get(`/ordenes/${o.id}`, { params: { correo: o.correo } }).then((r) => r.data).catch(() => null),
    ),
  );
  return respuestas.filter(Boolean);
}

// ---------- Lectura desde la API ----------

/** Qué endpoint se usa para cada colección según quién está conectado. */
async function descargar(coleccion) {
  const sesion = leerSesion();
  const esAdmin = sesion?.usuario?.rol === 'admin';
  switch (coleccion) {
    case 'productos':
    case 'categorias':
      return (await api.get(RUTAS[coleccion])).data;
    case 'usuarios':
    case 'mensajes':
      return esAdmin ? (await api.get(RUTAS[coleccion])).data : [];
    case 'ordenes':
      if (esAdmin) return (await api.get('/ordenes')).data;
      if (sesion) return (await api.get('/ordenes/mias')).data;
      return descargarOrdenesInvitado();
    default:
      return [];
  }
}

/** Carga (o recarga con forzar) una colección desde el backend. Devuelve una promesa. */
export function cargar(coleccion, { forzar = false } = {}) {
  const actual = entrada(coleccion);
  if (!forzar && (actual.carga === 'cargando' || actual.carga === 'lista')) return actual.promesa ?? Promise.resolve(actual.datos);

  agregadosDuranteCarga[coleccion] = [];
  const promesa = descargar(coleccion)
    .then((lista) => {
      // Se conservan los registros guardados localmente mientras la descarga estaba en curso.
      const servidor = lista.map((r) => adaptar(coleccion, r));
      const extra = (agregadosDuranteCarga[coleccion] ?? []).filter((r) => !servidor.some((s) => mismaId(s.id, r.id)));
      const datos = [...servidor, ...extra];
      fijar(coleccion, { datos, carga: 'lista', error: '', cargadaAlgunaVez: true });
      return datos;
    })
    .catch((error) => {
      fijar(coleccion, { carga: 'error', error: mensajeDeError(error, 'No se pudieron cargar los datos.') });
      return entrada(coleccion).datos;
    });
  fijar(coleccion, { carga: 'cargando', promesa });
  return promesa;
}

/** READ: devuelve la lista (desde la caché). Si aún no se cargó, pide los datos al backend. */
export function listar(coleccion) {
  const actual = entrada(coleccion);
  if (actual.carga === 'pendiente') queueMicrotask(() => cargar(coleccion));
  return actual.datos;
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
}

/** READ (desde la caché): un registro por id, o null. */
export function obtener(coleccion, id) {
  return listar(coleccion).find((x) => mismaId(x.id, id)) ?? null;
}

<<<<<<< HEAD
/** Deja una colección cargada con estos datos (ya normalizados). */
export function sembrar(coleccion, datos) {
  fijar(coleccion, { datos, cargado: true, error: '' });
}

/** Agrega o reemplaza un registro en la caché (por ejemplo, una orden recién pagada). */
export function guardarEnCache(coleccion, registro) {
  const normal = normalizador(coleccion)(registro);
  const lista = listar(coleccion);
  const existe = lista.some((x) => String(x.id) === String(normal.id));
  fijar(coleccion, {
    datos: existe ? lista.map((x) => (String(x.id) === String(normal.id) ? normal : x)) : [...lista, normal],
  });
  return normal;
}

/** READ (desde la API): trae la colección del backend. Si ya estaba cargada, no vuelve a pedirla salvo con `forzar`. */
export function cargar(coleccion, { forzar = false } = {}) {
  if (pendientes[coleccion]) return pendientes[coleccion];
  if (!forzar && estadoDe(coleccion).cargado) return Promise.resolve(listar(coleccion));

  const recurso = RECURSOS[coleccion];
  const ruta = recurso.rutaListar ? recurso.rutaListar() : recurso.ruta;
  if (!ruta) {
    sembrar(coleccion, []);
    return Promise.resolve([]);
  }
  const esta = generacion;
  pendientes[coleccion] = api(ruta)
    .then((datos) => {
      if (esta !== generacion) return listar(coleccion);
      sembrar(coleccion, (datos ?? []).map(normalizador(coleccion)));
      return listar(coleccion);
    })
    .catch((error) => {
      if (esta !== generacion) return listar(coleccion);
      fijar(coleccion, { cargado: true, error: error.message });
      return listar(coleccion);
    })
    .finally(() => {
      delete pendientes[coleccion];
    });
  return pendientes[coleccion];
}

/** Marca colecciones como no cargadas (al iniciar o cerrar sesión cambia lo que se puede ver). */
export function olvidar(colecciones = COLECCIONES) {
  generacion += 1;
  colecciones.forEach((c) => delete pendientes[c]);
  colecciones.forEach((c) => {
    if (estados[c]) estados = { ...estados, [c]: ESTADO_INICIAL };
  });
  avisar();
}

/** CREATE: POST al backend. Devuelve el registro creado. */
export async function crear(coleccion, datos) {
  const recurso = RECURSOS[coleccion];
  const creado = await api(recurso.ruta, { metodo: 'POST', cuerpo: (recurso.enviar ?? mismo)(datos) });
  return guardarEnCache(coleccion, creado);
}

/** UPDATE: PUT al backend con el registro completo. Devuelve el registro actualizado. */
export async function actualizar(coleccion, id, datos) {
  const recurso = RECURSOS[coleccion];
  const actualizado = await api(`${recurso.ruta}/${id}`, { metodo: 'PUT', cuerpo: (recurso.enviar ?? mismo)(datos) });
  return guardarEnCache(coleccion, actualizado);
}

/** DELETE: elimina en el backend y lo quita de la caché. */
export async function eliminar(coleccion, id) {
  await api(`${RECURSOS[coleccion].ruta}/${id}`, { metodo: 'DELETE' });
  fijar(coleccion, { datos: listar(coleccion).filter((x) => String(x.id) !== String(id)) });
=======
// ---------- Escritura en la API ----------

/** Agrega o reemplaza un registro en la caché (por ejemplo, la orden que devuelve el backend). */
export function guardarEnCache(coleccion, registro) {
  const actual = entrada(coleccion);
  if (actual.carga === 'cargando') agregadosDuranteCarga[coleccion]?.push(registro);
  const existe = actual.datos.some((x) => mismaId(x.id, registro.id));
  const datos = existe ? actual.datos.map((x) => (mismaId(x.id, registro.id) ? registro : x)) : [...actual.datos, registro];
  fijar(coleccion, { datos });
  return registro;
}

/** CREATE: lo crea en el backend y devuelve el registro con su id. Lanza un error si la API lo rechaza. */
export async function crear(coleccion, datos) {
  const cuerpo = haciaApi[coleccion] ? haciaApi[coleccion](datos) : datos;
  const { data } = await api.post(RUTAS[coleccion], cuerpo);
  return guardarEnCache(coleccion, adaptar(coleccion, data));
}

/** UPDATE: mezcla los cambios con el registro actual y lo guarda en el backend. */
export async function actualizar(coleccion, id, cambios) {
  const existente = obtener(coleccion, id) ?? {};
  const mezcla = { ...existente, ...cambios };
  const cuerpo = haciaApi[coleccion] ? haciaApi[coleccion](mezcla) : mezcla;
  const { data } = await api.put(`${RUTAS[coleccion]}/${id}`, cuerpo);
  return guardarEnCache(coleccion, adaptar(coleccion, data));
}

/** DELETE: lo elimina en el backend y lo quita de la caché. */
export async function eliminar(coleccion, id) {
  await api.delete(`${RUTAS[coleccion]}/${id}`);
  const actual = entrada(coleccion);
  fijar(coleccion, { datos: actual.datos.filter((x) => !mismaId(x.id, id)) });
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  return true;
}

// ---------- Suscripción y estado de carga ----------

/** Permite que React se entere de los cambios (se usa con useSyncExternalStore). */
<<<<<<< HEAD
export function suscribir(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

/** Vacía la caché (se usa en las pruebas). */
export function reiniciarDB() {
  estados = {};
  generacion += 1;
  Object.keys(pendientes).forEach((c) => delete pendientes[c]);
=======
export function suscribir(avisarA) {
  oyentes.add(avisarA);
  return () => oyentes.delete(avisarA);
}

/** Número que cambia con cada modificación (útil para useSyncExternalStore). */
export function obtenerVersion() {
  return version;
}

/** 'pendiente' | 'cargando' | 'lista' | 'error' */
export function estadoCarga(coleccion) {
  return entrada(coleccion).carga;
}

export function errorCarga(coleccion) {
  return entrada(coleccion).error;
}

export function fueCargada(coleccion) {
  return entrada(coleccion).cargadaAlgunaVez;
}

/** Vacía la caché (todas o algunas colecciones) para que se vuelvan a pedir al backend. */
export function reiniciarDB(colecciones = COLECCIONES) {
  colecciones.forEach((c) => {
    estado[c] = { datos: VACIA, carga: 'pendiente', error: '', cargadaAlgunaVez: false, promesa: null };
  });
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  avisar();
}
