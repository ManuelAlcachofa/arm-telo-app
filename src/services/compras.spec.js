import { obtener } from '../data/db.js';
import { crearProducto, limpiarTodo } from '../test/ayudas.jsx';
import { datosServidor } from '../test/servidorFalso.js';
import { calcularIva, calcularTotales, codigoOrden, crearOrden, pagarOrden, productosSinStock } from './compras.js';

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

  it('crea la orden con POST /ordenes y usa los totales que calcula el backend', async () => {
    const producto = crearProducto({ precio: 50000, precioOferta: 40000 });
    const orden = await crearOrden({ cliente, direccion: null, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    expect(datosServidor().ordenes[0].items).toEqual([jasmine.objectContaining({ productoId: producto.id, cantidad: 2 })]);
    expect(orden.estado).toBe('pendiente');
    expect(orden.subtotal).toBe(80000);
    expect(orden.iva).toBe(15200);
    expect(orden.total).toBe(95200);
    expect(orden.entregaId).toBe('retiro');
    expect(codigoOrden(orden)).toBe('ORDER00001');
    expect(obtener('ordenes', orden.id)).toBeTruthy();
  });

  it('un pago aprobado deja la orden pagada y el backend descuenta el stock', async () => {
    const producto = crearProducto({ stock: 5 });
    const orden = await crearOrden({ cliente, direccion: null, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    const respuesta = await pagarOrden(orden.id, 'aprobado');
    expect(respuesta.ok).toBeTrue();
    expect(obtener('ordenes', orden.id).estado).toBe('pagada');
    expect(datosServidor().productos[0].stock).toBe(3);
  });

  it('un pago rechazado deja la orden rechazada con el motivo y no toca el stock', async () => {
    const producto = crearProducto({ stock: 5 });
    const orden = await crearOrden({ cliente, direccion: null, entregaId: 'retiro', items: [{ producto, cantidad: 2 }] });
    const respuesta = await pagarOrden(orden.id, 'rechazado');
    expect(respuesta.ok).toBeFalse();
    expect(respuesta.motivo).toBe('El banco rechazó la transacción.');
    expect(obtener('ordenes', orden.id).estado).toBe('rechazada');
    expect(datosServidor().productos[0].stock).toBe(5);
  });

  it('un reintento aprobado de una orden rechazada la deja pagada', async () => {
    const producto = crearProducto({ stock: 5 });
    const orden = await crearOrden({ cliente, direccion: null, entregaId: 'retiro', items: [{ producto, cantidad: 1 }] });
    await pagarOrden(orden.id, 'rechazado');
    await pagarOrden(orden.id, 'aprobado');
    expect(obtener('ordenes', orden.id).estado).toBe('pagada');
  });

  it('devuelve el mensaje del backend cuando el pago falla', async () => {
    const respuesta = await pagarOrden(999, 'aprobado');
    expect(respuesta.ok).toBeFalse();
  });
});
