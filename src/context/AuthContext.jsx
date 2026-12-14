import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
<<<<<<< HEAD
import { olvidar } from '../data/db.js';
import {
  EVENTO_SESION_EXPIRADA,
  api,
  borrarSesion,
  guardarSesion,
  leerToken,
  leerUsuarioGuardado,
} from '../services/api.js';

// Colecciones que dependen de quién inició sesión (se vuelven a pedir al entrar o salir).
const SEGUN_SESION = ['ordenes', 'usuarios'];
=======
import { desdeApi } from '../data/adaptadores.js';
import { COLECCIONES_PRIVADAS, guardarEnCache, reiniciarDB } from '../data/db.js';
import { EVENTO_SESION_EXPIRADA, api, guardarSesion, leerSesion, mensajeDeError } from '../services/api.js';
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75

/**
 * Sesión del usuario contra auth-service.
 * El token JWT y los datos del usuario se guardan en localStorage ("armatelo:sesion"),
 * así la sesión sobrevive a recargar la página.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
<<<<<<< HEAD
  // La sesión se lee del navegador para que no se pierda al recargar la página.
  const [usuario, setUsuario] = useState(() => (leerToken() ? leerUsuarioGuardado() : null));

  const abrirSesion = useCallback((respuesta) => {
    guardarSesion(respuesta.token, respuesta.usuario);
    olvidar(SEGUN_SESION);
    setUsuario(respuesta.usuario);
  }, []);

  const cerrarSesion = useCallback(() => {
    borrarSesion();
    olvidar(SEGUN_SESION);
    setUsuario(null);
  }, []);

  // Al abrir la tienda con una sesión guardada se renueva el token (y se actualizan los datos del usuario).
  // Si el token ya no sirve, el backend responde 401 y la sesión se cierra.
  useEffect(() => {
    if (!leerToken()) return;
    api('/auth/renovar', { metodo: 'POST' })
      .then(abrirSesion)
      .catch(() => {});
  }, [abrirSesion]);

  // api.js avisa cuando el backend rechaza el token en cualquier petición.
  useEffect(() => {
    const alExpirar = () => {
      olvidar(SEGUN_SESION);
      setUsuario(null);
=======
  const [sesion, setSesion] = useState(leerSesion);
  const usuario = sesion?.usuario ?? null;

  const abrirSesion = useCallback((respuesta) => {
    const nueva = { token: respuesta.token, usuario: desdeApi.usuarios(respuesta.usuario) };
    guardarSesion(nueva);
    setSesion(nueva);
    reiniciarDB(COLECCIONES_PRIVADAS); // órdenes y usuarios dependen de quién entró
    return nueva.usuario;
  }, []);

  const cerrarSesion = useCallback(() => {
    guardarSesion(null);
    setSesion(null);
    reiniciarDB(COLECCIONES_PRIVADAS);
  }, []);

  // Si el backend responde 401 (token vencido), se cierra la sesión también en la interfaz.
  useEffect(() => {
    const alExpirar = () => {
      setSesion(null);
      reiniciarDB(COLECCIONES_PRIVADAS);
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, []);

<<<<<<< HEAD
  const iniciarSesion = useCallback(
    async (correo, password) => {
      try {
        const respuesta = await api('/auth/login', { metodo: 'POST', cuerpo: { correo: String(correo).trim(), password } });
        abrirSesion(respuesta);
        return { ok: true, usuario: respuesta.usuario };
      } catch (error) {
        return { ok: false, error: error.message };
=======
  // Al abrir la aplicación con una sesión guardada, se actualizan los datos del usuario desde el backend.
  useEffect(() => {
    if (!leerSesion()) return;
    api
      .get('/auth/me')
      .then(({ data }) => {
        const actual = leerSesion();
        if (!actual) return;
        const nueva = { ...actual, usuario: desdeApi.usuarios(data) };
        guardarSesion(nueva);
        setSesion(nueva);
      })
      .catch(() => {
        // sin conexión: se mantiene la sesión guardada; un 401 ya la cerró en el interceptor
      });
  }, []);

  const iniciarSesion = useCallback(
    async (correo, password) => {
      try {
        const { data } = await api.post('/auth/login', { correo: String(correo).trim(), password });
        return { ok: true, usuario: abrirSesion(data) };
      } catch (error) {
        return { ok: false, error: mensajeDeError(error, 'Correo o contraseña incorrectos.') };
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
      }
    },
    [abrirSesion],
  );

  const registrar = useCallback(
    async (datos) => {
      try {
<<<<<<< HEAD
        const respuesta = await api('/auth/registro', { metodo: 'POST', cuerpo: { ...datos, correo: String(datos.correo).trim() } });
        abrirSesion(respuesta);
        return { ok: true, usuario: respuesta.usuario };
      } catch (error) {
        return { ok: false, error: error.message };
=======
        const { data } = await api.post('/auth/registro', { ...datos, correo: String(datos.correo).trim().toLowerCase() });
        return { ok: true, usuario: abrirSesion(data) };
      } catch (error) {
        return { ok: false, error: mensajeDeError(error, 'No se pudo crear la cuenta.') };
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
      }
    },
    [abrirSesion],
  );

<<<<<<< HEAD
  /** Edita los datos propios (PUT /usuarios/me). Devuelve { ok } o { ok: false, error }. */
  const actualizarPerfil = useCallback(async (cambios) => {
    try {
      const actualizado = await api('/usuarios/me', { metodo: 'PUT', cuerpo: cambios });
      guardarSesion(leerToken(), actualizado);
      setUsuario(actualizado);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }, []);
=======
  /** Guarda los cambios del propio perfil. Lanza un error si el backend los rechaza. */
  const actualizarPerfil = useCallback(
    async (cambios) => {
      if (!usuario) return null;
      const { data } = await api.put('/usuarios/me', { ...usuario, ...cambios });
      const actualizado = desdeApi.usuarios(data);
      const nueva = { ...leerSesion(), usuario: actualizado };
      guardarSesion(nueva);
      setSesion(nueva);
      if (usuario.rol === 'admin') guardarEnCache('usuarios', actualizado);
      return actualizado;
    },
    [usuario],
  );
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75

  const valor = useMemo(
    () => ({
      usuario,
      esAdmin: usuario?.rol === 'admin',
      esVendedor: usuario?.rol === 'vendedor',
      // Admin y vendedor entran al panel; el vendedor solo ve productos y órdenes.
      puedeEntrarPanel: usuario?.rol === 'admin' || usuario?.rol === 'vendedor',
      iniciarSesion,
      registrar,
      cerrarSesion,
      actualizarPerfil,
    }),
    [usuario, iniciarSesion, registrar, cerrarSesion, actualizarPerfil],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
