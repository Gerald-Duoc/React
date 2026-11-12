import { Link } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import { formatearPrecio, rutaImagen } from '../datos/almacen.js';

const IDS_DESTACADOS = ['espresso', 'cappuccino', 'prensa-francesa'];

const BENEFICIOS = [
  {
    titulo: '☕ Café recién preparado',
    texto:
      'Bebidas clásicas hechas con grano de calidad y leche bien espumada, listas si vienes al local o para pedir online.',
  },
  {
    titulo: '🛒 Pedido online',
    texto:
      'Arma tu carrito, simula tu compra y prepárate: muy pronto podrás recibir tu café donde quieras.',
  },
  {
    titulo: '⚙️ Todo para tu casa',
    texto:
      'Prensa francesa, moka, molinillos y accesorios para que prepares tu café al estilo de la casa.',
  },
];

export function Inicio() {
  const { productos, agregarAlCarrito } = useTienda();
  const destacados = IDS_DESTACADOS.map((id) => productos.find((p) => p.id === id)).filter(Boolean);

  return (
    <>
      <section className="text-center py-5 mb-5 rounded-3">
        <h1 className="display-4 fw-bold">Chascone Café</h1>
        <p className="col-lg-8 mx-auto fs-5 text-muted">
          Cafetería al paso, recién iniciando pero con el café bien puesto. Preparamos bebidas
          clásicas con grano de calidad y vendemos todo lo necesario para que prepares el tuyo en
          casa. Todo desde tu pantalla.
        </p>
        <Link to="/productos" className="btn btn-primary btn-lg mt-2">
          Ver productos
        </Link>
      </section>

      <section className="text-center mb-4">
        <h2 className="mb-4">Productos destacados</h2>
        <div className="row g-4">
          {destacados.map((producto) => (
            <div className="col-md-4" key={producto.id}>
              <div className="card h-100">
                <div className="img-placeholder">
                  <img src={rutaImagen(producto.img)} alt={producto.nombre} className="img-fluid" />
                </div>
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{producto.nombre}</h5>
                  <p className="card-text text-muted">{producto.descripcion}</p>
                  <p className="fw-bold mb-3" style={{ fontSize: 22 }}>
                    {formatearPrecio(producto.precio)}
                  </p>
                  <div className="d-flex gap-2 mt-auto">
                    <Link
                      className="btn btn-outline-primary flex-fill"
                      to={'/productos/' + producto.id}
                    >
                      Ver detalle
                    </Link>
                    <button
                      className="btn btn-primary flex-fill"
                      onClick={() => agregarAlCarrito(producto.id)}
                    >
                      Añadir
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="row g-4 mb-5">
        {BENEFICIOS.map((beneficio) => (
          <div className="col-md-4" key={beneficio.titulo}>
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">{beneficio.titulo}</h5>
                <p className="card-text text-muted">{beneficio.texto}</p>
              </div>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
