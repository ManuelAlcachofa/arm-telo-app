// Utilidades compartidas por las pruebas.
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import { CarritoProvider } from '../context/CarritoContext.jsx';
<<<<<<< HEAD
import { normalizarOrden, reiniciarDB, sembrar } from '../data/db.js';
import { guardarSesion } from '../services/api.js';
import { datosServidor, fetchFalso, reiniciarServidor } from './servidorFalso.js';

/**
 * Deja el navegador como recién abierto y conecta la app a un backend simulado
 * (window.fetch responde desde src/test/servidorFalso.js en vez de ir a la red).
 */
=======
import { reiniciarDB } from '../data/db.js';
import { agregarProducto, reiniciarServidor, sesionDe } from './servidorFalso.js';

/** Deja el navegador, la caché de datos y el backend falso como recién abiertos. */
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
export function limpiarTodo() {
  window.localStorage.clear();
  window.sessionStorage.clear();
  reiniciarServidor();
  reiniciarDB();
  window.fetch = fetchFalso;
}

/** Deja una sesión iniciada como lo hace el login: token + usuario en localStorage. */
export function iniciarSesionComo(correo) {
  const usuario = datosServidor().usuarios.find((u) => u.correo === correo);
  const { password, ...publico } = usuario;
  guardarSesion(`token-${usuario.id}`, publico);
  return publico;
}

/** Deja la sesión iniciada (como si la persona hubiera hecho login). */
export function iniciarSesionComo(correo = 'admin@armatelo.cl') {
  window.localStorage.setItem('armatelo:sesion', JSON.stringify(sesionDe(correo)));
  reiniciarDB();
}

/**
 * Espera a que una condición se cumpla (por ejemplo, a que responda el backend).
 * Se usa en vez de waitFor(() => expect(...)) porque en Jasmine (Karma) expect no lanza errores.
 */
export function esperarQue(condicion, opciones) {
  return waitFor(() => {
    if (!condicion()) throw new Error('La condición todavía no se cumple.');
  }, opciones);
}

/** Dibuja un componente con el router y los contextos (sesión y carrito) que usa la aplicación. */
export function renderizarConApp(ui, { ruta = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <AuthProvider>
        <CarritoProvider>{ui}</CarritoProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

export const DATOS_PRODUCTO = {
  nombre: 'Ryzen 5 5600',
  marca: 'AMD',
  descripcion: 'Procesador de 6 núcleos.',
  categoriaId: 1,
  precio: 100000,
  precioOferta: '',
  stock: 5,
  stockCritico: 2,
  imagen: '',
};

<<<<<<< HEAD
/**
 * Crea un producto en el backend simulado y lo deja también en la caché del frontend,
 * como si la tienda ya lo hubiera cargado con GET /productos.
 */
export function crearProducto(cambios = {}) {
  const productos = datosServidor().productos;
  const producto = { ...DATOS_PRODUCTO, ...cambios, id: productos.length + 1 };
  productos.push(producto);
  sembrar('productos', productos.map((p) => ({ ...p })));
  return producto;
}

/** Copia una orden del backend simulado a la caché (como hace la app tras pagar). */
export function ordenEnCache(orden) {
  sembrar('ordenes', [normalizarOrden(orden)]);
}

/**
 * Espera a que se cumpla una condición (por ejemplo, que llegue la respuesta del backend).
 * Se usa en vez de waitFor(() => expect(...)) porque en Jasmine un expect fallido no lanza error.
 */
export function hasta(condicion) {
  return waitFor(() => {
    if (!condicion()) throw new Error('Todavía no se cumple la condición.');
  });
=======
/** Crea un producto en el backend falso y lo devuelve con el formato del frontend. */
export function crearProducto(cambios = {}) {
  return agregarProducto({ ...DATOS_PRODUCTO, ...cambios });
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
}
