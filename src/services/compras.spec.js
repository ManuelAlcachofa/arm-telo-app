import { obtener } from '../data/db.js';
import { crearProducto, limpiarTodo } from '../test/ayudas.jsx';
<<<<<<< HEAD
import { datosServidor } from '../test/servidorFalso.js';
import { calcularIva, calcularTotales, codigoOrden, crearOrden, pagarOrden, productosSinStock } from './compras.js';
=======
import { productoEnServidor } from '../test/servidorFalso.js';
import { calcularTotales, codigoOrden, crearOrden, pagarOrden, productosSinStock } from './compras.js';
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75

describe('services/compras', () => {
  const cliente = { nombre: 'Pedro', apellidos: 'Soto', correo: 'pedro@correo.cl' };

  beforeEach(limpiarTodo);

  it('calcula el IVA del 19% redondeado a pesos', () => {
    expect(calcularIva(10000)).toBe(1900);
    expect(calcularIva(9990)).toBe(1898);
    expect(calcularIva(0)).toBe(0);
  });

  it('suma el IVA a los productos y el costo de despacho solo cuando corresponde', () => {
    const items = [{ producto: { precio: 10000, precioOferta: '' }, cantidad: 2 }];
    expect(calcularTotales(items, 'retiro')).toEqual({ subtotal: 20000, iva: 3800, envio: 0, total: 23800 });
    expect(calcularTotales(items, 'despacho')).toEqual({ subtotal: 20000, iva: 3800, envio: 3990, total: 27790 });
    expect(calcularTotales([], 'despacho').envio).toBe(0);
  });

  it('detecta los productos que superan el stock disponible', () => {
    const items = [
      { producto: { nombre: 'A', stock: 1 }, cantidad: 2 },
      { producto: { nombre: 'B', stock: 5 }, cantidad: 2 },
    ];
    expect(productosSinStock(items)).toEqual(['A']);
  });

<<<<<<< HEAD
  it('crea la orden con POST /ordenes y usa los totales que calcula el backend', async () => {
    const producto = crearProducto({ precio: 50000, precioOferta: 40000 });
    const orden = await crearOrden({ cliente, direccion: null, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    expect(datosServidor().ordenes[0].items).toEqual([jasmine.objectContaining({ productoId: producto.id, cantidad: 2 })]);
    expect(orden.estado).toBe('pendiente');
    expect(orden.subtotal).toBe(80000);
    expect(orden.iva).toBe(15200);
    expect(orden.total).toBe(95200);
    expect(orden.entregaId).toBe('retiro');
=======
  it('crea una orden pendiente con copia de los precios y número de boleta', async () => {
    const producto = crearProducto({ precio: 50000, precioOferta: 40000 });
    const orden = await crearOrden({ cliente, direccion: {}, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    expect(orden.estado).toBe('pendiente');
    expect(orden.entregaId).toBe('retiro');
    expect(orden.total).toBe(80000);
    expect(orden.items[0].precio).toBe(40000);
    expect(orden.numero).toMatch(/^\d{8}\d{2}$/);
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    expect(codigoOrden(orden)).toBe('ORDER00001');
    expect(obtener('ordenes', orden.id)).toBeTruthy();
  });

<<<<<<< HEAD
  it('un pago aprobado deja la orden pagada y el backend descuenta el stock', async () => {
    const producto = crearProducto({ stock: 5 });
    const orden = await crearOrden({ cliente, direccion: null, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    const respuesta = await pagarOrden(orden.id, 'aprobado');
=======
  it('el backend rechaza la orden si no hay stock suficiente', async () => {
    const producto = crearProducto({ stock: 1 });
    let error = null;
    try {
      await crearOrden({ cliente, direccion: {}, entregaId: 'retiro', items: [{ producto, cantidad: 3 }] });
    } catch (e) {
      error = e;
    }
    expect(error.response.status).toBe(409);
  });

  it('un pago aprobado marca la orden como pagada y descuenta el stock', async () => {
    const producto = crearProducto({ stock: 5 });
    const orden = await crearOrden({ cliente, direccion: {}, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    const respuesta = await pagarOrden(orden.id, 'aprobado', 0);
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    expect(respuesta.ok).toBeTrue();
    expect(respuesta.codigo).toBe('ORDER00001');
    expect(obtener('ordenes', orden.id).estado).toBe('pagada');
<<<<<<< HEAD
    expect(datosServidor().productos[0].stock).toBe(3);
=======
    expect(productoEnServidor(producto.id).stock).toBe(3);
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  });

  it('un pago rechazado deja la orden rechazada con el motivo y no toca el stock', async () => {
    const producto = crearProducto({ stock: 5 });
<<<<<<< HEAD
    const orden = await crearOrden({ cliente, direccion: null, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    const respuesta = await pagarOrden(orden.id, 'rechazado');
    expect(respuesta.ok).toBeFalse();
    expect(respuesta.motivo).toBe('El banco rechazó la transacción.');
    expect(obtener('ordenes', orden.id).estado).toBe('rechazada');
    expect(datosServidor().productos[0].stock).toBe(5);
=======
    const orden = await crearOrden({ cliente, direccion: {}, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    const respuesta = await pagarOrden(orden.id, 'rechazado', 0);
    expect(respuesta.ok).toBeFalse();
    expect(respuesta.motivo).toBe('El banco rechazó la transacción.');
    expect(obtener('ordenes', orden.id).estado).toBe('rechazada');
    expect(productoEnServidor(producto.id).stock).toBe(5);
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  });

  it('un reintento aprobado de una orden rechazada la deja pagada', async () => {
    const producto = crearProducto({ stock: 5 });
<<<<<<< HEAD
    const orden = await crearOrden({ cliente, direccion: null, entregaId: 'retiro', items: [{ producto, cantidad: 1 }] });
    await pagarOrden(orden.id, 'rechazado');
    await pagarOrden(orden.id, 'aprobado');
=======
    const orden = await crearOrden({ cliente, direccion: {}, entregaId: 'retiro', items: [{ producto, cantidad: 1 }] });
    await pagarOrden(orden.id, 'rechazado', 0);
    await pagarOrden(orden.id, 'aprobado', 0);
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    expect(obtener('ordenes', orden.id).estado).toBe('pagada');
  });

  it('devuelve el mensaje del backend cuando el pago falla', async () => {
    const respuesta = await pagarOrden(999, 'aprobado');
    expect(respuesta.ok).toBeFalse();
  });
});
