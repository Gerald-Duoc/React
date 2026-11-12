import { useMemo, useState } from 'react';
import { ARTICULOS, CATEGORIAS_BLOG, filtrarArticulos } from '../datos/blog.js';
import { rutaImagen } from '../datos/almacen.js';

export function Blog() {
  const [buscador, setBuscador] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const [articuloId, setArticuloId] = useState(null);

  const lista = useMemo(() => filtrarArticulos(buscador, categoria), [buscador, categoria]);
  const articulo = ARTICULOS.find((a) => a.id === articuloId);

  const verArticulo = (id) => {
    setArticuloId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const volver = () => {
    setArticuloId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (articulo) {
    return (
      <div id="articuloBlog">
        <button className="btn btn-outline-secondary mb-4" onClick={volver}>
          ← Volver al blog
        </button>
        <article className="card card-body border-0 shadow-sm">
          <span className="badge bg-secondary mb-2 align-self-start">{articulo.categoria}</span>
          <span className="text-muted small mb-1">{articulo.fecha}</span>
          <h1 className="mb-3">{articulo.titulo}</h1>
          <img
            src={rutaImagen(articulo.imagen)}
            alt={articulo.titulo}
            className="img-fluid rounded-3 mb-3"
            style={{ maxHeight: 350, objectFit: 'cover' }}
          />
          {articulo.contenido.map((parrafo, indice) => (
            <p key={indice}>{parrafo}</p>
          ))}
        </article>
      </div>
    );
  }

  return (
    <>
      <h1 className="mb-2">Blog de café</h1>
      <p className="text-muted mb-4">Noticias, consejos y curiosidades del mundo del café.</p>

      <div className="row g-3 align-items-end mb-2">
        <div className="col-md-8">
          <label htmlFor="buscadorBlog" className="form-label">
            Buscar artículo
          </label>
          <input
            type="search"
            className="form-control"
            id="buscadorBlog"
            placeholder="Ej: espresso, beneficios, método"
            value={buscador}
            onChange={(event) => setBuscador(event.target.value)}
          />
        </div>
        <div className="col-md-4">
          <label htmlFor="categoriaBlog" className="form-label">
            Categoría
          </label>
          <select
            className="form-select"
            id="categoriaBlog"
            value={categoria}
            onChange={(event) => setCategoria(event.target.value)}
          >
            <option value="todas">Todas las categorías</option>
            {CATEGORIAS_BLOG.map((nombre) => (
              <option value={nombre} key={nombre}>
                {nombre}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="text-muted small mb-4">
        Mostrando {lista.length} de {ARTICULOS.length} artículos
      </p>

      {lista.length === 0 ? (
        <div className="alert alert-secondary">
          No encontramos artículos con ese criterio. Prueba con otra palabra o cambia la categoría.
        </div>
      ) : (
        <div className="row g-4">
          {lista.map((a) => (
            <div className="col-md-6 col-lg-4" key={a.id}>
              <div className="card h-100">
                <div className="img-placeholder">
                  <img src={rutaImagen(a.imagen)} alt={a.titulo} className="img-fluid" />
                </div>
                <div className="card-body d-flex flex-column">
                  <span className="badge bg-secondary mb-2 align-self-start">{a.categoria}</span>
                  <span className="text-muted small mb-1">{a.fecha}</span>
                  <h5 className="card-title">{a.titulo}</h5>
                  <p className="card-text text-muted">{a.resumen}</p>
                  <button
                    className="btn btn-outline-primary mt-auto"
                    onClick={() => verArticulo(a.id)}
                  >
                    Leer más
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
