import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TiendaProveedor } from '../../src/contexto/TiendaContexto.jsx';
import { Carrito } from '../../src/paginas/Carrito.jsx';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';
import { instalarApiFalsa } from '../ayudas/apiFalsa.js';
import { esperarHasta } from '../ayudas/esperar.js';

describe('Componente Carrito', () => {
  let almacen;
  let apiFalsa;

  beforeEach(() => {
    spyOn(window, 'alert');
    spyOn(window, 'confirm').and.returnValue(true);
  });

  afterEach(() => {
    cleanup();
    apiFalsa.restaurar();
    almacen.restaurar();
  });

  function renderizarCarrito(inicial = {}) {
    almacen = instalarAlmacenFalso(inicial);
    apiFalsa = instalarApiFalsa();
    return render(
      <MemoryRouter>
        <TiendaProveedor>
          <Carrito />
        </TiendaProveedor>
      </MemoryRouter>,
    );
  }

  it('muestra el estado vacío y deshabilita las acciones', async () => {
    renderizarCarrito();

    await esperarHasta(() => {
      expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
    });
    expect(screen.getByText('Finalizar compra').disabled).toBeTrue();
    expect(screen.getByText('Vaciar carrito').disabled).toBeTrue();
    expect(screen.getByText('Total: $0')).toBeInTheDocument();
  });

  it('suma, resta y elimina productos actualizando el total', async () => {
    renderizarCarrito({ chasonneCarrito: [{ id: '1', cantidad: 2 }] });

    await esperarHasta(() => {
      expect(screen.getByText('Espresso')).toBeInTheDocument();
    });

    expect(screen.getByText('Total: $3.000')).toBeInTheDocument();

    fireEvent.click(screen.getByText('+'));
    await esperarHasta(() => {
      expect(screen.getByText('Total: $4.500')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('-'));
    await esperarHasta(() => {
      expect(screen.getByText('Total: $3.000')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Eliminar'));
    await esperarHasta(() => {
      expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
    });
  });

  it('finaliza la compra, registra el pedido y descuenta el stock', async () => {
    renderizarCarrito({ chasonneCarrito: [{ id: '1', cantidad: 2 }] });

    await esperarHasta(() => {
      expect(screen.getByText('Total: $3.000')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Finalizar compra'));

    await esperarHasta(() => {
      expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
    });

    expect(apiFalsa.estado.pedidos.length).toBe(1);
    expect(apiFalsa.estado.pedidos[0].total).toBe(3000);

    const espresso = apiFalsa.estado.productos.find((p) => p.nombre === 'Espresso');
    expect(espresso.stock).toBe(98);
  });
});
