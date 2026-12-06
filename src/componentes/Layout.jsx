import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';

const enlaces = [
  { to: '/', texto: 'Inicio', end: true },
  { to: '/productos', texto: 'Productos' },
  { to: '/categorias', texto: 'Categorías' },
  { to: '/blog', texto: 'Blog' },
  { to: '/sobre-nosotros', texto: 'Sobre nosotros' },
  { to: '/contacto', texto: 'Contacto' },
];

function claseEnlace({ isActive }) {
  return 'nav-link' + (isActive ? ' active' : '');
}

export function Layout() {
  const { itemsCarrito, sesion, cerrarSesion } = useTienda();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const ubicacion = useLocation();

  // Cierra el menú móvil al cambiar de página.
  const cerrarMenu = () => setMenuAbierto(false);

  const salir = (event) => {
    event.preventDefault();
    cerrarSesion();
    cerrarMenu();
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark nav-con-fondo">
        <div className="container">
          <Link className="navbar-brand" to="/" onClick={cerrarMenu}>
            ☕ Chascone Café
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            aria-controls="navMenu"
            aria-expanded={menuAbierto}
            aria-label="Abrir menú de navegación"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div
            className={'collapse navbar-collapse' + (menuAbierto ? ' show' : '')}
            id="navMenu"
          >
            <ul className="navbar-nav ms-auto">
              {enlaces.map((enlace) => (
                <li className="nav-item" key={enlace.to}>
                  <NavLink
                    to={enlace.to}
                    end={enlace.end}
                    className={claseEnlace}
                    onClick={cerrarMenu}
                  >
                    {enlace.texto}
                  </NavLink>
                </li>
              ))}
              <li className="nav-item">
                <NavLink to="/carrito" className={claseEnlace} onClick={cerrarMenu}>
                  Carrito{' '}
                  <span
                    className="badge bg-light text-dark"
                    style={{ display: itemsCarrito > 0 ? 'inline-block' : 'none' }}
                  >
                    {itemsCarrito}
                  </span>
                </NavLink>
              </li>
              {sesion ? (
                <>
                  {(sesion.rol === 'Administrador' || sesion.rol === 'Vendedor') && (
                    <li className="nav-item">
                      <NavLink to="/admin" className={claseEnlace} onClick={cerrarMenu}>
                        Panel
                      </NavLink>
                    </li>
                  )}
                  <li className="nav-item">
                    <a className="nav-link" href="#" onClick={salir}>
                      Salir ({sesion.nombre})
                    </a>
                  </li>
                </>
              ) : (
                <li className="nav-item">
                  <NavLink to="/login" className={claseEnlace} onClick={cerrarMenu}>
                    Ingresar
                  </NavLink>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <main className="container" key={ubicacion.pathname}>
        <Outlet />
      </main>

      <footer className="text-white text-center py-3">
        <div className="container">
          <small>&copy; 2026 Chascone Café. Todos los derechos reservados.</small>
        </div>
      </footer>
    </>
  );
}
