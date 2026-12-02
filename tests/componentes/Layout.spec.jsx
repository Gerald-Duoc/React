import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '../../src/componentes/Layout.jsx';
import { TiendaProveedor } from '../../src/contexto/TiendaContexto.jsx';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';
import { instalarApiFalsa } from '../ayudas/apiFalsa.js';
import { esperarHasta } from '../ayudas/esperar.js';

describe('Componente Layout (barra de navegación)', () => {
  let almacen;
  let apiFalsa;

  afterEach(() => {
    cleanup();
    if (apiFalsa) apiFalsa.restaurar();
    if (almacen) almacen.restaurar();
  });

  function renderizarLayout(inicial = {}) {
    almacen = instalarAlmacenFalso(inicial);
    apiFalsa = instalarApiFalsa();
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

  it('muestra "Ingresar" sin sesión y abre/cierra el menú móvil', async () => {
    renderizarLayout();

    await esperarHasta(() => {
      expect(screen.getByText('Ingresar')).toBeInTheDocument();
    });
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

  it('restaura la sesión JWT y muestra el enlace Panel', async () => {
    renderizarLayout({ chasonneToken: 'token-1' });

    await esperarHasta(() => {
      expect(screen.getByText('Panel')).toBeInTheDocument();
    });
    expect(screen.getByText('Salir (Administrador Chascone Café)')).toBeInTheDocument();
    expect(screen.queryByText('Ingresar')).toBeNull();
  });

  it('cierra la sesión al hacer clic en Salir', async () => {
    renderizarLayout({ chasonneToken: 'token-1' });

    await esperarHasta(() => {
      expect(screen.getByText('Salir (Administrador Chascone Café)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Salir (Administrador Chascone Café)'));

    await esperarHasta(() => {
      expect(screen.getByText('Ingresar')).toBeInTheDocument();
    });
    expect(screen.queryByText('Panel')).toBeNull();
    expect(almacen.getItem('chasonneToken')).toBeNull();
  });
});
