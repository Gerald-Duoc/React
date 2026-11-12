import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '../../src/componentes/Layout.jsx';
import { TiendaProveedor } from '../../src/contexto/TiendaContexto.jsx';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';

describe('Componente Layout (barra de navegación)', () => {
  let falso;

  afterEach(() => {
    cleanup();
    if (falso) falso.restaurar();
  });

  function renderizarLayout(inicial = {}) {
    falso = instalarAlmacenFalso(inicial);
    return render(
      <MemoryRouter initialEntries={['/']}>
        <TiendaProveedor>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<p>Contenido de inicio</p>} />
            </Route>
          </Routes>
        </TiendaProveedor>
      </MemoryRouter>,
    );
  }

  it('muestra "Ingresar" sin sesión y abre/cierra el menú móvil', () => {
    renderizarLayout();

    expect(screen.getByText('Ingresar')).toBeInTheDocument();
    expect(screen.queryByText('Panel')).toBeNull();
    expect(screen.getByText('Contenido de inicio')).toBeInTheDocument();

    const boton = screen.getByLabelText('Abrir menú de navegación');
    const menu = document.querySelector('#navMenu');

    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(menu.classList.contains('show')).toBeFalse();

    fireEvent.click(boton);
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(menu.classList.contains('show')).toBeTrue();

    fireEvent.click(boton);
    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(menu.classList.contains('show')).toBeFalse();
  });

  it('muestra el enlace Panel y el nombre del usuario con sesión de Administrador', async () => {
    renderizarLayout({
      chasonneSesion: {
        id: 'U-ADMIN',
        run: '11.111.111-1',
        nombre: 'Administrador Chascone Café',
        correo: 'admin@duoc.cl',
        rol: 'Administrador',
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Panel')).toBeInTheDocument();
    });
    expect(screen.getByText('Salir (Administrador Chascone Café)')).toBeInTheDocument();
    expect(screen.queryByText('Ingresar')).toBeNull();
  });

  it('cierra la sesión al hacer clic en Salir', async () => {
    renderizarLayout({
      chasonneSesion: {
        id: 'U-ADMIN',
        run: '11.111.111-1',
        nombre: 'Administrador Chascone Café',
        correo: 'admin@duoc.cl',
        rol: 'Administrador',
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Salir (Administrador Chascone Café)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Salir (Administrador Chascone Café)'));

    await waitFor(() => {
      expect(screen.getByText('Ingresar')).toBeInTheDocument();
    });
    expect(screen.queryByText('Panel')).toBeNull();
    expect(falso.getItem('chasonneSesion')).toBeNull();
  });
});
