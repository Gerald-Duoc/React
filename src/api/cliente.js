/* Cliente HTTP de Chascone Café.
   Centraliza las llamadas a la API Spring Boot (puerto 4040), el manejo del
   token JWT y la traduccion entre los nombres del backend y los que ya usaba
   el frontend React (por ejemplo urlImagen -> img). */

export const API_URL =
  (typeof window !== 'undefined' && window.__CHASCONE_API__) ||
  'http://localhost:4040/api/v1';

export const CLAVE_TOKEN = 'chasonneToken';

export class ErrorApi extends Error {
  constructor(mensaje, estado = 0) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

/* ---------- Token JWT ---------- */

export function obtenerToken() {
  try {
    return localStorage.getItem(CLAVE_TOKEN);
  } catch (error) {
    return null;
  }
}

export function guardarToken(token) {
  if (!token) return;
  localStorage.setItem(CLAVE_TOKEN, token);
}

export function borrarToken() {
  localStorage.removeItem(CLAVE_TOKEN);
}

export function hayToken() {
  return !!obtenerToken();
}

/* ---------- Peticiones ---------- */

let renovacionEnCurso = null;

/**
 * Renueva el JWT usando el token actual. Si varias peticiones reciben 401 al
 * mismo tiempo, comparten una sola llamada a /auth/refresh.
 */
async function renovarToken() {
  if (!renovacionEnCurso) {
    renovacionEnCurso = solicitar('/auth/refresh', {
      metodo: 'POST',
      reintentar: false,
    })
      .then((datos) => {
        if (datos && datos.token) guardarToken(datos.token);
        return datos;
      })
      .finally(() => {
        renovacionEnCurso = null;
      });
  }
  return renovacionEnCurso;
}

async function solicitar(ruta, opciones = {}) {
  const { metodo = 'GET', cuerpo, conToken = true, reintentar = true } = opciones;

  const cabeceras = { 'Content-Type': 'application/json' };
  const token = obtenerToken();
  if (conToken && token) {
    cabeceras.Authorization = 'Bearer ' + token;
  }

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch (error) {
    throw new ErrorApi(
      'No se pudo conectar con el servidor. Verifica que el backend esté iniciado en ' +
        API_URL +
        '.',
      0,
    );
  }

  let datos = null;
  const texto = await respuesta.text();
  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch (error) {
      datos = texto;
    }
  }

  if (!respuesta.ok) {
    // Token vencido: se intenta renovar una vez y se repite la peticion.
    if (
      respuesta.status === 401 &&
      conToken &&
      reintentar &&
      !ruta.includes('/auth/refresh')
    ) {
      try {
        await renovarToken();
        return await solicitar(ruta, { metodo, cuerpo, conToken, reintentar: false });
      } catch (errorRenovacion) {
        borrarToken();
      }
    }

    const mensaje =
      (datos && datos.mensaje) ||
      'La solicitud no se pudo completar (HTTP ' + respuesta.status + ').';
    throw new ErrorApi(mensaje, respuesta.status);
  }

  return datos;
}

/* ---------- Mapeo backend -> frontend ---------- */

export function normalizarProducto(producto) {
  return {
    id: String(producto.id),
    idApi: producto.id,
    codigo: producto.codigo || '',
    nombre: producto.nombre || '',
    categoria: producto.categoria || 'Bebidas',
    descripcion: producto.descripcion || '',
    precio: Number(producto.precio) || 0,
    stock: Number(producto.stock) || 0,
    stockCritico: Number(producto.stockCritico) || 0,
    img: producto.urlImagen || producto.img || '',
    altImagen: producto.altImagen || producto.nombre || '',
  };
}

export function normalizarPedido(pedido) {
  return {
    id: pedido.codigo || String(pedido.id),
    idApi: pedido.id,
    codigo: pedido.codigo,
    fecha: pedido.fecha,
    fechaISO: pedido.fechaISO,
    cliente: pedido.cliente || 'Invitado',
    correoCliente: pedido.correoCliente || '',
    total: Number(pedido.total) || 0,
    estado: pedido.estado || 'Registrado',
    items: (pedido.items || []).map((item) => ({
      id: String(item.productoId != null ? item.productoId : item.id),
      nombre: item.nombreProducto || item.nombre || '',
      precio: Number(item.precioUnitario != null ? item.precioUnitario : item.precio) || 0,
      cantidad: Number(item.cantidad) || 0,
      subtotal: Number(item.subtotal) || 0,
    })),
  };
}

/* ---------- Endpoints ---------- */

export const api = {
  auth: {
    login: (correo, password) =>
      solicitar('/auth/login', {
        metodo: 'POST',
        cuerpo: { correo, password },
        conToken: false,
      }),
    registrar: (datos) =>
      solicitar('/auth/register', {
        metodo: 'POST',
        cuerpo: datos,
        conToken: false,
      }),
    me: () => solicitar('/auth/me'),
    refresh: () => solicitar('/auth/refresh', { metodo: 'POST' }),
  },

  productos: {
    listar: () => solicitar('/productos', { conToken: false }),
    crear: (datos) => solicitar('/productos', { metodo: 'POST', cuerpo: datos }),
    actualizar: (id, datos) =>
      solicitar('/productos/' + id, { metodo: 'PUT', cuerpo: datos }),
    eliminar: (id) => solicitar('/productos/' + id, { metodo: 'DELETE' }),
  },

  usuarios: {
    listar: () => solicitar('/usuarios'),
    crear: (datos) => solicitar('/usuarios', { metodo: 'POST', cuerpo: datos }),
    actualizar: (id, datos) =>
      solicitar('/usuarios/' + id, { metodo: 'PUT', cuerpo: datos }),
    cambiarRol: (id, rol) =>
      solicitar('/usuarios/' + id + '/rol', { metodo: 'PATCH', cuerpo: { rol } }),
    eliminar: (id) => solicitar('/usuarios/' + id, { metodo: 'DELETE' }),
  },

  pedidos: {
    listar: () => solicitar('/pedidos'),
    mios: () => solicitar('/pedidos/mis-pedidos'),
    crear: (datos) =>
      solicitar('/pedidos', { metodo: 'POST', cuerpo: datos, conToken: false }),
    cambiarEstado: (id, estado) =>
      solicitar('/pedidos/' + id + '/estado', { metodo: 'PATCH', cuerpo: { estado } }),
    eliminar: (id) => solicitar('/pedidos/' + id, { metodo: 'DELETE' }),
  },

  mensajes: {
    listar: () => solicitar('/mensajes'),
    crear: (datos) =>
      solicitar('/mensajes', { metodo: 'POST', cuerpo: datos, conToken: false }),
    cambiarEstado: (id, estado) =>
      solicitar('/mensajes/' + id + '/estado', {
        metodo: 'PATCH',
        cuerpo: { estado },
      }),
    eliminar: (id) => solicitar('/mensajes/' + id, { metodo: 'DELETE' }),
  },

  alertas: {
    listar: () => solicitar('/alertas'),
    crear: (datos) => solicitar('/alertas', { metodo: 'POST', cuerpo: datos }),
    marcarRevisada: (id) =>
      solicitar('/alertas/' + id + '/revisada', { metodo: 'PATCH' }),
    eliminar: (id) => solicitar('/alertas/' + id, { metodo: 'DELETE' }),
  },

  reportes: {
    ventas: (periodo = 'todo') =>
      solicitar('/reportes/ventas?periodo=' + encodeURIComponent(periodo)),
  },
};
