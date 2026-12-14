import { fireEvent, screen } from '@testing-library/react';
import { carritoReducer, useCarrito } from './CarritoContext.jsx';
import { crearProducto, esperarQue, limpiarTodo, renderizarConApp } from '../test/ayudas.jsx';

describe('carritoReducer', () => {
  it('agrega un producto nuevo respetando el stock máximo', () => {
    expect(carritoReducer([], { tipo: 'agregar', id: 1, cantidad: 9, max: 3 })).toEqual([{ id: 1, cantidad: 3 }]);
  });

  it('suma cantidades de un producto que ya estaba, sin pasar del stock', () => {
    const estado = [{ id: 1, cantidad: 2 }];
    expect(carritoReducer(estado, { tipo: 'agregar', id: 1, cantidad: 5, max: 4 })).toEqual([{ id: 1, cantidad: 4 }]);
  });

  it('ignora la compra de productos sin stock', () => {
    const estado = [];
    expect(carritoReducer(estado, { tipo: 'agregar', id: 1, cantidad: 1, max: 0 })).toBe(estado);
  });

  it('quita la línea cuando la cantidad baja a 0', () => {
    expect(carritoReducer([{ id: 1, cantidad: 1 }], { tipo: 'cambiar', id: 1, cantidad: 0, max: 5 })).toEqual([]);
  });

  it('vacía el carrito', () => {
    expect(carritoReducer([{ id: 1, cantidad: 1 }], { tipo: 'vaciar' })).toEqual([]);
  });
});

describe('CarritoProvider', () => {
  function Sonda({ producto }) {
    const { items, subtotal, iva, total, cantidadTotal, agregar, quitar } = useCarrito();
    return (
      <div>
        <p data-testid="resumen">
          {cantidadTotal} unidades, neto {subtotal}, iva {iva}, total {total}, líneas {items.length}
        </p>
        <button type="button" onClick={() => agregar(producto)}>
          sumar
        </button>
        <button type="button" onClick={() => quitar(producto)}>
          sacar
        </button>
      </div>
    );
  }

  beforeEach(limpiarTodo);

<<<<<<< HEAD
  it('calcula el subtotal, el IVA y el total al agregar productos', () => {
=======
  it('calcula el total y la cantidad al agregar productos', async () => {
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
    const producto = crearProducto({ precio: 1000, precioOferta: 900, stock: 5 });
    renderizarConApp(<Sonda producto={producto} />);
    fireEvent.click(screen.getByText('sumar'));
    fireEvent.click(screen.getByText('sumar'));
<<<<<<< HEAD
    expect(screen.getByTestId('resumen').textContent).toBe('2 unidades, neto 1800, iva 342, total 2142, líneas 1');
=======
    // Los productos del carrito se toman del catálogo que llega desde el backend.
    await esperarQue(() => screen.getByTestId('resumen').textContent.startsWith('2 unidades'));
    expect(screen.getByTestId('resumen').textContent).toBe('2 unidades, total 1800, líneas 1');
>>>>>>> a74b394918ce3d05e3e58144ec2de875e849eb75
  });

  it('guarda el carrito en localStorage para que sobreviva a recargar', () => {
    const producto = crearProducto();
    renderizarConApp(<Sonda producto={producto} />);
    fireEvent.click(screen.getByText('sumar'));
    expect(JSON.parse(window.localStorage.getItem('armatelo:carrito'))).toEqual([{ id: producto.id, cantidad: 1 }]);
    fireEvent.click(screen.getByText('sacar'));
    expect(JSON.parse(window.localStorage.getItem('armatelo:carrito'))).toEqual([]);
  });

  it('no deja agregar un producto con el stock en blanco', async () => {
    const producto = crearProducto({ stock: '' });
    renderizarConApp(<Sonda producto={producto} />);
    fireEvent.click(screen.getByText('sumar'));
    await esperarQue(() => screen.getByTestId('resumen').textContent.includes('0 unidades'));
  });
});
