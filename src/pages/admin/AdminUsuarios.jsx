import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alerta from '../../components/Alerta.jsx';
import EstadoVacio from '../../components/EstadoVacio.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { eliminar } from '../../data/db.js';
import { useColeccion } from '../../data/useColeccion.js';
import { mensajeDeError } from '../../services/api.js';

export default function AdminUsuarios() {
  const usuarios = useColeccion('usuarios');
  const { usuario: actual } = useAuth();
  const [aviso, setAviso] = useState('');

  const borrar = (u) => {
<<<<<<< HEAD
    if (!window.confirm(`¿Eliminar a ${u.nombre} ${u.apellidos}?`)) return;
    eliminar('usuarios', u.id).catch((error) => setAviso(error.message)); // DELETE /usuarios/{id}
=======
    if (window.confirm(`¿Eliminar a ${u.nombre} ${u.apellidos}?`)) {
      eliminar('usuarios', u.id).catch((error) => window.alert(mensajeDeError(error, 'No se pudo eliminar el usuario.')));
    }
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Usuarios</h1>
        <Link to="/admin/usuarios/nuevo" className="btn btn-primary btn-sm">
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Nuevo usuario
        </Link>
      </div>

      <Alerta mensaje={aviso} onCerrar={() => setAviso('')} />
      {usuarios.length === 0 ? (
        <EstadoVacio icono="bi-people" titulo="No hay usuarios" />
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Correo</th>
                <th scope="col">Rol</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>
                    {u.nombre} {u.apellidos}
                  </td>
                  <td>{u.correo}</td>
                  <td>
                    <span className={`badge text-bg-${{ admin: 'primary', vendedor: 'info' }[u.rol] ?? 'secondary'}`}>
                      {{ admin: 'Administrador', vendedor: 'Vendedor' }[u.rol] ?? 'Cliente'}
                    </span>
                  </td>
                  <td className="text-nowrap">
                    <Link to={`/admin/usuarios/${u.id}/editar`} className="btn btn-outline-primary btn-sm me-1">
                      Editar
                    </Link>
                    <Link to={`/admin/usuarios/${u.id}/historial`} className="btn btn-outline-secondary btn-sm me-1">
                      Historial de compras
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      disabled={actual?.id === u.id}
                      title={actual?.id === u.id ? 'No puedes eliminar tu propia cuenta' : undefined}
                      onClick={() => borrar(u)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
