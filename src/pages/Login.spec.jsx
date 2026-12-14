import { fireEvent, screen } from '@testing-library/react';
import { limpiarTodo, renderizarConApp, hasta } from '../test/ayudas.jsx';
import Login from './Login.jsx';

function ingresar(correo, password) {
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: correo } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('<Login />', () => {
  beforeEach(() => {
    limpiarTodo();
    renderizarConApp(<Login />);
  });

  it('muestra el error del backend cuando las credenciales son incorrectas', async () => {
    ingresar('admin@armatelo.cl', 'incorrecta1');
    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeTruthy();
    expect(window.localStorage.getItem('armatelo:token')).toBeNull();
  });

  it('inicia sesión con POST /auth/login y guarda el token JWT para las siguientes peticiones', async () => {
    ingresar('admin@armatelo.cl', 'Admin1234');
    await hasta(() => window.localStorage.getItem('armatelo:token'));
    expect(window.localStorage.getItem('armatelo:token')).toBe('token-1');
    expect(JSON.parse(window.localStorage.getItem('armatelo:usuario')).rol).toBe('admin');
  });

  it('valida el formato del correo antes de intentar entrar', () => {
    spyOn(window, 'fetch').and.callThrough();
    ingresar('no-es-correo', 'algo');
    expect(screen.getByText('Ingresa un correo válido.')).toBeTruthy();
    expect(window.fetch).not.toHaveBeenCalled();
  });
});
