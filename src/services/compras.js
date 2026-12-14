// Lógica de compra: totales que se muestran en pantalla y llamadas al backend para crear y pagar órdenes.
import { cargar, guardarEnCache } from '../data/db.js';
import { api } from './api.js';
import { precioFinal, stockNumerico } from '../utils/productos.js';

export const OPCIONES_ENTREGA = [
  { id: 'despacho', etiqueta: 'Despacho a domicilio', costo: 3990 },
  { id: 'retiro', etiqueta: 'Retiro en tienda (gratis)', costo: 0 },
];

export const RESULTADOS_PAGO = [
  { id: 'aprobado', etiqueta: 'Pago aprobado' },
  { id: 'rechazado', etiqueta: 'Pago rechazado' },
];

/** Código visible de una orden, por ejemplo ORDER00012. */
export function codigoOrden(orden) {
  return `ORDER${String(orden.id).padStart(5, '0')}`;
}

export function costoEntrega(entregaId) {
  return OPCIONES_ENTREGA.find((o) => o.id === entregaId)?.costo ?? 0;
}

/** IVA en Chile: 19%. Los precios de los productos se guardan netos (sin IVA). */
export const TASA_IVA = 0.19;

/** IVA de un monto neto, redondeado a pesos (el CLP no usa decimales). */
export function calcularIva(neto) {
  return Math.round(neto * TASA_IVA);
}

/** items: [{ producto, cantidad }]. El IVA se aplica sobre los productos; el envío se suma aparte. */
export function calcularTotales(items, entregaId = 'retiro') {
  const subtotal = items.reduce((suma, i) => suma + precioFinal(i.producto) * i.cantidad, 0);
  const iva = calcularIva(subtotal);
  const envio = items.length > 0 ? costoEntrega(entregaId) : 0;
  return { subtotal, iva, envio, total: subtotal + iva + envio };
}

/** Devuelve los nombres de los productos que superan el stock disponible. */
export function productosSinStock(items) {
  return items.filter((i) => i.cantidad > stockNumerico(i.producto)).map((i) => i.producto.nombre);
}

/**
 * Crea la orden en el backend (POST /ordenes). Solo se envían ids y cantidades:
 * el backend vuelve a calcular precios, IVA, envío y total con los datos del catálogo.
 */
export async function crearOrden({ cliente, direccion, entregaId, items }) {
  const orden = await api('/ordenes', {
    metodo: 'POST',
    cuerpo: {
      cliente,
      direccion: entregaId === 'despacho' ? direccion : null,
      entrega: entregaId,
      items: items.map(({ producto, cantidad }) => ({ productoId: producto.id, cantidad })),
    },
  });
  return guardarEnCache('ordenes', orden);
}

/**
 * Paga una orden (POST /ordenes/{id}/pago). No hay pasarela real: el resultado (aprobado / rechazado)
 * lo elige la persona en el checkout. Si se aprueba, el backend descuenta el stock.
 * Devuelve { ok, codigo } o { ok: false, motivo }.
 */
export async function pagarOrden(ordenId, resultado = 'aprobado') {
  try {
    const respuesta = await api(`/ordenes/${ordenId}/pago`, { metodo: 'POST', cuerpo: { resultado } });
    if (respuesta.orden) guardarEnCache('ordenes', respuesta.orden);
    if (respuesta.ok) cargar('productos', { forzar: true }); // el stock cambió
    return respuesta;
  } catch (error) {
    return { ok: false, motivo: error.message };
  }
}
