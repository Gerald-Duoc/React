import { rutaImagen } from '../datos/almacen.js';

export function SobreNosotros() {
  return (
    <>
      <h1 className="mb-4">Sobre nosotros</h1>
      <div className="row align-items-center g-4 mb-5">
        <div className="col-md-5">
          <div className="img-placeholder" style={{ minHeight: 280 }}>
            <img
              src={rutaImagen('imagenes/Gemini_Generated_Image_4dh6kw4dh6kw4dh6.jpg')}
              alt="Chascone Café"
              className="img-fluid"
            />
          </div>
        </div>
        <div className="col-md-7">
          <p>
            Chascone Café es una cafetería al paso, pequeña y recién iniciando. Nacimos con una
            idea simple: entregar café honesto, preparado con productos de calidad, sin vueltas ni
            pretensiones.
          </p>
          <p>
            Por ahora operamos 100% online: a través de esta tienda puedes conocer nuestro catálogo,
            armar tu pedido y reservarlo. Muy pronto sumaremos atención en local y despacho a
            domicilio.
          </p>
          <p className="text-muted">
            Nuestro compromiso es simple: buen café, buenos implementos para prepararlo en casa y
            una compra fácil desde tu pantalla.
          </p>
        </div>
      </div>

      <h2 className="mb-4 text-center">Quiénes lo hacen posible</h2>
      <div className="row g-4 text-center mb-4">
        <div className="col-md-4 offset-md-2">
          <div className="card h-100">
            <div className="card-body">
              <h5>Elias San Martin</h5>
              <p className="text-muted">
                Desarrollo web, lógica del sistema y administración de datos.
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5>Gerald Cortes</h5>
              <p className="text-muted">Diseño, contenido y experiencia de usuario de la tienda.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
