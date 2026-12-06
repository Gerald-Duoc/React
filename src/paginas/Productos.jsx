import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import { formatearPrecio, rutaImagen } from '../datos/almacen.js';
import {
  estaAgotado,
  filtrarProductos,
  obtenerCategorias,
  ordenarPorPrecio,
  stockBajo,
} from '../datos/productos.js';

export function Productos() {
  const { productos, agregarAlCarrito } = useTienda();
  const [buscador, setBuscador] = useState('');
  const [categoria, setCategoria] = useState(() => {
    const parametro = new URLSearchParams(window.location.search).get('categoria');
    return parametro || 'Todas';
  });
  const [orden, setOrden] = useState('');

  const categorias = useMemo(() => obtenerCategorias(productos), [productos]);
  const filtrados = useMemo(
    () => ordenarPorPrecio(filtrarProductos(productos, buscador, categoria), orden),
    [productos, buscador, categoria, orden],
  );

  return (
    <>
      <h1 className="mb-4">Nuestros productos</h1>
      <p className="text-muted mb-4">
        Nuestras bebidas, utensilios y accesorios para preparar el mejor café.
      </p>

      <div className="row g-3 align-items-end mb-3">
        <div className="col-12 col-lg-5">
          <label htmlFor="buscador" className="form-label">
            Buscar producto
          </label>
          <input
            type="search"
            id="buscador"
            className="form-control"
            placeholder="Ej: espresso, moka, taza..."
            value={buscador}
            onChange={(event) => setBuscador(event.target.value)}
          />
        </div>
        <div className="col-6 col-lg-3">
          <label htmlFor="filtroCategoria" className="form-label">
            Categoría
          </label>
          <select
            id="filtroCategoria"
            className="form-select"
            value={categoria}
            onChange={(event) => setCategoria(event.target.value)}
          >
            <option value="Todas">Todas</option>
            {categorias.map((nombre) => (
              <option value={nombre} key={nombre}>
                {nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="col-6 col-lg-4">
          <label htmlFor="ordenPrecio" className="form-label">
            Ordenar por precio
          </label>
          <select
            id="ordenPrecio"
            className="form-select"
            value={orden}
            onChange={(event) => setOrden(event.target.value)}
          >
            <option value="">Recomendado</option>
            <option value="asc">Menor a mayor</option>
            <option value="desc">Mayor a menor</option>
          </select>
        </div>
      </div>

      <p className="text-muted small">
        Mostrando {filtrados.length} de {productos.length} productos
      </p>

      <div className="row g-4">
        {filtrados.map((producto) => {
          const agotado = estaAgotado(producto);
          return (
            <div className="col-sm-6 col-lg-4" key={producto.id}>
              <div className="card h-100">
                <div className="img-placeholder">
                  <img src={rutaImagen(producto.img)} alt={producto.nombre} className="img-fluid" />
                </div>
                <div className="card-body d-flex flex-column">
                  {agotado ? (
                    <span className="badge bg-danger mb-2 align-self-start">Sin stock</span>
                  ) : stockBajo(producto) ? (
                    <span className="badge bg-warning text-dark mb-2 align-self-start">
                      Quedan {producto.stock}
                    </span>
                  ) : null}
                  <h5 className="card-title">{producto.nombre}</h5>
                  <p className="card-text text-muted">{producto.descripcion}</p>
                  <p className="fw-bold mb-1" style={{ fontSize: 25 }}>
                    {formatearPrecio(producto.precio)}
                  </p>
                  <p className="text-muted small mb-3">{producto.categoria}</p>
                  <div className="d-flex gap-2 mt-auto">
                    <Link
                      className="btn btn-outline-primary flex-fill"
                      to={'/productos/' + encodeURIComponent(producto.id)}
                    >
                      Ver detalle
                    </Link>
                    {agotado ? (
                      <button className="btn btn-secondary flex-fill" disabled>
                        Sin stock
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary flex-fill"
                        onClick={() => agregarAlCarrito(producto.id)}
                      >
                        Añadir al carrito
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtrados.length === 0 && (
        <p className="text-center text-muted py-5">
          No encontramos productos con esos filtros. Prueba con otra palabra o categoría.
        </p>
      )}
    </>
  );
}
