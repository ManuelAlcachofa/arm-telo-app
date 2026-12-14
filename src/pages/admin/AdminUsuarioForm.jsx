import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alerta from '../../components/Alerta.jsx';
import Cargando from '../../components/Cargando.jsx';
import Boton from '../../components/Boton.jsx';
import CampoFormulario from '../../components/CampoFormulario.jsx';
import EstadoVacio from '../../components/EstadoVacio.jsx';
<<<<<<< HEAD
import { actualizar, crear, listar } from '../../data/db.js';
import { useEstadoColeccion } from '../../data/useColeccion.js';
=======
import { actualizar, crear, listar, obtener } from '../../data/db.js';
import { mensajeDeError } from '../../services/api.js';
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
import { sinErrores, validarEmail, validarPassword, validarRequerido } from '../../utils/validaciones.js';

export function validarUsuario(d, { editando }) {
  return {
    nombre: validarRequerido(d.nombre, 'el nombre'),
    apellidos: validarRequerido(d.apellidos, 'los apellidos'),
    correo: validarEmail(d.correo),
    // Al editar, la contraseña solo se valida si se escribió una nueva.
    password: editando && !d.password ? '' : validarPassword(d.password),
  };
}

export default function AdminUsuarioForm() {
  const { id } = useParams();
  const usuarios = useEstadoColeccion('usuarios');
  const existente = id ? usuarios.datos.find((u) => String(u.id) === String(id)) : null;

  if (id && !usuarios.cargado) return <Cargando />;
  if (id && !existente) {
    return (
      <EstadoVacio icono="bi-person-x" titulo="No encontramos ese usuario">
        <Link to="/admin/usuarios" className="btn btn-primary">
          Volver a usuarios
        </Link>
      </EstadoVacio>
    );
  }

  return <FormularioUsuario key={id ?? 'nuevo'} existente={existente} />;
}

function FormularioUsuario({ existente }) {
  const navegar = useNavigate();
  const [datos, setDatos] = useState(
    existente ? { ...existente, password: '' } : { nombre: '', apellidos: '', correo: '', password: '', rol: 'cliente' },
  );
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');

  const cambiar = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }));

  const guardar = async (evento) => {
    evento.preventDefault();
    const nuevos = validarUsuario(datos, { editando: Boolean(existente) });
    setErrores(nuevos);
    setAviso('');
    if (!sinErrores(nuevos)) return;

    const correo = datos.correo.trim().toLowerCase();
    const repetido = listar('usuarios').some((u) => u.correo.toLowerCase() === correo && u.id !== existente?.id);
    if (repetido) {
      setAviso('Ya existe una cuenta con ese correo.');
      return;
    }

<<<<<<< HEAD
    // PUT reemplaza el registro completo: se mantienen teléfono y dirección. Sin contraseña nueva, se conserva la actual.
    const registro = {
      telefono: existente?.telefono ?? '',
      region: existente?.region ?? '',
      comuna: existente?.comuna ?? '',
      calle: existente?.calle ?? '',
      departamento: existente?.departamento ?? '',
      nombre: datos.nombre.trim(),
      apellidos: datos.apellidos.trim(),
      correo,
      rol: datos.rol,
      password: datos.password || null,
    };
    try {
      if (existente) await actualizar('usuarios', existente.id, registro); // PUT /usuarios/{id}
      else await crear('usuarios', registro); // POST /usuarios
      navegar('/admin/usuarios');
    } catch (error) {
      setAviso(error.message);
    }
=======
    const registro = { nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(), correo, rol: datos.rol };
    if (datos.password) registro.password = datos.password;
    try {
      if (existente) await actualizar('usuarios', existente.id, registro);
      else await crear('usuarios', { telefono: '', region: '', comuna: '', calle: '', departamento: '', ...registro });
    } catch (error) {
      setAviso(mensajeDeError(error, 'No se pudo guardar el usuario.'));
      return;
    }
    navegar('/admin/usuarios');
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  };

  return (
    <>
      <Link to="/admin/usuarios" className="small">
        ← Volver a usuarios
      </Link>
      <h1 className="h3 mt-2 mb-3">{existente ? 'Editar usuario' : 'Nuevo usuario'}</h1>
      <Alerta mensaje={aviso} />
      <form onSubmit={guardar} noValidate className="card p-3 p-md-4 contenedor-formulario ms-0">
        <CampoFormulario id="nombre" etiqueta="Nombre" requerido valor={datos.nombre} onChange={cambiar('nombre')} error={errores.nombre} />
        <CampoFormulario id="apellidos" etiqueta="Apellidos" requerido valor={datos.apellidos} onChange={cambiar('apellidos')} error={errores.apellidos} />
        <CampoFormulario id="correo" etiqueta="Correo electrónico" tipo="email" requerido valor={datos.correo} onChange={cambiar('correo')} error={errores.correo} />
        <CampoFormulario
          id="password"
          etiqueta={existente ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          tipo="password"
          requerido={!existente}
          autoComplete="new-password"
          valor={datos.password}
          onChange={cambiar('password')}
          error={errores.password}
          ayuda={existente ? 'Déjalo en blanco para mantener la actual.' : 'Mínimo 8 caracteres.'}
        />
        <CampoFormulario
          id="rol"
          etiqueta="Rol"
          tipo="select"
          valor={datos.rol}
          onChange={cambiar('rol')}
          opciones={[
            { valor: 'cliente', etiqueta: 'Cliente' },
            { valor: 'vendedor', etiqueta: 'Vendedor' },
            { valor: 'admin', etiqueta: 'Administrador' },
          ]}
        />
        <div className="d-flex gap-2">
          <Boton etiqueta={existente ? 'Guardar cambios' : 'Crear usuario'} tipo="submit" />
          <Link to="/admin/usuarios" className="btn btn-outline-secondary">
            Cancelar
          </Link>
        </div>
      </form>
    </>
  );
}
