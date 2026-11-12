import { CLAVES, guardarJSON, leerJSON } from './almacen.js';

/* ---------- Carrito ---------- */

export function obtenerCarrito() {
  const datos = leerJSON(CLAVES.carrito, []);
  return Array.isArray(datos) ? datos : [];
}

export function guardarCarrito(carrito) {
  guardarJSON(CLAVES.carrito, carrito);
}

export function contarItems(carrito) {
  return (carrito || []).reduce((total, i) => total + Number(i.cantidad || 0), 0);
}

/* ---------- Pedidos ---------- */

export function obtenerPedidos() {
  const datos = leerJSON(CLAVES.pedidos, []);
  return Array.isArray(datos) ? datos : [];
}

export function guardarPedidos(pedidos) {
  guardarJSON(CLAVES.pedidos, pedidos);
}

/* ---------- Mensajes de contacto ---------- */

export const MENSAJES_ESTADOS = ['Nuevo', 'Leído'];

export function leerMensajes() {
  const datos = leerJSON(CLAVES.mensajes, []);
  return Array.isArray(datos) ? datos : [];
}

export function guardarMensajes(lista) {
  guardarJSON(CLAVES.mensajes, lista);
}

export function agregarMensajeContacto(datos) {
  const mensajes = leerMensajes();
  const nuevo = {
    id: 'MSG-' + Date.now(),
    nombre: String(datos.nombre || '').trim(),
    correo: String(datos.correo || '').trim().toLowerCase(),
    mensaje: String(datos.mensaje || '').trim(),
    fecha: new Date().toLocaleString('es-CL'),
    fechaISO: new Date().toISOString(),
    estado: 'Nuevo',
    usuario: String(datos.usuario || ''),
  };
  mensajes.push(nuevo);
  guardarMensajes(mensajes);
  return nuevo;
}

export function cantidadMensajesNuevos(mensajes) {
  const lista = mensajes || leerMensajes();
  return lista.filter((m) => m.estado === 'Nuevo').length;
}

export function cambiarEstadoMensaje(id, estado) {
  if (MENSAJES_ESTADOS.indexOf(estado) === -1) return false;
  const mensajes = leerMensajes();
  const mensaje = mensajes.find((m) => m.id === id);
  if (!mensaje) return false;
  mensaje.estado = estado;
  guardarMensajes(mensajes);
  return true;
}

export function eliminarMensajeContacto(id) {
  const mensajes = leerMensajes().filter((m) => m.id !== id);
  guardarMensajes(mensajes);
}

/* ---------- Alertas de stock ---------- */

export function leerAlertas() {
  const datos = leerJSON(CLAVES.alertas, []);
  return Array.isArray(datos) ? datos : [];
}

export function guardarAlertas(lista) {
  guardarJSON(CLAVES.alertas, lista);
}

/* ---------- Reportes ---------- */

export function fechaDePedido(pedido) {
  if (pedido.fechaISO) {
    const fecha = new Date(pedido.fechaISO);
    if (!isNaN(fecha.getTime())) return fecha;
  }
  // Pedidos antiguos: la fecha se guardó como "3-11-2026, 15:30:00" (dd-mm-yyyy).
  const partes = String(pedido.fecha || '').match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (partes) {
    return new Date(Number(partes[3]), Number(partes[2]) - 1, Number(partes[1]));
  }
  return null;
}

export function pedidosDelPeriodo(periodo, pedidos) {
  const lista = pedidos || obtenerPedidos();
  if (!periodo || periodo === 'todo') return lista;

  const ahora = new Date();
  const desde = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  if (periodo === '7') desde.setDate(desde.getDate() - 6);
  if (periodo === '30') desde.setDate(desde.getDate() - 29);

  return lista.filter((pedido) => {
    const fecha = fechaDePedido(pedido);
    return fecha !== null && fecha >= desde;
  });
}

export function calcularReporte(pedidos) {
  const porProducto = {};
  let total = 0;
  let unidades = 0;

  (pedidos || []).forEach((pedido) => {
    total += Number(pedido.total) || 0;
    (pedido.items || []).forEach((item) => {
      const clave = item.id || item.nombre;
      if (!porProducto[clave]) {
        porProducto[clave] = { id: item.id, nombre: item.nombre, unidades: 0, ingreso: 0 };
      }
      const cantidad = Number(item.cantidad) || 0;
      const precio = Number(item.precio) || 0;
      porProducto[clave].unidades += cantidad;
      porProducto[clave].ingreso += cantidad * precio;
      unidades += cantidad;
    });
  });

  const filas = Object.keys(porProducto)
    .map((clave) => porProducto[clave])
    .sort((a, b) => b.ingreso - a.ingreso);

  return {
    pedidos: (pedidos || []).length,
    total,
    unidades,
    ticket: (pedidos || []).length > 0 ? total / pedidos.length : 0,
    filas,
  };
}

export function codigoDeProducto(id, productos) {
  const producto = (productos || []).find((p) => p.id === id);
  return producto && producto.codigo ? producto.codigo : '—';
}

/* ---------- Exportaciones CSV ---------- */

function descargarCSV(nombreArchivo, lineas) {
  const contenido = '\uFEFF' + lineas.join('\r\n');
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const enlace = document.createElement('a');
  const url = URL.createObjectURL(blob);
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

export function exportarReporteCSV(periodo, pedidos, productos) {
  const datos = calcularReporte(pedidosDelPeriodo(periodo, pedidos));

  if (datos.filas.length === 0) {
    window.alert('No hay ventas en el período seleccionado.');
    return false;
  }

  const lineas = ['Codigo;Producto;Unidades;Ingreso'];
  datos.filas.forEach((fila) => {
    lineas.push([codigoDeProducto(fila.id, productos), fila.nombre, fila.unidades, fila.ingreso].join(';'));
  });
  lineas.push(['TOTAL', '', datos.unidades, datos.total].join(';'));

  descargarCSV('reporte-ventas-' + periodo + '.csv', lineas);
  return true;
}

export function exportarMensajesCSV(mensajes) {
  const lista = mensajes || leerMensajes();

  if (lista.length === 0) {
    window.alert('No hay mensajes para exportar.');
    return false;
  }

  const lineas = ['Fecha;Nombre;Correo;Estado;Mensaje'];
  lista.forEach((m) => {
    lineas.push(
      [
        String(m.fecha || '').replace(/;/g, ','),
        String(m.nombre || '').replace(/;/g, ','),
        m.correo,
        m.estado,
        String(m.mensaje || '').replace(/[\r\n]+/g, ' ').replace(/;/g, ','),
      ].join(';'),
    );
  });

  descargarCSV('mensajes-contacto.csv', lineas);
  return true;
}
