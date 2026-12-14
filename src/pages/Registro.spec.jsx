import { fireEvent, screen } from '@testing-library/react';
<<<<<<< HEAD
import { limpiarTodo, renderizarConApp, hasta } from '../test/ayudas.jsx';
import { datosServidor } from '../test/servidorFalso.js';
=======
import { esperarQue, limpiarTodo, renderizarConApp } from '../test/ayudas.jsx';
import { usuariosEnServidor } from '../test/servidorFalso.js';
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
import Registro from './Registro.jsx';

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

describe('<Registro />', () => {
  beforeEach(() => {
    limpiarTodo();
    renderizarConApp(<Registro />);
  });

  it('guarda en el estado lo que la persona escribe', () => {
    escribir(/^Nombre/, 'Ana');
    expect(screen.getByLabelText(/^Nombre/).value).toBe('Ana');
  });

  it('muestra errores si se envía el formulario vacío y no crea el usuario', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByText('Ingresa el nombre.')).toBeTruthy();
    expect(screen.getByText('Ingresa tu correo electrónico.')).toBeTruthy();
<<<<<<< HEAD
    expect(datosServidor().usuarios.length).toBe(2); // no se llamó al backend: siguen solo las cuentas iniciales
=======
    expect(usuariosEnServidor().length).toBe(1); // solo el administrador inicial
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  });

  it('avisa cuando las contraseñas no coinciden', () => {
    escribir(/^Nombre/, 'Ana');
    escribir(/^Apellidos/, 'Rojas');
    escribir(/^Correo/, 'ana@correo.cl');
    escribir(/^Contraseña/, 'clave1234');
    escribir(/^Confirmar/, 'otraclave1');
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeTruthy();
  });

<<<<<<< HEAD
  it('crea la cuenta como cliente (POST /auth/registro) y deja la sesión iniciada', async () => {
=======
  it('crea la cuenta como cliente y deja la sesión iniciada cuando los datos son válidos', async () => {
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    escribir(/^Nombre/, 'Ana');
    escribir(/^Apellidos/, 'Rojas');
    escribir(/^Correo/, 'ANA@correo.cl');
    escribir(/^Contraseña/, 'clave1234');
    escribir(/^Confirmar/, 'clave1234');
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
<<<<<<< HEAD
    await hasta(() => window.localStorage.getItem('armatelo:token'));
    const creado = datosServidor().usuarios.find((u) => u.correo === 'ana@correo.cl');
    expect(creado.rol).toBe('cliente');
    expect(window.localStorage.getItem('armatelo:token')).toBe(`token-${creado.id}`);
  });

  it('muestra el error del backend si el correo ya está registrado', async () => {
=======

    await esperarQue(() => window.localStorage.getItem('armatelo:sesion') !== null);
    const creado = usuariosEnServidor().find((u) => u.correo === 'ana@correo.cl');
    expect(creado.rol).toBe('cliente');
    expect(JSON.parse(window.localStorage.getItem('armatelo:sesion')).usuario.id).toBe(creado.id);
  });

  it('no permite registrar dos veces el mismo correo', async () => {
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    escribir(/^Nombre/, 'Admin');
    escribir(/^Apellidos/, 'Falso');
    escribir(/^Correo/, 'admin@armatelo.cl');
    escribir(/^Contraseña/, 'clave1234');
    escribir(/^Confirmar/, 'clave1234');
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByText('Ya existe una cuenta con ese correo.')).toBeTruthy();
  });
});
