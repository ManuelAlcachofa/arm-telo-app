import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useEstadoColeccion } from '../data/useColeccion.js';
import BarraNavegacion from './BarraNavegacion.jsx';
import PieDePagina from './PieDePagina.jsx';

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
        {error && (
          <div className="container mt-3">
            <div className="alert alert-warning mb-0" role="alert">
              {error}
            </div>
          </div>
        )}
        <Outlet />
      </main>
      <PieDePagina />
    </div>
  );
}
