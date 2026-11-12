import { Link, useParams } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import { formatearPrecio, rutaImagen } from '../datos/almacen.js';

export function Detalle() {
  const { id } = useParams();
  const { productos, agregarAlCarrito } = useTienda();
  const producto = productos.find((p) => p.id === id);

  if (!producto) {
    return (
      <div className="text-center py-5">
        <h1>Producto no encontrado</h1>
        <p className="text-muted">El producto que buscas no existe.</p>
        <Link to="/productos" className="btn btn-primary">
          Volver a productos
        </Link>
      </div>
    );
  }

  const enStock = Number(producto.stock) > 0;

  return (
    <>
      <Link to="/productos" className="btn btn-outline-secondary mb-4">
        ← Volver a productos
      </Link>
      <div className="card card-body border-0 shadow-sm">
        <div className="row g-4 align-items-center">
          <div className="col-md-5">
            <img
              src={rutaImagen(producto.img)}
              alt={producto.nombre}
              className="img-fluid rounded-3"
              style={{ maxHeight: 400, objectFit: 'cover', width: '100%' }}
            />
          </div>
          <div className="col-md-7">
            <span className="badge bg-secondary mb-2">{producto.categoria}</span>
            <p className="text-muted small mb-1">Código: {producto.codigo || '—'}</p>
            <h1 className="mb-2">{producto.nombre}</h1>
            <h3 className="text-success mb-3">{formatearPrecio(producto.precio)}</h3>
            <p className="mb-3">{producto.descripcion}</p>
            <p className="mb-3">
              {enStock ? (
                <span className="badge bg-success">Disponible - Stock: {producto.stock}</span>
              ) : (
                <span className="badge bg-danger">Agotado</span>
              )}
            </p>
            <button
              className="btn btn-primary btn-lg"
              disabled={!enStock}
              onClick={() => agregarAlCarrito(producto.id)}
            >
              Añadir al carrito
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
