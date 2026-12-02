import { Link } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import { formatearPrecio, rutaImagen } from '../datos/almacen.js';

export function Carrito() {
  const {
    carrito,
    productos,
    cambiarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
    finalizarPedido,
    procesandoPedido,
  } = useTienda();

  const filas = carrito
    .map((item) => {
      const producto = productos.find((p) => p.id === item.id);
      return producto ? { item, producto } : null;
    })
    .filter(Boolean);

  const total = filas.reduce(
    (suma, fila) => suma + Number(fila.producto.precio) * fila.item.cantidad,
    0,
  );

  const vacio = filas.length === 0;

  return (
    <>
      <h1 className="mb-4">Tu carrito</h1>

      {vacio ? (
        <div className="text-center py-5">
          <h4>Tu carrito está vacío</h4>
          <p className="text-muted">Agrega productos desde el catálogo para comenzar.</p>
          <Link to="/productos" className="btn btn-primary">
            Ir a productos
          </Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle tabla-carrito">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Precio</th>
                <th>Cantidad</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filas.map(({ item, producto }) => {
                const stock = Number(producto.stock) || 0;
                const enLimite = item.cantidad >= stock;
                const subtotal = Number(producto.precio) * item.cantidad;
                return (
                  <tr key={item.id}>
                    <td data-label="Producto">
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={rutaImagen(producto.img)}
                          alt={producto.nombre}
                          className="img-producto-mini"
                        />
                        <div>
                          <div>{producto.nombre}</div>
                          <small className="text-muted">Stock disponible: {stock}</small>
                        </div>
                      </div>
                    </td>
                    <td data-label="Precio">{formatearPrecio(producto.precio)}</td>
                    <td data-label="Cantidad">
                      <div className="d-flex align-items-center gap-2">
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => cambiarCantidad(item.id, -1)}
                        >
                          -
                        </button>
                        <span>{item.cantidad}</span>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          disabled={enLimite}
                          onClick={() => cambiarCantidad(item.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td data-label="Subtotal">
                      <strong>{formatearPrecio(subtotal)}</strong>
                    </td>
                    <td className="celda-accion">
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => eliminarDelCarrito(item.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2">
        <h4 className="mb-0">Total: {formatearPrecio(total)}</h4>
        <div className="d-flex gap-2 acciones-carrito">
          <button className="btn btn-outline-danger" onClick={vaciarCarrito} disabled={vacio}>
            Vaciar carrito
          </button>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => finalizarPedido()}
            disabled={vacio || procesandoPedido}
          >
            {procesandoPedido ? 'Procesando…' : 'Finalizar compra'}
          </button>
        </div>
      </div>
    </>
  );
}
