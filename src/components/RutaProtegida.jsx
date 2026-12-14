import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Protege un grupo de rutas.
 * - Sin sesión: manda a /login.
 * - Con `roles`: si el rol del usuario no está en la lista, lo manda a `redirigir` (por defecto, el inicio).
 */
export default function RutaProtegida({ roles = null, redirigir = '/' }) {
  const { usuario } = useAuth();
  const ubicacion = useLocation();
  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to={redirigir} replace />;
  return <Outlet />;
}
