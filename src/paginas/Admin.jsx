import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import { formatearPrecio, rutaImagen } from '../datos/almacen.js';
import {
  codigoProductoExiste,
  codigoProductoValido,
  generarCodigoProducto,
} from '../datos/productos.js';
import {
  errorApellido,
  errorCorreoFormato,
  errorNombre,
  errorPassword,
  correoPermitido,
  formatearRun,
  limpiarRun,
  nombreCompleto,
  runValido,
} from '../datos/usuarios.js';
import {
  calcularReporte,
  codigoDeProducto,
  exportarMensajesCSV,
  exportarReporteCSV,
  pedidosDelPeriodo,
} from '../datos/tienda.js';

const PRODUCTO_VACIO = {
  nombre: '',
  codigo: '',
  categoria: 'Bebidas',
  img: '',
  descripcion: '',
  precio: '',
  stock: '',
  stockCritico: '',
};

const USUARIO_VACIO = {
  run: '',
  nombre: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  correo: '',
  password: '',
  rol: 'Cliente',
};

export function Admin() {
  const {
    productos,
    usuarios,
    pedidos,
    mensajes,
    alertas,
    sesion,
    mensajesNuevos,
    alertasPendientes,
    guardarProducto,
    eliminarProducto,
    guardarUsuario,
    eliminarUsuario,
    cambiarRol,
    avisarFaltaStock,
    marcarAlertaRevisada,
    marcarMensaje,
    borrarMensaje,
  } = useTienda();

  const esAdmin = !!sesion && sesion.rol === 'Administrador';
  const esVendedor = !!sesion && sesion.rol === 'Vendedor';
  const tieneAcceso = esAdmin || esVendedor;

  const [seccion, setSeccion] = useState('productos');

  /* ---------- Formulario de productos ---------- */
  const [productoAbierto, setProductoAbierto] = useState(false);
  const [productoEditandoId, setProductoEditandoId] = useState(null);
  const [formProducto, setFormProducto] = useState(PRODUCTO_VACIO);
  const [erroresProducto, setErroresProducto] = useState({});

  /* ---------- Formulario de usuarios ---------- */
  const [usuarioAbierto, setUsuarioAbierto] = useState(false);
  const [usuarioEditandoId, setUsuarioEditandoId] = useState(null);
  const [formUsuario, setFormUsuario] = useState(USUARIO_VACIO);
  const [erroresUsuario, setErroresUsuario] = useState({});

  /* ---------- Filtros de mensajes y reportes ---------- */
  const [filtroMensajes, setFiltroMensajes] = useState('todos');
  const [periodoReporte, setPeriodoReporte] = useState('todo');

  const reporte = useMemo(
    () => calcularReporte(pedidosDelPeriodo(periodoReporte, pedidos)),
    [pedidos, periodoReporte],
  );

  const mensajesFiltrados = useMemo(() => {
    const lista = mensajes.slice().reverse();
    return filtroMensajes === 'todos' ? lista : lista.filter((m) => m.estado === filtroMensajes);
  }, [mensajes, filtroMensajes]);

  const alertasOrdenadas = useMemo(() => alertas.slice().reverse(), [alertas]);

  if (!tieneAcceso) {
    return (
      <div className="text-center py-5">
        <h1 className="mb-3">Acceso restringido</h1>
        <p className="text-muted">Esta sección es solo para Administradores y Vendedores.</p>
        <Link to="/login" className="btn btn-primary">
          Iniciar sesión
        </Link>
      </div>
    );
  }

  /* ---------- Acciones de productos ---------- */

  const abrirFormularioProducto = (id) => {
    setProductoAbierto(true);
    setProductoEditandoId(id);
    setErroresProducto({});
    if (id) {
      const producto = productos.find((p) => p.id === id);
      if (producto) {
        setFormProducto({
          nombre: producto.nombre || '',
          codigo: producto.codigo || '',
          categoria: producto.categoria || 'Bebidas',
          img: producto.img || '',
          descripcion: producto.descripcion || '',
          precio: String(producto.precio ?? ''),
          stock: String(producto.stock ?? ''),
          stockCritico: String(producto.stockCritico ?? ''),
        });
      }
    } else {
      setFormProducto(PRODUCTO_VACIO);
    }
  };

  const cerrarFormularioProducto = () => {
    setProductoAbierto(false);
    setProductoEditandoId(null);
    setErroresProducto({});
  };

  const cambiarProducto = (campo, valor) => {
    setFormProducto((previos) => ({ ...previos, [campo]: valor }));
    if (erroresProducto[campo]) {
      setErroresProducto((previos) => ({ ...previos, [campo]: '' }));
    }
  };

  const mensajeCodigoProducto = (valor, exceptoId) => {
    const codigo = String(valor || '').trim().toUpperCase();
    if (codigo === '') return '';
    if (!codigoProductoValido(codigo)) return 'Usa el formato BEB-001 (3 letras, guion y 3 números).';
    if (codigoProductoExiste(codigo, productos, exceptoId)) return 'Ese código ya está en uso por otro producto.';
    return '';
  };

  const guardarProductoDesdeFormulario = async (event) => {
    event.preventDefault();

    const errores = {
      nombre: formProducto.nombre.trim() === '' ? 'El nombre es obligatorio.' : '',
      codigo: mensajeCodigoProducto(formProducto.codigo, productoEditandoId),
      precio:
        formProducto.precio === '' || Number(formProducto.precio) < 0
          ? 'Ingresa un precio válido.'
          : '',
      stock:
        formProducto.stock === '' || Number(formProducto.stock) < 0
          ? 'Ingresa un stock válido.'
          : '',
      stockCritico:
        formProducto.stockCritico !== '' && Number(formProducto.stockCritico) < 0
          ? 'Ingresa un stock crítico válido.'
          : '',
    };
    setErroresProducto(errores);
    if (Object.values(errores).some((mensaje) => mensaje !== '')) return;

    const codigoFinal =
      formProducto.codigo.trim().toUpperCase() ||
      generarCodigoProducto(formProducto.categoria, productos, productoEditandoId);

    try {
      if (productoEditandoId) {
        const original = productos.find((p) => p.id === productoEditandoId);
        if (original) {
          await guardarProducto({
            ...original,
            nombre: formProducto.nombre.trim(),
            codigo: codigoFinal,
            categoria: formProducto.categoria,
            img: formProducto.img.trim() || original.img,
            descripcion: formProducto.descripcion.trim(),
            precio: Number(formProducto.precio),
            stock: Number(formProducto.stock),
            stockCritico: formProducto.stockCritico === '' ? 3 : Number(formProducto.stockCritico),
          });
        }
      } else {
        await guardarProducto({
          codigo: codigoFinal,
          nombre: formProducto.nombre.trim(),
          categoria: formProducto.categoria,
          img: formProducto.img.trim() || 'fotos/Espresso.webp',
          descripcion: formProducto.descripcion.trim(),
          precio: Number(formProducto.precio),
          stock: Number(formProducto.stock),
          stockCritico: formProducto.stockCritico === '' ? 3 : Number(formProducto.stockCritico),
        });
      }

      cerrarFormularioProducto();
    } catch (error) {
      window.alert(error.message);
    }
  };

  const borrarProducto = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este producto?')) return;
    try {
      await eliminarProducto(id);
    } catch (error) {
      window.alert(error.message);
    }
  };

  /* ---------- Acciones de usuarios ---------- */

  const abrirFormularioUsuario = () => {
    setUsuarioAbierto(true);
    setUsuarioEditandoId(null);
    setFormUsuario(USUARIO_VACIO);
    setErroresUsuario({});
  };

  const abrirFormularioUsuarioEditar = (id) => {
    const usuario = usuarios.find((u) => u.id === id);
    if (!usuario) return;
    setUsuarioAbierto(true);
    setUsuarioEditandoId(id);
    setErroresUsuario({});
    setFormUsuario({
      run: usuario.run || '',
      nombre: usuario.nombre || '',
      apellidoPaterno: usuario.apellidoPaterno || '',
      apellidoMaterno: usuario.apellidoMaterno || '',
      correo: usuario.correo || '',
      password: usuario.password || '',
      rol: usuario.rol || 'Cliente',
    });
  };

  const cerrarFormularioUsuario = () => {
    setUsuarioAbierto(false);
    setUsuarioEditandoId(null);
    setErroresUsuario({});
  };

  const cambiarUsuario = (campo, valor) => {
    setFormUsuario((previos) => ({ ...previos, [campo]: valor }));
    if (erroresUsuario[campo]) {
      setErroresUsuario((previos) => ({ ...previos, [campo]: '' }));
    }
  };

  const runDuplicado = (valor, exceptoId) => {
    const normalizado = formatearRun(valor);
    return usuarios.some(
      (u) => u.id !== exceptoId && formatearRun(u.run || '') === normalizado,
    );
  };

  const correoDuplicado = (valor, exceptoId) => {
    const buscado = String(valor || '').trim().toLowerCase();
    return usuarios.some(
      (u) => u.id !== exceptoId && String(u.correo || '').toLowerCase() === buscado,
    );
  };

  const mensajeRunAdmin = (valor, exceptoId) => {
    const limpio = limpiarRun(valor);
    if (limpio === '') return 'El RUN es obligatorio.';
    if (limpio.length < 8) return 'El RUN debe tener 7 u 8 dígitos más el dígito verificador.';
    if (!runValido(limpio)) return 'El RUN no es válido. Revisa el dígito verificador.';
    if (runDuplicado(limpio, exceptoId)) return 'Ese RUN ya está registrado por otro usuario.';
    return '';
  };

  const mensajeCorreoAdmin = (valor, exceptoId) => {
    const formato = errorCorreoFormato(valor);
    if (formato !== '') return formato;
    if (!correoPermitido(valor)) {
      return 'Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com.';
    }
    if (correoDuplicado(valor, exceptoId)) return 'Ese correo ya está registrado por otro usuario.';
    return '';
  };

  const guardarUsuarioDesdeFormulario = async (event) => {
    event.preventDefault();

    const errorPasswordFormulario =
      usuarioEditandoId && formUsuario.password === ''
        ? ''
        : errorPassword(formUsuario.password);

    const errores = {
      run: mensajeRunAdmin(formUsuario.run, usuarioEditandoId),
      nombre: errorNombre(formUsuario.nombre),
      apellidoPaterno: errorApellido(formUsuario.apellidoPaterno, 'El apellido paterno'),
      apellidoMaterno: errorApellido(formUsuario.apellidoMaterno, 'El apellido materno'),
      correo: mensajeCorreoAdmin(formUsuario.correo, usuarioEditandoId),
      password: errorPasswordFormulario,
    };
    setErroresUsuario(errores);
    if (Object.values(errores).some((mensaje) => mensaje !== '')) return;

    const correoFinal = formUsuario.correo.trim().toLowerCase();

    try {
      if (usuarioEditandoId) {
        const original = usuarios.find((u) => u.id === usuarioEditandoId);
        if (original) {
          await guardarUsuario({
            ...original,
            run: formatearRun(formUsuario.run),
            nombre: formUsuario.nombre.trim(),
            apellidoPaterno: formUsuario.apellidoPaterno.trim(),
            apellidoMaterno: formUsuario.apellidoMaterno.trim(),
            correo: correoFinal,
            password: formUsuario.password,
            rol: formUsuario.rol,
          });
        }
      } else {
        await guardarUsuario({
          run: formatearRun(formUsuario.run),
          nombre: formUsuario.nombre.trim(),
          apellidoPaterno: formUsuario.apellidoPaterno.trim(),
          apellidoMaterno: formUsuario.apellidoMaterno.trim(),
          fechaNacimiento: '',
          correo: correoFinal,
          password: formUsuario.password,
          region: '',
          comuna: '',
          direccion: '',
          rol: formUsuario.rol,
          fechaRegistro: new Date().toLocaleString('es-CL'),
        });
      }

      cerrarFormularioUsuario();
    } catch (error) {
      window.alert(error.message);
    }
  };

  const borrarUsuario = async (id) => {
    if (sesion && String(sesion.id) === String(id)) {
      window.alert('No puedes eliminar el usuario con el que iniciaste sesión.');
      return;
    }
    if (!window.confirm('¿Seguro que deseas eliminar este usuario?')) return;
    try {
      await eliminarUsuario(id);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const cambiarRolUsuario = async (id, rol) => {
    try {
      await cambiarRol(id, rol);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const revisarAlerta = async (id) => {
    try {
      await marcarAlertaRevisada(id);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const cambiarEstadoMensaje = async (id, estado) => {
    try {
      await marcarMensaje(id, estado);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const eliminarMensaje = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este mensaje?')) return;
    try {
      await borrarMensaje(id);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const enviarAvisoStock = async (id) => {
    await avisarFaltaStock(id);
  };

  /* ---------- Render ---------- */

  const claseTab = (nombre) => 'nav-link' + (seccion === nombre ? ' active' : '');

  return (
    <div className="admin-panel">
      <h1 className="mb-4">Panel administrativo</h1>

      <ul className="nav nav-tabs mb-4 tab-admin" id="tabsAdmin">
        <li className="nav-item">
          <button className={claseTab('productos')} onClick={() => setSeccion('productos')}>
            Productos
          </button>
        </li>
        {esAdmin && (
          <li className="nav-item">
            <button className={claseTab('usuarios')} onClick={() => setSeccion('usuarios')}>
              Usuarios
            </button>
          </li>
        )}
        <li className="nav-item">
          <button className={claseTab('pedidos')} onClick={() => setSeccion('pedidos')}>
            Pedidos
          </button>
        </li>
        <li className="nav-item">
          <button className={claseTab('mensajes')} onClick={() => setSeccion('mensajes')}>
            Mensajes{' '}
            <span
              className="badge bg-danger"
              style={{ display: mensajesNuevos > 0 ? 'inline-block' : 'none' }}
            >
              {mensajesNuevos}
            </span>
          </button>
        </li>
        {esAdmin && (
          <li className="nav-item">
            <button className={claseTab('reportes')} onClick={() => setSeccion('reportes')}>
              Reportes
            </button>
          </li>
        )}
        {esAdmin && (
          <li className="nav-item">
            <button className={claseTab('alertas')} onClick={() => setSeccion('alertas')}>
              Alertas de stock{' '}
              <span
                className="badge bg-danger"
                style={{ display: alertasPendientes > 0 ? 'inline-block' : 'none' }}
              >
                {alertasPendientes}
              </span>
            </button>
          </li>
        )}
      </ul>

      {/* ---------- Productos ---------- */}
      {seccion === 'productos' && (
        <section id="seccionProductos">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Gestión de productos</h4>
            <button className="btn btn-success" onClick={() => abrirFormularioProducto(null)}>
              + Nuevo producto
            </button>
          </div>
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle admin-tabla">
              <thead>
                <tr>
                  <th>Imagen</th>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Stock crítico</th>
                  <th>Alerta</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody id="tablaProductos">
                {productos.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center text-muted">
                      No hay productos registrados.
                    </td>
                  </tr>
                ) : (
                  productos.map((producto) => {
                    const esCritico = Number(producto.stock) <= Number(producto.stockCritico);
                    return (
                      <tr key={producto.id} className={esCritico ? 'table-danger' : ''}>
                        <td>
                          <img
                            src={rutaImagen(producto.img)}
                            alt={producto.nombre}
                            className="img-producto-admin"
                          />
                        </td>
                        <td>
                          <code>{producto.codigo || '—'}</code>
                        </td>
                        <td>{producto.nombre}</td>
                        <td>{producto.categoria}</td>
                        <td>{formatearPrecio(producto.precio)}</td>
                        <td>{producto.stock}</td>
                        <td>{producto.stockCritico}</td>
                        <td>
                          {esCritico ? (
                            <span className="badge bg-danger">Stock crítico</span>
                          ) : (
                            <span className="badge bg-success">OK</span>
                          )}
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => abrirFormularioProducto(producto.id)}
                          >
                            Editar
                          </button>
                          {esAdmin && (
                            <button
                              className="btn btn-sm btn-outline-danger me-1"
                              onClick={() => borrarProducto(producto.id)}
                            >
                              Eliminar
                            </button>
                          )}
                          <button
                            className="btn btn-sm btn-outline-warning"
                            onClick={() => enviarAvisoStock(producto.id)}
                          >
                            Avisar falta de stock
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {productoAbierto && (
            <div id="formularioProducto" className="card card-admin card-body mb-4">
              <h5 id="tituloFormularioProducto">
                {productoEditandoId ? 'Editar producto' : 'Nuevo producto'}
              </h5>
              <form id="formProducto" noValidate onSubmit={guardarProductoDesdeFormulario}>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Nombre</label>
                    <input
                      type="text"
                      className={'form-control' + (erroresProducto.nombre ? ' is-invalid' : '')}
                      value={formProducto.nombre}
                      onChange={(event) => cambiarProducto('nombre', event.target.value)}
                    />
                    {erroresProducto.nombre && (
                      <div className="invalid-feedback">{erroresProducto.nombre}</div>
                    )}
                  </div>
                  <div className="col-md-2">
                    <label className="form-label">Código</label>
                    <input
                      type="text"
                      className={'form-control' + (erroresProducto.codigo ? ' is-invalid' : '')}
                      placeholder="BEB-001"
                      maxLength="7"
                      value={formProducto.codigo}
                      onChange={(event) => cambiarProducto('codigo', event.target.value)}
                    />
                    {erroresProducto.codigo && (
                      <div className="invalid-feedback">{erroresProducto.codigo}</div>
                    )}
                    <div className="form-text">Vacío = se genera solo.</div>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Categoría</label>
                    <select
                      className="form-select"
                      value={formProducto.categoria}
                      onChange={(event) => cambiarProducto('categoria', event.target.value)}
                    >
                      <option>Bebidas</option>
                      <option>Utensilios</option>
                      <option>Accesorios</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">URL imagen</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="fotos/Espresso.webp"
                      value={formProducto.img}
                      onChange={(event) => cambiarProducto('img', event.target.value)}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Descripción</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={formProducto.descripcion}
                      onChange={(event) => cambiarProducto('descripcion', event.target.value)}
                    ></textarea>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Precio ($)</label>
                    <input
                      type="number"
                      className={'form-control' + (erroresProducto.precio ? ' is-invalid' : '')}
                      min="0"
                      value={formProducto.precio}
                      onChange={(event) => cambiarProducto('precio', event.target.value)}
                    />
                    {erroresProducto.precio && (
                      <div className="invalid-feedback">{erroresProducto.precio}</div>
                    )}
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Stock</label>
                    <input
                      type="number"
                      className={'form-control' + (erroresProducto.stock ? ' is-invalid' : '')}
                      min="0"
                      value={formProducto.stock}
                      onChange={(event) => cambiarProducto('stock', event.target.value)}
                    />
                    {erroresProducto.stock && (
                      <div className="invalid-feedback">{erroresProducto.stock}</div>
                    )}
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Stock crítico</label>
                    <input
                      type="number"
                      className={
                        'form-control' + (erroresProducto.stockCritico ? ' is-invalid' : '')
                      }
                      min="0"
                      value={formProducto.stockCritico}
                      onChange={(event) => cambiarProducto('stockCritico', event.target.value)}
                    />
                    {erroresProducto.stockCritico && (
                      <div className="invalid-feedback">{erroresProducto.stockCritico}</div>
                    )}
                  </div>
                </div>
                <div className="mt-3 d-flex gap-2">
                  <button type="submit" className="btn btn-primary">
                    Guardar
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={cerrarFormularioProducto}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      )}

      {/* ---------- Usuarios ---------- */}
      {seccion === 'usuarios' && esAdmin && (
        <section id="seccionUsuarios">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Gestión de usuarios</h4>
            <button className="btn btn-success" onClick={abrirFormularioUsuario}>
              + Nuevo usuario
            </button>
          </div>
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle admin-tabla">
              <thead>
                <tr>
                  <th>RUN</th>
                  <th>Nombre completo</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody id="tablaUsuarios">
                {usuarios.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted">
                      No hay usuarios registrados.
                    </td>
                  </tr>
                ) : (
                  usuarios.map((usuario) => (
                    <tr key={usuario.id}>
                      <td>
                        <code>{usuario.run || '—'}</code>
                      </td>
                      <td>{nombreCompleto(usuario) || '—'}</td>
                      <td>{usuario.correo}</td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={usuario.rol}
                          onChange={(event) => cambiarRolUsuario(usuario.id, event.target.value)}
                        >
                          <option>Cliente</option>
                          <option>Vendedor</option>
                          <option>Administrador</option>
                        </select>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-1"
                          onClick={() => abrirFormularioUsuarioEditar(usuario.id)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => borrarUsuario(usuario.id)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {usuarioAbierto && (
            <div id="formularioUsuario" className="card card-admin card-body mb-4">
              <h5 id="tituloFormularioUsuario">
                {usuarioEditandoId ? 'Editar usuario' : 'Nuevo usuario'}
              </h5>
              <form id="formUsuario" noValidate onSubmit={guardarUsuarioDesdeFormulario}>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">RUN</label>
                    <input
                      type="text"
                      className={'form-control' + (erroresUsuario.run ? ' is-invalid' : '')}
                      placeholder="12.345.678-9"
                      maxLength="12"
                      value={formUsuario.run}
                      onChange={(event) => cambiarUsuario('run', event.target.value)}
                    />
                    {erroresUsuario.run && (
                      <div className="invalid-feedback">{erroresUsuario.run}</div>
                    )}
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Nombre</label>
                    <input
                      type="text"
                      className={'form-control' + (erroresUsuario.nombre ? ' is-invalid' : '')}
                      value={formUsuario.nombre}
                      onChange={(event) => cambiarUsuario('nombre', event.target.value)}
                    />
                    {erroresUsuario.nombre && (
                      <div className="invalid-feedback">{erroresUsuario.nombre}</div>
                    )}
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Correo</label>
                    <input
                      type="email"
                      className={'form-control' + (erroresUsuario.correo ? ' is-invalid' : '')}
                      value={formUsuario.correo}
                      onChange={(event) => cambiarUsuario('correo', event.target.value)}
                    />
                    {erroresUsuario.correo && (
                      <div className="invalid-feedback">{erroresUsuario.correo}</div>
                    )}
                  </div>
                </div>
                <div className="row g-3 mt-1">
                  <div className="col-md-4">
                    <label className="form-label">Apellido paterno</label>
                    <input
                      type="text"
                      className={
                        'form-control' + (erroresUsuario.apellidoPaterno ? ' is-invalid' : '')
                      }
                      value={formUsuario.apellidoPaterno}
                      onChange={(event) => cambiarUsuario('apellidoPaterno', event.target.value)}
                    />
                    {erroresUsuario.apellidoPaterno && (
                      <div className="invalid-feedback">{erroresUsuario.apellidoPaterno}</div>
                    )}
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Apellido materno</label>
                    <input
                      type="text"
                      className={
                        'form-control' + (erroresUsuario.apellidoMaterno ? ' is-invalid' : '')
                      }
                      value={formUsuario.apellidoMaterno}
                      onChange={(event) => cambiarUsuario('apellidoMaterno', event.target.value)}
                    />
                    {erroresUsuario.apellidoMaterno && (
                      <div className="invalid-feedback">{erroresUsuario.apellidoMaterno}</div>
                    )}
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Contraseña</label>
                    <input
                      type="text"
                      className={'form-control' + (erroresUsuario.password ? ' is-invalid' : '')}
                      value={formUsuario.password}
                      onChange={(event) => cambiarUsuario('password', event.target.value)}
                    />
                    {erroresUsuario.password && (
                      <div className="invalid-feedback">{erroresUsuario.password}</div>
                    )}
                  </div>
                </div>
                <div className="row g-3 mt-1">
                  <div className="col-md-4">
                    <label className="form-label">Rol</label>
                    <select
                      className="form-select"
                      value={formUsuario.rol}
                      onChange={(event) => cambiarUsuario('rol', event.target.value)}
                    >
                      <option>Cliente</option>
                      <option>Vendedor</option>
                      <option>Administrador</option>
                    </select>
                  </div>
                </div>
                <div className="mt-3 d-flex gap-2">
                  <button type="submit" className="btn btn-primary">
                    Guardar
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={cerrarFormularioUsuario}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      )}

      {/* ---------- Pedidos ---------- */}
      {seccion === 'pedidos' && (
        <section id="seccionPedidos">
          <h4 className="mb-3">Gestión de pedidos</h4>
          <div id="listaPedidos">
            {pedidos.length === 0 ? (
              <p className="text-muted">No hay pedidos registrados todavía.</p>
            ) : (
              <>
                <p className="text-muted">
                  Pedidos registrados: <strong>{pedidos.length}</strong> — Venta acumulada:{' '}
                  <strong>
                    {formatearPrecio(
                      pedidos.reduce((suma, pedido) => suma + (Number(pedido.total) || 0), 0),
                    )}
                  </strong>
                </p>
                {pedidos
                  .slice()
                  .reverse()
                  .map((pedido) => (
                    <div className="card card-admin card-body mb-3" key={pedido.id}>
                      <div className="d-flex justify-content-between">
                        <div>
                          <strong>{pedido.id}</strong> — {pedido.cliente}
                        </div>
                        <div className="text-muted">{pedido.fecha}</div>
                      </div>
                      <div className="table-responsive">
                        <table className="table table-sm mt-2 mb-2 admin-tabla">
                          <thead>
                            <tr>
                              <th>Producto</th>
                              <th>Precio</th>
                              <th>Cantidad</th>
                              <th>Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(pedido.items || []).map((item, indice) => (
                              <tr key={indice}>
                                <td>{item.nombre}</td>
                                <td>{formatearPrecio(item.precio)}</td>
                                <td>{item.cantidad}</td>
                                <td>{formatearPrecio(item.precio * item.cantidad)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="text-end">
                        <strong>Total: {formatearPrecio(pedido.total)}</strong>
                      </div>
                    </div>
                  ))}
              </>
            )}
          </div>
        </section>
      )}

      {/* ---------- Mensajes ---------- */}
      {seccion === 'mensajes' && (
        <section id="seccionMensajes">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
            <h4 className="mb-0">Mensajes de contacto</h4>
            <div className="d-flex align-items-end gap-2">
              <div>
                <label htmlFor="filtroMensajes" className="form-label mb-1">
                  Estado
                </label>
                <select
                  id="filtroMensajes"
                  className="form-select form-select-sm"
                  value={filtroMensajes}
                  onChange={(event) => setFiltroMensajes(event.target.value)}
                >
                  <option value="todos">Todos</option>
                  <option value="Nuevo">Nuevos</option>
                  <option value="Leído">Leídos</option>
                </select>
              </div>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => exportarMensajesCSV(mensajes)}
              >
                Exportar CSV
              </button>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle admin-tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Mensaje</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody id="tablaMensajes">
                {mensajesFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted">
                      No hay mensajes con ese filtro.
                    </td>
                  </tr>
                ) : (
                  mensajesFiltrados.map((mensaje) => {
                    const esNuevo = mensaje.estado === 'Nuevo';
                    return (
                      <tr key={mensaje.id}>
                        <td className="text-nowrap">{mensaje.fecha}</td>
                        <td>{mensaje.nombre}</td>
                        <td>
                          <a href={'mailto:' + mensaje.correo}>{mensaje.correo}</a>
                        </td>
                        <td>
                          <div style={{ maxWidth: 340, whiteSpace: 'pre-wrap' }}>
                            {mensaje.mensaje}
                          </div>
                        </td>
                        <td>
                          {esNuevo ? (
                            <span className="badge bg-warning text-dark">Nuevo</span>
                          ) : (
                            <span className="badge bg-success">Leído</span>
                          )}
                        </td>
                        <td className="text-nowrap">
                          {esNuevo ? (
                            <button
                              className="btn btn-sm btn-outline-success me-1"
                              onClick={() => cambiarEstadoMensaje(mensaje.id, 'Leído')}
                            >
                              Marcar leído
                            </button>
                          ) : (
                            <button
                              className="btn btn-sm btn-outline-warning me-1"
                              onClick={() => cambiarEstadoMensaje(mensaje.id, 'Nuevo')}
                            >
                              Marcar nuevo
                            </button>
                          )}
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => eliminarMensaje(mensaje.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <p className="text-muted small mb-0" id="notaMensajes">
            Total de mensajes: {mensajes.length} — Sin leer: {mensajesNuevos}.
          </p>
        </section>
      )}

      {/* ---------- Reportes ---------- */}
      {seccion === 'reportes' && esAdmin && (
        <section id="seccionReportes">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
            <h4 className="mb-0">Reporte de ventas</h4>
            <div className="d-flex align-items-end gap-2">
              <div>
                <label htmlFor="reportePeriodo" className="form-label mb-1">
                  Período
                </label>
                <select
                  id="reportePeriodo"
                  className="form-select form-select-sm"
                  value={periodoReporte}
                  onChange={(event) => setPeriodoReporte(event.target.value)}
                >
                  <option value="todo">Todo el historial</option>
                  <option value="hoy">Hoy</option>
                  <option value="7">Últimos 7 días</option>
                  <option value="30">Últimos 30 días</option>
                </select>
              </div>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => exportarReporteCSV(periodoReporte, pedidos, productos)}
              >
                Exportar CSV
              </button>
            </div>
          </div>

          <div className="row g-3 mb-4" id="tarjetasReporte">
            {[
              { titulo: 'Pedidos', valor: reporte.pedidos, detalle: 'en el período' },
              { titulo: 'Venta total', valor: formatearPrecio(reporte.total), detalle: 'ingresos' },
              { titulo: 'Unidades vendidas', valor: reporte.unidades, detalle: 'productos' },
              {
                titulo: 'Ticket promedio',
                valor: formatearPrecio(Math.round(reporte.ticket)),
                detalle: 'por pedido',
              },
            ].map((tarjeta) => (
              <div className="col-6 col-lg-3" key={tarjeta.titulo}>
                <div className="card card-admin card-body h-100">
                  <div className="text-muted small">{tarjeta.titulo}</div>
                  <div className="fs-4 fw-bold">{tarjeta.valor}</div>
                  <div className="text-muted small">{tarjeta.detalle}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle admin-tabla">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Unidades vendidas</th>
                  <th>Ingreso</th>
                  <th>Participación</th>
                </tr>
              </thead>
              <tbody id="tablaReportes">
                {reporte.filas.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted">
                      No hay ventas en el período seleccionado.
                    </td>
                  </tr>
                ) : (
                  reporte.filas.map((fila) => {
                    const participacion =
                      reporte.total > 0 ? (fila.ingreso / reporte.total) * 100 : 0;
                    return (
                      <tr key={fila.id || fila.nombre}>
                        <td>
                          <code>{codigoDeProducto(fila.id, productos)}</code>
                        </td>
                        <td>{fila.nombre}</td>
                        <td>{fila.unidades}</td>
                        <td>{formatearPrecio(fila.ingreso)}</td>
                        <td>{participacion.toFixed(1)}%</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <p className="text-muted small mb-0" id="notaReporte">
            {periodoReporte === 'todo'
              ? 'El reporte incluye todos los pedidos registrados en la base de datos.'
              : 'Solo se consideran los pedidos cuya fecha se puede ubicar dentro del período seleccionado.'}
          </p>
        </section>
      )}

      {/* ---------- Alertas ---------- */}
      {seccion === 'alertas' && esAdmin && (
        <section id="seccionAlertas">
          <h4 className="mb-3">Alertas de stock</h4>
          <div id="listaAlertas">
            {alertasOrdenadas.length === 0 ? (
              <p className="text-muted">No hay alertas de stock registradas.</p>
            ) : (
              alertasOrdenadas.map((alerta) => (
                <div className="card card-admin card-body mb-3" key={alerta.id}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{alerta.producto}</strong> —{' '}
                      {alerta.estado === 'pendiente' ? (
                        <span className="badge bg-danger">Pendiente</span>
                      ) : (
                        <span className="badge bg-secondary">Revisada</span>
                      )}
                      <br />
                      <span className="text-muted">
                        Stock actual: {alerta.stock} | Stock crítico: {alerta.stockCritico}
                      </span>
                    </div>
                    <div className="text-end">
                      <div className="text-muted small">{alerta.fecha}</div>
                      <div className="text-muted small">Reportada por: {alerta.vendedor}</div>
                      <div className="mt-1">
                        {alerta.estado === 'pendiente' && (
                          <button
                            className="btn btn-sm btn-outline-success"
                            onClick={() => revisarAlerta(alerta.id)}
                          >
                            Marcar como revisada
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
