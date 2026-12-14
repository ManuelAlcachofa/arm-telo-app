/** Mensaje mientras llegan los datos del backend. */
export default function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="text-center text-secondary py-5" role="status">
      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      {texto}
    </div>
  );
}
