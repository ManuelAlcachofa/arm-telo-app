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
const oyentes = new Set();

function avisar() {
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
}

/** READ (desde la caché): un registro por id, o null. */
export function obtener(coleccion, id) {
  return listar(coleccion).find((x) => String(x.id) === String(id)) ?? null;
}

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
  return true;
}

/** Permite que React se entere de los cambios (se usa con useSyncExternalStore). */
export function suscribir(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

/** Vacía la caché (se usa en las pruebas). */
export function reiniciarDB() {
  estados = {};
  generacion += 1;
  Object.keys(pendientes).forEach((c) => delete pendientes[c]);
  avisar();
}
