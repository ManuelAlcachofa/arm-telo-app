import { fireEvent, screen, within } from '@testing-library/react';
<<<<<<< HEAD
import { listar } from '../../data/db.js';
import { crearProducto, iniciarSesionComo, limpiarTodo, renderizarConApp, hasta } from '../../test/ayudas.jsx';
import { datosServidor } from '../../test/servidorFalso.js';
=======
import { crearProducto, esperarQue, iniciarSesionComo, limpiarTodo, renderizarConApp } from '../../test/ayudas.jsx';
import { productoEnServidor } from '../../test/servidorFalso.js';
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
import App from '../../App.jsx';
import AdminProductos from './AdminProductos.jsx';
import { validarProducto } from './AdminProductoForm.jsx';
import { calcularReporte } from './AdminReportes.jsx';

describe('Panel de administración', () => {
  beforeEach(limpiarTodo);

  describe('validarProducto', () => {
    const valido = { nombre: 'A', categoriaId: '1', precio: '1000', precioOferta: '', stock: '', stockCritico: 5 };

    it('acepta un producto con el stock en blanco', () => {
      expect(Object.values(validarProducto(valido)).every((m) => !m)).toBeTrue();
    });

    it('rechaza una oferta mayor o igual al precio normal', () => {
      expect(validarProducto({ ...valido, precioOferta: '1000' }).precioOferta).toContain('menor');
    });

    it('rechaza stocks que no sean enteros', () => {
      expect(validarProducto({ ...valido, stock: '2.5' }).stock).toContain('entero');
    });
  });

  describe('calcularReporte', () => {
    it('suma solo las órdenes pagadas y ordena los más vendidos', () => {
      const ordenes = [
        { estado: 'pagada', total: 3000, items: [{ nombre: 'A', cantidad: 2, subtotal: 2000, categoriaId: 1 }, { nombre: 'B', cantidad: 1, subtotal: 1000, categoriaId: 1 }] },
        { estado: 'rechazada', total: 500, items: [{ nombre: 'A', cantidad: 9, subtotal: 500, categoriaId: 1 }] },
      ];
      const reporte = calcularReporte(ordenes, [], [{ id: 1, nombre: 'Procesadores' }]);
      expect(reporte.ingresos).toBe(3000);
      expect(reporte.cantidadRechazadas).toBe(1);
      expect(reporte.masVendidos[0]).toEqual(['A', 2]);
      expect(reporte.ventasPorCategoria[0]).toEqual(['Procesadores', 3000]);
    });
  });

  describe('<AdminProductos />', () => {
    beforeEach(() => iniciarSesionComo('admin@armatelo.cl'));

<<<<<<< HEAD
    it('muestra un mensaje cuando el backend no tiene productos', async () => {
=======
    it('muestra un mensaje cuando todavía no hay productos', async () => {
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
      renderizarConApp(<AdminProductos />);
      expect(await screen.findByText('Aún no hay productos')).toBeTruthy();
    });

<<<<<<< HEAD
    it('elimina un producto con DELETE /productos/{id} después de confirmar', async () => {
      crearProducto({ nombre: 'Producto uno' });
=======
    it('elimina un producto en el backend después de confirmar', async () => {
      const uno = crearProducto({ nombre: 'Producto uno' });
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
      crearProducto({ nombre: 'Producto dos' });
      const confirmar = spyOn(window, 'confirm').and.returnValue(true);
      renderizarConApp(<AdminProductos />);

      const fila = (await screen.findByText('Producto uno')).closest('tr');
      fireEvent.click(within(fila).getByRole('button', { name: 'Eliminar' }));

      expect(confirmar).toHaveBeenCalled();
<<<<<<< HEAD
      await hasta(() => listar('productos').length === 1);
      expect(listar('productos').map((p) => p.nombre)).toEqual(['Producto dos']);
      expect(datosServidor().productos.map((p) => p.nombre)).toEqual(['Producto dos']);
=======
      await esperarQue(() => screen.queryByText('Producto uno') === null);
      expect(productoEnServidor(uno.id)).toBeNull();
      expect(screen.getByText('Producto dos')).toBeTruthy();
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    });

    it('no elimina nada si se cancela la confirmación', async () => {
      const uno = crearProducto({ nombre: 'Producto uno' });
      spyOn(window, 'confirm').and.returnValue(false);
      renderizarConApp(<AdminProductos />);
<<<<<<< HEAD
      fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
      expect(listar('productos').length).toBe(1);
      expect(datosServidor().productos.length).toBe(1);
=======
      fireEvent.click(await screen.findByRole('button', { name: 'Eliminar' }));
      expect(productoEnServidor(uno.id)).toBeTruthy();
      expect(screen.getByText('Producto uno')).toBeTruthy();
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    });
  });

  describe('protección de rutas', () => {
    it('manda a iniciar sesión a quien no ha entrado', async () => {
      renderizarConApp(<App />, { ruta: '/admin' });
      expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeTruthy();
    });

<<<<<<< HEAD
    it('deja entrar al administrador', () => {
=======
    it('deja entrar al administrador', async () => {
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
      iniciarSesionComo('admin@armatelo.cl');
      renderizarConApp(<App />, { ruta: '/admin' });
      expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy();
    });

    it('al vendedor lo manda a órdenes y solo le muestra órdenes y productos en el menú', () => {
      iniciarSesionComo('vendedor@armatelo.cl');
      renderizarConApp(<App />, { ruta: '/admin' });
      expect(screen.getByRole('heading', { name: 'Órdenes y boletas' })).toBeTruthy();
      const menu = within(screen.getByRole('navigation', { name: 'Menú del administrador' }));
      expect(menu.queryByText('Usuarios')).toBeNull();
      expect(menu.queryByText('Dashboard')).toBeNull();
      expect(menu.getByText('Productos')).toBeTruthy();
    });

    it('el vendedor ve los productos pero no puede editarlos ni eliminarlos', () => {
      crearProducto({ nombre: 'Producto uno' });
      iniciarSesionComo('vendedor@armatelo.cl');
      renderizarConApp(<App />, { ruta: '/admin/productos' });
      expect(screen.getByText('Producto uno')).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();
      expect(screen.getByRole('link', { name: 'Ver detalle' })).toBeTruthy();
    });

    it('si el backend rechaza el token, se cierra la sesión y pide volver a entrar', async () => {
      window.localStorage.setItem('armatelo:token', 'token-999');
      window.localStorage.setItem('armatelo:usuario', JSON.stringify({ id: 999, rol: 'admin', correo: 'x@x.cl' }));
      renderizarConApp(<App />, { ruta: '/admin' });
      expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeTruthy();
      expect(window.localStorage.getItem('armatelo:token')).toBeNull();
    });
  });
});
