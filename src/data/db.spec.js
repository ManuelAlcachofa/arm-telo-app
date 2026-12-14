<<<<<<< HEAD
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
=======
import { actualizar, cargar, crear, eliminar, estadoCarga, listar, obtener, reiniciarDB, suscribir } from './db.js';
import { iniciarSesionComo, limpiarTodo } from '../test/ayudas.jsx';
import { productoEnServidor } from '../test/servidorFalso.js';

describe('data/db (capa de datos conectada al backend)', () => {
  beforeEach(() => {
    limpiarTodo();
    iniciarSesionComo('admin@armatelo.cl'); // crear/editar/eliminar productos exige rol admin
  });

  it('carga las colecciones desde el backend: productos vacíos y categorías iniciales', async () => {
    expect(listar('productos')).toEqual([]);
    await cargar('productos');
    await cargar('categorias');
    expect(estadoCarga('productos')).toBe('lista');
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    expect(listar('productos')).toEqual([]);
    expect(datosServidor().productos).toEqual([]);
  });

<<<<<<< HEAD
  it('si el backend rechaza la operación, lanza el mensaje y no toca la caché', async () => {
    let mensaje = '';
    try {
      await crear('productos', { nombre: 'A' });
    } catch (error) {
      mensaje = error.message;
    }
    expect(mensaje).toBe('Debes iniciar sesión.');
=======
  it('CREATE: guarda en el backend y devuelve el registro con el id asignado', async () => {
    await cargar('productos');
    const a = await crear('productos', { nombre: 'A', categoriaId: 1, precio: 100, stockCritico: 1 });
    const b = await crear('productos', { nombre: 'B', categoriaId: 1, precio: 200, stockCritico: 1 });
    expect(a.id).toBe(1);
    expect(b.id).toBe(2);
    expect(listar('productos').length).toBe(2);
    expect(productoEnServidor(2).nombre).toBe('B');
  });

  it('adapta los campos vacíos: null del backend se ve como "" en el frontend', async () => {
    const p = await crear('productos', { nombre: 'A', categoriaId: 1, precio: 100, precioOferta: '', stock: '', stockCritico: 1 });
    expect(p.precioOferta).toBe('');
    expect(p.stock).toBe('');
    expect(productoEnServidor(p.id).stock).toBeNull();
  });

  it('READ: obtiene un registro por id aunque el id venga como texto', async () => {
    await crear('productos', { nombre: 'A', categoriaId: 1, precio: 100, stockCritico: 1 });
    expect(obtener('productos', '1').nombre).toBe('A');
    expect(obtener('productos', 99)).toBeNull();
  });

  it('UPDATE: mezcla los cambios sin perder los otros campos', async () => {
    await cargar('productos');
    await crear('productos', { nombre: 'A', categoriaId: 1, precio: 100, stockCritico: 1 });
    const editado = await actualizar('productos', 1, { precio: 200 });
    expect(editado.nombre).toBe('A');
    expect(editado.precio).toBe(200);
    expect(productoEnServidor(1).precio).toBe(200);
  });

  it('DELETE: elimina el registro en el backend y en la caché', async () => {
    await cargar('productos');
    await crear('productos', { nombre: 'A', categoriaId: 1, precio: 100, stockCritico: 1 });
    expect(await eliminar('productos', 1)).toBeTrue();
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    expect(listar('productos')).toEqual([]);
    expect(productoEnServidor(1)).toBeNull();
  });

<<<<<<< HEAD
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
=======
  it('una operación rechazada por el backend lanza un error', async () => {
    let error = null;
    try {
      await eliminar('productos', 999);
    } catch (e) {
      error = e;
    }
    expect(error.response.status).toBe(404);
  });

  it('avisa a los suscriptores en cada cambio y deja de avisar al desuscribirse', async () => {
    await cargar('productos');
    const aviso = jasmine.createSpy('aviso');
    const desuscribir = suscribir(aviso);
    await crear('productos', { nombre: 'A', categoriaId: 1, precio: 100, stockCritico: 1 });
    expect(aviso).toHaveBeenCalledTimes(1);
    desuscribir();
    await crear('productos', { nombre: 'B', categoriaId: 1, precio: 100, stockCritico: 1 });
    expect(aviso).toHaveBeenCalledTimes(1);
  });

  it('reiniciarDB vacía la caché para volver a pedir los datos', async () => {
    await crear('productos', { nombre: 'A', categoriaId: 1, precio: 100, stockCritico: 1 });
    reiniciarDB();
    expect(estadoCarga('productos')).toBe('pendiente');
    expect(listar('productos')).toEqual([]);
    await cargar('productos');
    expect(listar('productos').length).toBe(1);
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  });
});
