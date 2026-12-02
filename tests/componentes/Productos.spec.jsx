import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TiendaProveedor } from '../../src/contexto/TiendaContexto.jsx';
import { Productos } from '../../src/paginas/Productos.jsx';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';
import { instalarApiFalsa } from '../ayudas/apiFalsa.js';
import { esperarHasta } from '../ayudas/esperar.js';

describe('Componente Productos', () => {
  let almacen;
  let apiFalsa;

  beforeEach(() => {
    almacen = instalarAlmacenFalso();
    apiFalsa = instalarApiFalsa();
    spyOn(window, 'alert');
  });

  afterEach(() => {
    cleanup();
    apiFalsa.restaurar();
    almacen.restaurar();
  });

  function renderizarProductos() {
    return render(
      <MemoryRouter>
        <TiendaProveedor>
          <Productos />
        </TiendaProveedor>
      </MemoryRouter>,
    );
  }

  it('muestra los 15 productos del catálogo y filtra por nombre', async () => {
    renderizarProductos();

    await esperarHasta(() => {
      expect(document.querySelectorAll('.card').length).toBe(15);
    });
    expect(screen.getByText('Mostrando 15 de 15 productos')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Buscar producto'), {
      target: { value: 'moka' },
    });

    await esperarHasta(() => {
      expect(document.querySelectorAll('.card').length).toBe(1);
    });
    expect(screen.getByText('Cafetera Moka 6 tazas')).toBeInTheDocument();
    expect(screen.getByText('Mostrando 1 de 15 productos')).toBeInTheDocument();
  });

  it('agrega un producto al carrito y actualiza el estado global', async () => {
    renderizarProductos();

    await esperarHasta(() => {
      expect(document.querySelectorAll('.card').length).toBe(15);
    });

    const tarjeta = screen.getByText('Espresso').closest('.card');
    fireEvent.click(within(tarjeta).getByText('Añadir al carrito'));

    await esperarHasta(() => {
      expect(JSON.parse(almacen.getItem('chasonneCarrito'))).toEqual([
        { id: '1', cantidad: 1 },
      ]);
    });
    expect(window.alert).toHaveBeenCalledWith('Espresso agregado al carrito.');
    expect(apiFalsa.idProducto('Espresso')).toBe('1');
  });
});
