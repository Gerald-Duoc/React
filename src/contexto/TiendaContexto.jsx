import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  api,
  borrarToken,
  guardarToken,
  hayToken,
  normalizarPedido,
  normalizarProducto,
} from '../api/cliente.js';
import { CLAVES, formatearPrecio, guardarJSON } from '../datos/almacen.js';
import {
  guardarCarrito,
  contarItems,
  obtenerCarrito,
} from '../datos/tienda.js';
import { nombreCompleto } from '../datos/usuarios.js';

const TiendaContexto = createContext(null);

function crearSesion(usuario) {
  return {
    id: usuario.id,
    run: usuario.run || '',
    nombre: nombreCompleto(usuario) || usuario.nombre || '',
    correo: usuario.correo,
    rol: usuario.rol || 'Cliente',
    roles: usuario.roles || [],
  };
}

function puedeAdministrar(sesion) {
  return !!sesion && (sesion.rol === 'Administrador' || sesion.rol === 'Vendedor');
}

function esAdministrador(sesion) {
  return !!sesion && sesion.rol === 'Administrador';
}

export function TiendaProveedor({ children }) {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [mensajes, setMensajes] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [procesandoPedido, setProcesandoPedido] = useState(false);

  /**
   * Renueva el JWT de forma silenciosa. Si el token ya venció, la petición
   * protegida que sigue devolverá 401 y el flujo normal cierra la sesión.
   */
  const renovarTokenSilencioso = useCallback(async () => {
    try {
      const datos = await api.auth.refresh();
      if (datos && datos.token) guardarToken(datos.token);
      return datos;
    } catch (error) {
      return null;
    }
  }, []);

  /* ---------- Carga de datos desde la API ---------- */

  const recargarProductos = useCallback(async () => {
    const lista = await api.productos.listar();
    const normalizada = lista.map(normalizarProducto);
    setProductos(normalizada);
    return normalizada;
  }, []);

  const recargarMensajes = useCallback(async () => {
    const lista = await api.mensajes.listar();
    setMensajes(lista);
    return lista;
  }, []);

  const recargarAlertas = useCallback(async () => {
    const lista = await api.alertas.listar();
    setAlertas(lista);
    return lista;
  }, []);

  /** Carga pedidos, mensajes, alertas y (si es administrador) usuarios. */
  const cargarDatosOperacion = useCallback(async (rol) => {
    if (rol === 'Administrador' || rol === 'Vendedor') {
      const [pedidosApi, mensajesApi, alertasApi] = await Promise.all([
        api.pedidos.listar(),
        api.mensajes.listar(),
        api.alertas.listar(),
      ]);
      setPedidos(pedidosApi.map(normalizarPedido));
      setMensajes(mensajesApi);
      setAlertas(alertasApi);

      if (rol === 'Administrador') {
        const usuariosApi = await api.usuarios.listar();
        setUsuarios(usuariosApi);
      } else {
        setUsuarios([]);
      }
      return;
    }

    // Un cliente solo puede ver sus propios pedidos.
    const mios = await api.pedidos.mios();
    setPedidos(mios.map(normalizarPedido));
    setUsuarios([]);
    setMensajes([]);
    setAlertas([]);
  }, []);

  const refrescarSesion = useCallback(async () => {
    if (!hayToken()) return null;
    const usuario = await api.auth.me();
    await renovarTokenSilencioso();
    const nueva = crearSesion(usuario);
    setSesion(nueva);
    guardarJSON(CLAVES.sesion, nueva);
    return nueva;
  }, [renovarTokenSilencioso]);

  // Al montar: catalogo publico, carrito local y restauracion de la sesion JWT.
  useEffect(() => {
    let activo = true;

    async function iniciar() {
      setCarrito(obtenerCarrito());

      try {
        const lista = await api.productos.listar();
        if (activo) setProductos(lista.map(normalizarProducto));
      } catch (error) {
        if (activo) setErrorCarga(error.message);
      }

      if (!hayToken()) {
        if (activo) setCargando(false);
        return;
      }

      try {
        const usuario = await api.auth.me();
        if (!activo) return;
        await renovarTokenSilencioso();
        const nueva = crearSesion(usuario);
        setSesion(nueva);
        guardarJSON(CLAVES.sesion, nueva);
        try {
          await cargarDatosOperacion(nueva.rol);
        } catch (error) {
          if (activo) setErrorCarga(error.message);
        }
      } catch (error) {
        // Token vencido o alterado: se descarta y se sigue como invitado.
        if (activo) {
          borrarToken();
          localStorage.removeItem(CLAVES.sesion);
          setSesion(null);
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    iniciar();
    return () => {
      activo = false;
    };
  }, [cargarDatosOperacion, renovarTokenSilencioso]);

  /* ---------- Carrito ---------- */

  const agregarAlCarrito = useCallback(
    (id) => {
      const producto = productos.find((p) => p.id === String(id));
      if (!producto) return;

      const disponible = Number(producto.stock) || 0;
      if (disponible <= 0) {
        window.alert(producto.nombre + ' no tiene stock disponible.');
        return;
      }

      const actual = obtenerCarrito();
      const item = actual.find((i) => i.id === String(id));
      const cantidadActual = item ? item.cantidad : 0;

      if (cantidadActual + 1 > disponible) {
        window.alert(
          'Solo quedan ' + disponible + ' unidades de ' + producto.nombre + ' y ya están en tu carrito.',
        );
        return;
      }

      if (item) {
        item.cantidad += 1;
      } else {
        actual.push({ id: producto.id, cantidad: 1 });
      }
      guardarCarrito(actual);
      setCarrito(actual);
      window.alert(producto.nombre + ' agregado al carrito.');
    },
    [productos],
  );

  const cambiarCantidad = useCallback(
    (id, delta) => {
      const actual = obtenerCarrito();
      const item = actual.find((i) => i.id === String(id));
      if (!item) return;

      if (delta > 0) {
        const producto = productos.find((p) => p.id === String(id));
        const disponible = Number(producto && producto.stock) || 0;
        if (item.cantidad + delta > disponible) {
          window.alert(
            'Solo hay ' + disponible + ' unidades disponibles de ' +
              (producto ? producto.nombre : 'este producto') + '.',
          );
          return;
        }
      }

      item.cantidad += delta;
      if (item.cantidad <= 0) {
        const filtrado = actual.filter((i) => i.id !== String(id));
        guardarCarrito(filtrado);
        setCarrito(filtrado);
        return;
      }
      guardarCarrito(actual);
      setCarrito(actual);
    },
    [productos],
  );

  const eliminarDelCarrito = useCallback((id) => {
    const filtrado = obtenerCarrito().filter((i) => i.id !== String(id));
    guardarCarrito(filtrado);
    setCarrito(filtrado);
  }, []);

  const vaciarCarrito = useCallback(() => {
    if (obtenerCarrito().length === 0) return;
    if (!window.confirm('¿Vaciar el carrito? Se quitarán todos los productos.')) return;
    localStorage.removeItem(CLAVES.carrito);
    setCarrito([]);
  }, []);

  const finalizarPedido = useCallback(async () => {
    const actual = obtenerCarrito();
    if (actual.length === 0 || procesandoPedido) return false;

    setProcesandoPedido(true);
    try {
      const creado = await api.pedidos.crear({
        cliente: sesion ? sesion.nombre : 'Invitado',
        correoCliente: sesion ? sesion.correo : '',
        items: actual.map((item) => ({
          productoId: Number(item.id),
          cantidad: Number(item.cantidad),
        })),
      });

      localStorage.removeItem(CLAVES.carrito);
      setCarrito([]);

      try {
        await recargarProductos();
        if (sesion) {
          await cargarDatosOperacion(sesion.rol);
        } else {
          setPedidos((previos) => [normalizarPedido(creado), ...previos]);
        }
      } catch (error) {
        setErrorCarga(error.message);
      }

      window.alert(
        'Pedido ' + creado.codigo + ' registrado. Total: ' + formatearPrecio(creado.total),
      );
      return true;
    } catch (error) {
      window.alert(error.message);
      return false;
    } finally {
      setProcesandoPedido(false);
    }
  }, [procesandoPedido, sesion, recargarProductos, cargarDatosOperacion]);

  /* ---------- Sesión y usuarios ---------- */

  const iniciarSesion = useCallback(
    async (correo, password) => {
      const datos = await api.auth.login(correo, password);
      guardarToken(datos.token);

      const nueva = crearSesion(datos.usuario);
      setSesion(nueva);
      guardarJSON(CLAVES.sesion, nueva);

      try {
        await cargarDatosOperacion(nueva.rol);
      } catch (error) {
        setErrorCarga(error.message);
      }
      return nueva;
    },
    [cargarDatosOperacion],
  );

  const cerrarSesion = useCallback(() => {
    borrarToken();
    localStorage.removeItem(CLAVES.sesion);
    setSesion(null);
    setUsuarios([]);
    setPedidos([]);
    setMensajes([]);
    setAlertas([]);
  }, []);

  const registrarUsuario = useCallback(async (datos) => {
    const respuesta = await api.auth.registrar({
      run: datos.run,
      nombre: datos.nombre,
      apellidoPaterno: datos.apellidoPaterno,
      apellidoMaterno: datos.apellidoMaterno,
      correo: datos.correo,
      password: datos.password,
      fechaNacimiento: datos.fechaNacimiento,
      region: datos.region,
      comuna: datos.comuna,
      direccion: datos.direccion,
    });
    return respuesta.usuario;
  }, []);

  const recargarUsuarios = useCallback(async () => {
    if (!esAdministrador(sesion)) return [];
    const lista = await api.usuarios.listar();
    setUsuarios(lista);
    return lista;
  }, [sesion]);

  const guardarUsuario = useCallback(
    async (datos) => {
      const cuerpo = {
        run: datos.run,
        nombre: datos.nombre,
        apellidoPaterno: datos.apellidoPaterno,
        apellidoMaterno: datos.apellidoMaterno,
        correo: datos.correo,
        password: datos.password || '',
        fechaNacimiento: datos.fechaNacimiento || '',
        region: datos.region || '',
        comuna: datos.comuna || '',
        direccion: datos.direccion || '',
        rol: datos.rol || 'Cliente',
      };

      const guardado = datos.id
        ? await api.usuarios.actualizar(datos.id, cuerpo)
        : await api.usuarios.crear(cuerpo);

      await recargarUsuarios();
      if (sesion && String(sesion.id) === String(guardado.id)) {
        await refrescarSesion();
      }
      return guardado;
    },
    [recargarUsuarios, refrescarSesion, sesion],
  );

  const eliminarUsuario = useCallback(
    async (id) => {
      await api.usuarios.eliminar(id);
      await recargarUsuarios();
      return true;
    },
    [recargarUsuarios],
  );

  const cambiarRol = useCallback(
    async (id, rol) => {
      const actualizado = await api.usuarios.cambiarRol(id, rol);
      await recargarUsuarios();
      if (sesion && String(sesion.id) === String(id)) {
        await refrescarSesion();
      }
      return actualizado;
    },
    [recargarUsuarios, refrescarSesion, sesion],
  );

  /* ---------- Productos (panel) ---------- */

  const guardarProducto = useCallback(
    async (producto) => {
      const cuerpo = {
        codigo: producto.codigo || '',
        nombre: producto.nombre,
        categoria: producto.categoria || 'Bebidas',
        descripcion: producto.descripcion || '',
        precio: Number(producto.precio),
        stock: Number(producto.stock),
        stockCritico: Number(producto.stockCritico),
        urlImagen: producto.img || '',
        altImagen: producto.altImagen || producto.nombre,
      };

      const guardado = producto.id
        ? await api.productos.actualizar(producto.id, cuerpo)
        : await api.productos.crear(cuerpo);

      await recargarProductos();
      return normalizarProducto(guardado);
    },
    [recargarProductos],
  );

  const eliminarProducto = useCallback(
    async (id) => {
      await api.productos.eliminar(id);
      await recargarProductos();
    },
    [recargarProductos],
  );

  /* ---------- Alertas ---------- */

  const avisarFaltaStock = useCallback(
    async (id) => {
      const producto = productos.find((p) => p.id === String(id));
      if (!producto) return false;

      try {
        await api.alertas.crear({
          productoId: Number(producto.id),
          vendedor: sesion ? sesion.nombre : '',
        });
        await recargarAlertas();
        window.alert(
          'Alerta de falta de stock enviada al administrador para "' + producto.nombre + '".',
        );
        return true;
      } catch (error) {
        window.alert(error.message);
        return false;
      }
    },
    [productos, sesion, recargarAlertas],
  );

  const marcarAlertaRevisada = useCallback(
    async (id) => {
      await api.alertas.marcarRevisada(id);
      await recargarAlertas();
    },
    [recargarAlertas],
  );

  /* ---------- Mensajes ---------- */

  const enviarMensaje = useCallback(
    async (datos) => {
      const nuevo = await api.mensajes.crear(datos);
      if (puedeAdministrar(sesion)) {
        await recargarMensajes();
      } else {
        setMensajes((previos) => [nuevo, ...previos]);
      }
      return nuevo;
    },
    [sesion, recargarMensajes],
  );

  const marcarMensaje = useCallback(async (id, estado) => {
    const actualizado = await api.mensajes.cambiarEstado(id, estado);
    setMensajes((previos) =>
      previos.map((mensaje) => (String(mensaje.id) === String(id) ? actualizado : mensaje)),
    );
    return true;
  }, []);

  const borrarMensaje = useCallback(async (id) => {
    await api.mensajes.eliminar(id);
    setMensajes((previos) => previos.filter((mensaje) => String(mensaje.id) !== String(id)));
  }, []);

  const valor = useMemo(
    () => ({
      productos,
      carrito,
      pedidos,
      mensajes,
      alertas,
      usuarios,
      sesion,
      cargando,
      errorCarga,
      procesandoPedido,
      itemsCarrito: contarItems(carrito),
      mensajesNuevos: mensajes.filter((m) => m.estado === 'Nuevo').length,
      alertasPendientes: alertas.filter((a) => a.estado === 'pendiente').length,
      agregarAlCarrito,
      cambiarCantidad,
      eliminarDelCarrito,
      vaciarCarrito,
      finalizarPedido,
      iniciarSesion,
      cerrarSesion,
      registrarUsuario,
      guardarUsuario,
      eliminarUsuario,
      cambiarRol,
      guardarProducto,
      eliminarProducto,
      avisarFaltaStock,
      marcarAlertaRevisada,
      enviarMensaje,
      marcarMensaje,
      borrarMensaje,
      recargarUsuarios,
      recargarProductos,
    }),
    [
      productos,
      carrito,
      pedidos,
      mensajes,
      alertas,
      usuarios,
      sesion,
      cargando,
      errorCarga,
      procesandoPedido,
      agregarAlCarrito,
      cambiarCantidad,
      eliminarDelCarrito,
      vaciarCarrito,
      finalizarPedido,
      iniciarSesion,
      cerrarSesion,
      registrarUsuario,
      guardarUsuario,
      eliminarUsuario,
      cambiarRol,
      guardarProducto,
      eliminarProducto,
      avisarFaltaStock,
      marcarAlertaRevisada,
      enviarMensaje,
      marcarMensaje,
      borrarMensaje,
      recargarUsuarios,
      recargarProductos,
    ],
  );

  return <TiendaContexto.Provider value={valor}>{children}</TiendaContexto.Provider>;
}

export function useTienda() {
  const contexto = useContext(TiendaContexto);
  if (!contexto) {
    throw new Error('useTienda debe usarse dentro de TiendaProveedor');
  }
  return contexto;
}
