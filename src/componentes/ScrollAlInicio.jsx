import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/* Títulos equivalentes a los del sitio original (una página HTML por vista). */
const TITULOS = {
  '/': 'Inicio | Chascone Café',
  '/productos': 'Productos | Chascone Café',
  '/categorias': 'Categorías | Chascone Café',
  '/carrito': 'Carrito | Chascone Café',
  '/login': 'Iniciar sesión | Chascone Café',
  '/registro': 'Registro | Chascone Café',
  '/admin': 'Panel administrativo | Chascone Café',
  '/blog': 'Blog | Chascone Café',
  '/contacto': 'Contacto | Chascone Café',
  '/sobre-nosotros': 'Sobre nosotros | Chascone Café',
};

function tituloDeRuta(pathname) {
  if (TITULOS[pathname]) return TITULOS[pathname];
  if (pathname.startsWith('/productos/')) return 'Detalle | Chascone Café';
  return 'Página no encontrada | Chascone Café';
}

/** Lleva la vista al inicio y actualiza el título cada vez que cambia la ruta. */
export function ScrollAlInicio() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.title = tituloDeRuta(pathname);
  }, [pathname]);

  return null;
}
