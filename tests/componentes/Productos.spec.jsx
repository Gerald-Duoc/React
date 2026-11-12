import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TiendaProveedor } from '../../src/contexto/TiendaContexto.jsx';
import { Productos } from '../../src/paginas/Productos.jsx';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';

describe('Componente Productos', () => {
  let falso;

  beforeEach(() => {
    falso = instalarAlmacenFalso();
    spyOn(window, 'alert');
  });

  afterEach(() => {
    cleanup();
    falso.restaurar();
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

    await waitFor(() => {
      expect(document.querySelectorAll('.card').length).toBe(15);
    });
    expect(screen.getByText('Mostrando 15 de 15 productos')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Buscar producto'), {
      target: { value: 'moka' },
    });

    await waitFor(() => {
      expect(document.querySelectorAll('.card').length).toBe(1);
    });
    expect(screen.getByText('Cafetera Moka 6 tazas')).toBeInTheDocument();
    expect(screen.getByText('Mostrando 1 de 15 productos')).toBeInTheDocument();
  });

  it('agrega un producto al carrito y actualiza el estado global', async () => {
    renderizarProductos();

    await waitFor(() => {
      expect(document.querySelectorAll('.card').length).toBe(15);
    });

    const tarjeta = screen.getByText('Espresso').closest('.card');
    fireEvent.click(within(tarjeta).getByText('Añadir al carrito'));

    await waitFor(() => {
      expect(JSON.parse(falso.getItem('chasonneCarrito'))).toEqual([
        { id: 'espresso', cantidad: 1 },
      ]);
    });
    expect(window.alert).toHaveBeenCalledWith('Espresso agregado al carrito.');
  });
});
