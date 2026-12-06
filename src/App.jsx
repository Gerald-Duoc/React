import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './componentes/Layout.jsx';
import { ScrollAlInicio } from './componentes/ScrollAlInicio.jsx';
import { TiendaProveedor } from './contexto/TiendaContexto.jsx';
import { Inicio } from './paginas/Inicio.jsx';
import { Productos } from './paginas/Productos.jsx';
import { Categorias } from './paginas/Categorias.jsx';
import { Detalle } from './paginas/Detalle.jsx';
import { Carrito } from './paginas/Carrito.jsx';
import { Login } from './paginas/Login.jsx';
import { Registro } from './paginas/Registro.jsx';
import { Admin } from './paginas/Admin.jsx';
import { Blog } from './paginas/Blog.jsx';
import { Contacto } from './paginas/Contacto.jsx';
import { SobreNosotros } from './paginas/SobreNosotros.jsx';

function NoEncontrada() {
  return (
    <div className="text-center py-5">
      <h1>Página no encontrada</h1>
      <p className="text-muted">La dirección que buscas no existe.</p>
      <a href="/" className="btn btn-primary">
        Volver al inicio
      </a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <TiendaProveedor>
        <ScrollAlInicio />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Inicio />} />
            <Route path="productos" element={<Productos />} />
            <Route path="categorias" element={<Categorias />} />
            <Route path="productos/:id" element={<Detalle />} />
            <Route path="carrito" element={<Carrito />} />
            <Route path="login" element={<Login />} />
            <Route path="registro" element={<Registro />} />
            <Route path="admin" element={<Admin />} />
            <Route path="blog" element={<Blog />} />
            <Route path="contacto" element={<Contacto />} />
            <Route path="sobre-nosotros" element={<SobreNosotros />} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Routes>
      </TiendaProveedor>
    </BrowserRouter>
  );
}
