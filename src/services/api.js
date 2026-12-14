<<<<<<< HEAD
// Cliente HTTP del frontend: todas las llamadas al backend pasan por el API Gateway.
// Agrega el token JWT de la sesión y transforma los errores del backend en un ErrorApi con un mensaje legible.

export const API_URL = 'http://localhost:9090/api/v1';

const CLAVE_TOKEN = 'armatelo:token';
const CLAVE_USUARIO = 'armatelo:usuario';

/** Error con el formato del backend: { status, mensaje, campos }. */
export class ErrorApi extends Error {
  constructor(status, mensaje, campos = null) {
    super(mensaje);
    this.status = status;
    this.campos = campos;
  }
}

function leer(clave) {
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return null;
  }
}

function escribir(clave, valor) {
  try {
    if (valor === null) window.localStorage.removeItem(clave);
    else window.localStorage.setItem(clave, valor);
  } catch {
    // sin almacenamiento disponible
  }
}

/** Sesión guardada en el navegador (token + datos del usuario), para que sobreviva a recargar la página. */
export function leerToken() {
  return leer(CLAVE_TOKEN);
}

export function leerUsuarioGuardado() {
  try {
    return JSON.parse(leer(CLAVE_USUARIO)) ?? null;
  } catch {
    return null;
  }
}

export function guardarSesion(token, usuario) {
  escribir(CLAVE_TOKEN, token);
  escribir(CLAVE_USUARIO, usuario ? JSON.stringify(usuario) : null);
}

export function borrarSesion() {
  guardarSesion(null, null);
}

/** Aviso que escucha AuthContext cuando el backend rechaza el token (expirado o inválido). */
export const EVENTO_SESION_EXPIRADA = 'armatelo:sesion-expirada';

/**
 * Hace una petición REST al gateway.
 * @param {string} ruta por ejemplo '/productos' o '/ordenes/5/pago'
 * @param {{ metodo?: string, cuerpo?: object }} opciones
 */
export async function api(ruta, { metodo = 'GET', cuerpo } = {}) {
  const token = leerToken();
  const encabezados = {};
  if (cuerpo !== undefined) encabezados['Content-Type'] = 'application/json';
  if (token) encabezados.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await window.fetch(API_URL + ruta, {
      method: metodo,
      headers: encabezados,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi(0, 'No pudimos conectar con el servidor. Revisa que el backend esté encendido.');
  }

  // Token vencido o inválido: se cierra la sesión para que la persona vuelva a entrar.
  if (respuesta.status === 401 && token) {
    borrarSesion();
    window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
  }

  const texto = respuesta.status === 204 ? '' : await respuesta.text();
  let datos = null;
  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch {
    datos = texto;
  }

  if (!respuesta.ok) {
    const mensaje = datos?.mensaje ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.';
    throw new ErrorApi(respuesta.status, mensaje, datos?.campos ?? null);
  }
  return datos;
=======
// Cliente HTTP del backend (API Gateway de los microservicios).
// Todas las llamadas del frontend pasan por aquí: agrega el token JWT y traduce los errores.
import axios from 'axios';

/** URL del API Gateway. Se puede cambiar sin recompilar definiendo window.ARMATELO_API_URL antes de cargar la app. */
export const URL_API = (typeof window !== 'undefined' && window.ARMATELO_API_URL) || 'http://localhost:9090/api/v1';

export const api = axios.create({ baseURL: URL_API, timeout: 15000 });

// ---------- Sesión (token JWT + datos del usuario) ----------

const CLAVE_SESION = 'armatelo:sesion';
export const EVENTO_SESION_EXPIRADA = 'armatelo:sesion-expirada';

/** Devuelve { token, usuario } o null si no hay sesión. */
export function leerSesion() {
  try {
    const crudo = window.localStorage.getItem(CLAVE_SESION);
    const sesion = crudo ? JSON.parse(crudo) : null;
    return sesion && sesion.token ? sesion : null;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  try {
    if (!sesion) window.localStorage.removeItem(CLAVE_SESION);
    else window.localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  } catch {
    // sin almacenamiento disponible: la sesión dura solo mientras la pestaña está abierta
  }
}

// Agrega "Authorization: Bearer <token>" a cada petición.
api.interceptors.request.use((config) => {
  const token = leerSesion()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el token venció o es inválido (401), se cierra la sesión en el navegador.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const conToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && conToken) {
      guardarSesion(null);
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    }
    return Promise.reject(error);
  },
);

/**
 * Convierte un error de la API en un texto para mostrar.
 * El backend responde { mensaje, campos: { campo: 'error' } }.
 */
export function mensajeDeError(error, porDefecto = 'Ocurrió un error. Intenta nuevamente.') {
  if (!error?.response) {
    return 'No se pudo conectar con el servidor. Verifica que el backend esté levantado.';
  }
  const datos = error.response.data ?? {};
  const primerCampo = datos.campos && Object.values(datos.campos)[0];
  return primerCampo || datos.mensaje || porDefecto;
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
}
