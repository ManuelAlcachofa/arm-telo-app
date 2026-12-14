import { actualizar, cargar, crear, eliminar, estadoDe, listar, obtener, olvidar, suscribir } from './db.js';
import { iniciarSesionComo, limpiarTodo } from '../test/ayudas.jsx';
import { datosServidor } from '../test/servidorFalso.js';

describe('data/db (caché de los datos del backend)', () => {
  beforeEach(limpiarTodo);

  it('READ: carga una colección con GET y la deja en la caché', async () => {
    expect(estadoDe('categorias').cargado).toBeFalse();
    await cargar('categorias');
    expect(estadoDe('categorias').cargado).toBeTrue();
    expect(listar('categorias').length).toBe(datosServidor().categorias.length);
    expect(obtener('categorias', '1').nombre).toBe('Procesadores');
    expect(obtener('categorias', 99)).toBeNull();
  });

  it('no vuelve a pedir una colección ya cargada, salvo que se fuerce', async () => {
    spyOn(window, 'fetch').and.callThrough();
    await cargar('categorias');
    await cargar('categorias');
    expect(window.fetch).toHaveBeenCalledTimes(1);
    await cargar('categorias', { forzar: true });
    expect(window.fetch).toHaveBeenCalledTimes(2);
  });

  it('CREATE: hace POST con el token y agrega lo que devuelve el backend', async () => {
    iniciarSesionComo('admin@armatelo.cl');
    const creado = await crear('productos', { nombre: 'A', categoriaId: 1, precio: 100, precioOferta: '', stock: '', stockCritico: 1 });
    expect(creado.id).toBe(1);
    expect(datosServidor().productos[0].stock).toBeNull(); // '' se envía como null
    expect(creado.stock).toBe(''); // y vuelve como '' para los formularios
    expect(listar('productos').length).toBe(1);
  });

  it('UPDATE: hace PUT y reemplaza el registro en la caché', async () => {
    iniciarSesionComo('admin@armatelo.cl');
    await crear('productos', { nombre: 'A', precio: 100 });
    const editado = await actualizar('productos', 1, { nombre: 'A', precio: 200 });
    expect(editado.precio).toBe(200);
    expect(obtener('productos', 1).precio).toBe(200);
  });

  it('DELETE: elimina en el backend y lo quita de la caché', async () => {
    iniciarSesionComo('admin@armatelo.cl');
    await crear('productos', { nombre: 'A' });
    await eliminar('productos', 1);
    expect(listar('productos')).toEqual([]);
    expect(datosServidor().productos).toEqual([]);
  });

  it('si el backend rechaza la operación, lanza el mensaje y no toca la caché', async () => {
    let mensaje = '';
    try {
      await crear('productos', { nombre: 'A' });
    } catch (error) {
      mensaje = error.message;
    }
    expect(mensaje).toBe('Debes iniciar sesión.');
    expect(listar('productos')).toEqual([]);
  });

  it('las órdenes dependen del rol: el admin ve todas y un invitado ninguna', async () => {
    datosServidor().ordenes.push({ id: 1, cliente: { correo: 'x@x.cl' }, entrega: 'retiro', items: [] });
    await cargar('ordenes');
    expect(listar('ordenes')).toEqual([]);
    iniciarSesionComo('admin@armatelo.cl');
    olvidar(['ordenes']);
    await cargar('ordenes');
    expect(listar('ordenes').length).toBe(1);
    expect(listar('ordenes')[0].entregaId).toBe('retiro');
  });

  it('avisa a los suscriptores en cada cambio y deja de avisar al desuscribirse', async () => {
    let avisos = 0;
    const desuscribir = suscribir(() => {
      avisos += 1;
    });
    await cargar('categorias');
    expect(avisos).toBeGreaterThan(0);
    desuscribir();
    const antes = avisos;
    await cargar('categorias', { forzar: true });
    expect(avisos).toBe(antes);
  });
});
