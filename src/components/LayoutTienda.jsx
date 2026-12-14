import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useEstadoColeccion } from '../data/useColeccion.js';
import BarraNavegacion from './BarraNavegacion.jsx';
import CargaDatos from './CargaDatos.jsx';
import PieDePagina from './PieDePagina.jsx';

// La tienda necesita el catálogo (catalogo-service) antes de mostrar sus páginas.
const COLECCIONES_TIENDA = ['productos', 'categorias'];

/** Estructura común de todas las páginas públicas. */
export default function LayoutTienda() {
  const { pathname } = useLocation();
  // El catálogo viene del backend: si no responde, se avisa en todas las páginas.
  const { error } = useEstadoColeccion('productos');

  // Al cambiar de página se vuelve al comienzo.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <BarraNavegacion />
      <main className="flex-grow-1">
<<<<<<< HEAD
        {error && (
          <div className="container mt-3">
            <div className="alert alert-warning mb-0" role="alert">
              {error}
            </div>
          </div>
        )}
        <Outlet />
=======
        <CargaDatos colecciones={COLECCIONES_TIENDA}>
          <Outlet />
        </CargaDatos>
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
      </main>
      <PieDePagina />
    </div>
  );
}
