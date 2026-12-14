<<<<<<< HEAD
import { useEffect, useState, useSyncExternalStore } from 'react';
import { api } from '../services/api.js';
import { cargar, estadoDe, guardarEnCache, listar, obtener, suscribir } from './db.js';

/** Conecta un componente con una colección: la pide al backend la primera vez y devuelve la lista. */
=======
import { useSyncExternalStore } from 'react';
import { listar, obtenerVersion, suscribir } from './db.js';

/** Hook que conecta un componente de React con una colección de datos (cargada desde el backend). */
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
export function useColeccion(nombre) {
  useEffect(() => {
    cargar(nombre);
  }, [nombre]);
  return useSyncExternalStore(suscribir, () => listar(nombre));
}

<<<<<<< HEAD
/** Igual que useColeccion, pero devuelve { datos, cargado, error } para mostrar "Cargando…" o un error. */
export function useEstadoColeccion(nombre) {
  useEffect(() => {
    cargar(nombre);
  }, [nombre]);
  return useSyncExternalStore(suscribir, () => estadoDe(nombre));
}

const CLAVE_ULTIMA_COMPRA = 'armatelo:ultima-compra';

/** Guarda el correo de la última compra para que un invitado pueda volver a ver su boleta. */
export function recordarCompra(orden) {
  try {
    window.sessionStorage.setItem(CLAVE_ULTIMA_COMPRA, JSON.stringify({ id: orden.id, correo: orden.cliente.correo }));
  } catch {
    // sin almacenamiento disponible
  }
}

function correoDeCompra(id) {
  try {
    const guardada = JSON.parse(window.sessionStorage.getItem(CLAVE_ULTIMA_COMPRA));
    return guardada && String(guardada.id) === String(id) ? guardada.correo : null;
  } catch {
    return null;
  }
}

/** Una orden (boleta) por id: la busca en la caché y, si no está, la pide a GET /ordenes/{id}. */
export function useOrden(id) {
  const enCache = useSyncExternalStore(suscribir, () => obtener('ordenes', id));
  const [estado, setEstado] = useState({ cargando: !enCache, error: '' });

  useEffect(() => {
    if (enCache) return undefined;
    let vigente = true;
    const correo = correoDeCompra(id);
    api(`/ordenes/${id}${correo ? `?correo=${encodeURIComponent(correo)}` : ''}`)
      .then((orden) => {
        if (vigente) guardarEnCache('ordenes', orden);
      })
      .catch((error) => {
        if (vigente) setEstado({ cargando: false, error: error.message });
      });
    return () => {
      vigente = false;
    };
  }, [id, enCache]);

  return { orden: enCache, cargando: !enCache && estado.cargando, error: estado.error };
=======
/** Hace que el componente se vuelva a dibujar con cualquier cambio de la capa de datos. */
export function useVersionDatos() {
  return useSyncExternalStore(suscribir, obtenerVersion);
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
}
