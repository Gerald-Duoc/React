import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TiendaProveedor } from '../../src/contexto/TiendaContexto.jsx';
import { Carrito } from '../../src/paginas/Carrito.jsx';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';

describe('Componente Carrito', () => {
  let falso;

  beforeEach(() => {
    spyOn(window, 'alert');
    spyOn(window, 'confirm').and.returnValue(true);
  });

  afterEach(() => {
    cleanup();
    falso.restaurar();
  });

  function renderizarCarrito(inicial = {}) {
    falso = instalarAlmacenFalso(inicial);
    return render(
      <MemoryRouter>
        <TiendaProveedor>
          <Carrito />
        </TiendaProveedor>
      </MemoryRouter>,
    );
  }

  it('muestra el estado vacío y deshabilita las acciones', () => {
    renderizarCarrito();

    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
    expect(screen.getByText('Finalizar compra').disabled).toBeTrue();
    expect(screen.getByText('Vaciar carrito').disabled).toBeTrue();
    expect(screen.getByText('Total: $0')).toBeInTheDocument();
  });

  it('suma, resta y elimina productos actualizando el total', async () => {
    renderizarCarrito({ chasonneCarrito: [{ id: 'espresso', cantidad: 2 }] });

    await waitFor(() => {
      expect(screen.getByText('Espresso')).toBeInTheDocument();
    });

    expect(screen.getByText('Total: $3.000')).toBeInTheDocument();

    fireEvent.click(screen.getByText('+'));
    await waitFor(() => {
      expect(screen.getByText('Total: $4.500')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('-'));
    await waitFor(() => {
      expect(screen.getByText('Total: $3.000')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Eliminar'));
    await waitFor(() => {
      expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
    });
  });

  it('finaliza la compra, registra el pedido y descuenta el stock', async () => {
    renderizarCarrito({ chasonneCarrito: [{ id: 'espresso', cantidad: 2 }] });

    await waitFor(() => {
      expect(screen.getByText('Total: $3.000')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Finalizar compra'));

    await waitFor(() => {
      expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
    });

    const pedidos = JSON.parse(falso.getItem('chasonnePedidos'));
    expect(pedidos.length).toBe(1);
    expect(pedidos[0].total).toBe(3000);

    const productos = JSON.parse(falso.getItem('chasonneProductos'));
    expect(productos.find((p) => p.id === 'espresso').stock).toBe(98);
  });
});
