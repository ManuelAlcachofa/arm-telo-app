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
}
