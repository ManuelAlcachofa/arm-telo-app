import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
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
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, []);

  const iniciarSesion = useCallback(
    async (correo, password) => {
      try {
        const respuesta = await api('/auth/login', { metodo: 'POST', cuerpo: { correo: String(correo).trim(), password } });
        abrirSesion(respuesta);
        return { ok: true, usuario: respuesta.usuario };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [abrirSesion],
  );

  const registrar = useCallback(
    async (datos) => {
      try {
        const respuesta = await api('/auth/registro', { metodo: 'POST', cuerpo: { ...datos, correo: String(datos.correo).trim() } });
        abrirSesion(respuesta);
        return { ok: true, usuario: respuesta.usuario };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    [abrirSesion],
  );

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
