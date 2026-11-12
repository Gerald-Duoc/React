import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CLAVES, guardarJSON, leerJSON } from '../datos/almacen.js';
import {
  guardarProductosPersistidos,
  obtenerProductosPersistidos,
} from '../datos/productos.js';
import {
  cerrarSesion as borrarSesion,
  guardarUsuarios,
  iniciarSesion as iniciarSesionAlmacen,
  nombreCompleto,
  obtenerUsuarios,
  registrarUsuario as registrarUsuarioAlmacen,
  semillarUsuarios,
  sesionActual,
} from '../datos/usuarios.js';
import {
  agregarMensajeContacto,
  cambiarEstadoMensaje,
  contarItems,
  eliminarMensajeContacto,
  guardarAlertas,
  guardarCarrito,
  guardarMensajes,
  guardarPedidos,
  leerAlertas,
  leerMensajes,
  obtenerCarrito,
  obtenerPedidos,
} from '../datos/tienda.js';

const TiendaContexto = createContext(null);

export function TiendaProveedor({ children }) {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [mensajes, setMensajes] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [sesion, setSesion] = useState(null);

  // Carga inicial desde LocalStorage.
  useEffect(() => {
    semillarUsuarios();
    setProductos(obtenerProductosPersistidos());
    setCarrito(obtenerCarrito());
    setPedidos(obtenerPedidos());
    setMensajes(leerMensajes());
    setAlertas(leerAlertas());
    setUsuarios(obtenerUsuarios());
    setSesion(sesionActual());
  }, []);

  const recargarUsuarios = useCallback(() => {
    setUsuarios(obtenerUsuarios());
    setSesion(sesionActual());
  }, []);

  /* ---------- Carrito ---------- */

  const agregarAlCarrito = useCallback(
    (id) => {
      const producto = productos.find((p) => p.id === id);
      if (!producto) return;

      const disponible = Number(producto.stock) || 0;
      if (disponible <= 0) {
        window.alert(producto.nombre + ' no tiene stock disponible.');
        return;
      }

      const actual = obtenerCarrito();
      const item = actual.find((i) => i.id === id);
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
        actual.push({ id, cantidad: 1 });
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
      const item = actual.find((i) => i.id === id);
      if (!item) return;

      if (delta > 0) {
        const producto = productos.find((p) => p.id === id);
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
        const filtrado = actual.filter((i) => i.id !== id);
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
    const filtrado = obtenerCarrito().filter((i) => i.id !== id);
    guardarCarrito(filtrado);
    setCarrito(filtrado);
  }, []);

  const vaciarCarrito = useCallback(() => {
    if (obtenerCarrito().length === 0) return;
    if (!window.confirm('¿Vaciar el carrito? Se quitarán todos los productos.')) return;
    localStorage.removeItem(CLAVES.carrito);
    setCarrito([]);
  }, []);

  const finalizarPedido = useCallback(() => {
    const actual = obtenerCarrito();
    if (actual.length === 0) return false;

    for (let i = 0; i < actual.length; i++) {
      const producto = productos.find((p) => p.id === actual[i].id);
      if (!producto) {
        window.alert('Un producto del carrito ya no está disponible. Elimínalo para continuar.');
        return false;
      }
      if (actual[i].cantidad > (Number(producto.stock) || 0)) {
        window.alert(
          'No hay stock suficiente de ' + producto.nombre + '. Ajusta la cantidad antes de finalizar.',
        );
        return false;
      }
    }

    const items = actual.map((item) => {
      const producto = productos.find((p) => p.id === item.id);
      return {
        id: item.id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: item.cantidad,
      };
    });
    const total = items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);

    const productosActualizados = productos.map((producto) => {
      const item = actual.find((i) => i.id === producto.id);
      if (!item) return producto;
      return { ...producto, stock: (Number(producto.stock) || 0) - item.cantidad };
    });
    guardarProductosPersistidos(productosActualizados);
    setProductos(productosActualizados);

    const nuevosPedidos = obtenerPedidos();
    const nuevoPedido = {
      id: 'PED-' + Date.now(),
      fecha: new Date().toLocaleString('es-CL'),
      fechaISO: new Date().toISOString(),
      cliente: sesion ? sesion.nombre : 'Invitado',
      items,
      total,
    };
    nuevosPedidos.push(nuevoPedido);
    guardarPedidos(nuevosPedidos);
    setPedidos(nuevosPedidos);

    localStorage.removeItem(CLAVES.carrito);
    setCarrito([]);
    window.alert('Pedido ' + nuevoPedido.id + ' registrado. Total: $' + total.toLocaleString('es-CL'));
    return true;
  }, [productos, sesion]);

  /* ---------- Sesión y usuarios ---------- */

  const iniciarSesion = useCallback((correo, password) => {
    const usuario = iniciarSesionAlmacen(correo, password);
    if (usuario) {
      setSesion(sesionActual());
      setUsuarios(obtenerUsuarios());
    }
    return usuario;
  }, []);

  const cerrarSesion = useCallback(() => {
    borrarSesion();
    setSesion(null);
  }, []);

  const registrarUsuario = useCallback((datos) => {
    const nuevo = registrarUsuarioAlmacen(datos);
    setUsuarios(obtenerUsuarios());
    return nuevo;
  }, []);

  const guardarUsuario = useCallback((datos) => {
    const lista = obtenerUsuarios();
    const indice = lista.findIndex((u) => u.id === datos.id);
    let actualizada;
    if (indice === -1) {
      actualizada = [...lista, datos];
    } else {
      actualizada = lista.map((u) => (u.id === datos.id ? { ...u, ...datos } : u));
    }
    guardarUsuarios(actualizada);
    setUsuarios(actualizada);
    // Si el usuario editado es el de la sesión, refresca el nombre mostrado.
    if (sesion && sesion.id === datos.id) {
      const enSesion = actualizada.find((u) => u.id === datos.id);
      const nuevaSesion = {
        id: enSesion.id,
        run: enSesion.run || '',
        nombre: nombreCompleto(enSesion),
        correo: enSesion.correo,
        rol: enSesion.rol,
      };
      guardarJSON(CLAVES.sesion, nuevaSesion);
      setSesion(nuevaSesion);
    }
  }, [sesion]);

  const eliminarUsuario = useCallback(
    (id) => {
      if (sesion && sesion.id === id) {
        window.alert('No puedes eliminar el usuario con el que iniciaste sesión.');
        return false;
      }
      const actualizada = obtenerUsuarios().filter((u) => u.id !== id);
      guardarUsuarios(actualizada);
      setUsuarios(actualizada);
      return true;
    },
    [sesion],
  );

  const cambiarRol = useCallback((id, rol) => {
    const actualizada = obtenerUsuarios().map((u) => (u.id === id ? { ...u, rol } : u));
    guardarUsuarios(actualizada);
    setUsuarios(actualizada);
    if (sesion && sesion.id === id) {
      const enSesion = actualizada.find((u) => u.id === id);
      const nuevaSesion = { ...sesion, rol: enSesion.rol };
      guardarJSON(CLAVES.sesion, nuevaSesion);
      setSesion(nuevaSesion);
    }
  }, [sesion]);

  /* ---------- Productos (panel) ---------- */

  const guardarProducto = useCallback((producto) => {
    const lista = obtenerProductosPersistidos();
    const indice = lista.findIndex((p) => p.id === producto.id);
    const actualizada = indice === -1 ? [...lista, producto] : lista.map((p) => (p.id === producto.id ? producto : p));
    guardarProductosPersistidos(actualizada);
    setProductos(actualizada);
  }, []);

  const eliminarProducto = useCallback((id) => {
    const actualizada = obtenerProductosPersistidos().filter((p) => p.id !== id);
    guardarProductosPersistidos(actualizada);
    setProductos(actualizada);
  }, []);

  /* ---------- Alertas ---------- */

  const avisarFaltaStock = useCallback(
    (id) => {
      const producto = productos.find((p) => p.id === id);
      if (!producto) return;

      if (Number(producto.stock) > Number(producto.stockCritico)) {
        window.alert(
          'El producto "' + producto.nombre + '" aún tiene stock suficiente (stock: ' +
            producto.stock + ', crítico: ' + producto.stockCritico + '). No se envió la alerta.',
        );
        return;
      }

      const lista = leerAlertas();
      lista.push({
        id: 'AL-' + Date.now(),
        fecha: new Date().toLocaleString('es-CL'),
        producto: producto.nombre,
        stock: producto.stock,
        stockCritico: producto.stockCritico,
        vendedor: sesion ? sesion.nombre : 'Desconocido',
        estado: 'pendiente',
      });
      guardarAlertas(lista);
      setAlertas(lista);
      window.alert('Alerta de falta de stock enviada al administrador para "' + producto.nombre + '".');
    },
    [productos, sesion],
  );

  const marcarAlertaRevisada = useCallback((id) => {
    const lista = leerAlertas().map((a) => (a.id === id ? { ...a, estado: 'revisada' } : a));
    guardarAlertas(lista);
    setAlertas(lista);
  }, []);

  /* ---------- Mensajes ---------- */

  const enviarMensaje = useCallback((datos) => {
    const nuevo = agregarMensajeContacto(datos);
    setMensajes(leerMensajes());
    return nuevo;
  }, []);

  const marcarMensaje = useCallback((id, estado) => {
    if (cambiarEstadoMensaje(id, estado)) {
      setMensajes(leerMensajes());
      return true;
    }
    return false;
  }, []);

  const borrarMensaje = useCallback((id) => {
    eliminarMensajeContacto(id);
    setMensajes(leerMensajes());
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
      guardarMensajes,
    }),
    [
      productos,
      carrito,
      pedidos,
      mensajes,
      alertas,
      usuarios,
      sesion,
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
