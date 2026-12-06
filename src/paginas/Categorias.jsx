import { Link } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import { formatearPrecio, rutaImagen } from '../datos/almacen.js';
import { obtenerCategorias } from '../datos/productos.js';

/**
 * Vista de categorias: agrupa el catalogo y enlaza al listado filtrado.
 * Mantiene la navegacion del caso (Inicio, Productos, Categorias, Blog...).
 */
export function Categorias() {
  const { productos } = useTienda();
  const categorias = obtenerCategorias(productos);

  return (
    <>
      <h1 className="mb-3">Categorías</h1>
      <p className="text-muted mb-4">
        Explora el catálogo por tipo de producto: bebidas, utensilios y accesorios para tu café.
      </p>

      <div className="row g-4">
        {categorias.map((categoria) => {
          const items = productos.filter((producto) => producto.categoria === categoria);
          const idTitulo = 'categoria-' + categoria.toLowerCase().replace(/\s+/g, '-');
          return (
            <div className="col-md-6 col-lg-4" key={categoria}>
              <section className="card h-100" aria-labelledby={idTitulo}>
                {items[0] && (
                  <div className="img-placeholder">
                    <img
                      src={rutaImagen(items[0].img)}
                      alt={items[0].nombre}
                      className="img-fluid"
                    />
                  </div>
                )}
                <div className="card-body d-flex flex-column">
                  <h2 className="h5 card-title" id={idTitulo}>
                    {categoria}
                  </h2>
                  <p className="text-muted mb-2">
                    {items.length} producto{items.length === 1 ? '' : 's'} disponible
                    {items.length === 1 ? '' : 's'}
                  </p>
                  <ul className="list-unstyled small text-muted mb-3">
                    {items.slice(0, 3).map((producto) => (
                      <li key={producto.id}>
                        {producto.nombre} · {formatearPrecio(producto.precio)}
                      </li>
                    ))}
                  </ul>
                  <Link
                    className="btn btn-outline-primary mt-auto"
                    to={'/productos?categoria=' + encodeURIComponent(categoria)}
                  >
                    Ver {categoria.toLowerCase()}
                  </Link>
                </div>
              </section>
            </div>
          );
        })}
      </div>
    </>
  );
}
