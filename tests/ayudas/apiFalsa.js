/* API falsa para las pruebas del frontend.
   Reemplaza window.fetch por una implementacion en memoria que imita las
   respuestas del backend Spring Boot (ids numericos, JWT, roles, stock).
   Asi las pruebas no necesitan el backend encendido ni una base de datos. */

import { API_URL } from '../../src/api/cliente.js';
import { PRODUCTOS_BASE } from '../../src/datos/productos.js';

export const CLAVE_TOKEN = 'chasonneToken';

const PREFIJOS = { Bebidas: 'BEB', Utensilios: 'UTI', Accesorios: 'ACC' };
const ROLES = {
  Administrador: ['ROLE_ADMIN'],
  Vendedor: ['ROLE_VENDEDOR'],
  Cliente: ['ROLE_CLIENTE'],
};

function respuesta(estado, cuerpo) {
  const texto = cuerpo === undefined ? '' : JSON.stringify(cuerpo);
  return Promise.resolve({
    ok: estado >= 200 && estado < 300,
    status: estado,
    text: () => Promise.resolve(texto),
  });
}

function error(estado, mensaje) {
  return respuesta(estado, { mensaje });
}

function aUsuarioRespuesta(usuario) {
  return {
    id: usuario.id,
    run: usuario.run,
    nombre: usuario.nombre,
    apellidoPaterno: usuario.apellidoPaterno || '',
    apellidoMaterno: usuario.apellidoMaterno || '',
    correo: usuario.correo,
    fechaNacimiento: usuario.fechaNacimiento || '',
    region: usuario.region || '',
    comuna: usuario.comuna || '',
    direccion: usuario.direccion || '',
    fechaRegistro: usuario.fechaRegistro || '1-12-2026, 09:00:00',
    rol: usuario.rol,
    roles: ROLES[usuario.rol] || ROLES.Cliente,
  };
}

function aProductoRespuesta(producto) {
  return {
    id: producto.id,
    codigo: producto.codigo,
    nombre: producto.nombre,
    categoria: producto.categoria,
    descripcion: producto.descripcion || '',
    precio: producto.precio,
    stock: producto.stock,
    stockCritico: producto.stockCritico,
    urlImagen: producto.urlImagen || producto.img || '',
    altImagen: producto.altImagen || producto.nombre,
  };
}

function aPedidoRespuesta(pedido) {
  return {
    id: pedido.id,
    codigo: pedido.codigo,
    fecha: pedido.fecha,
    fechaISO: pedido.fechaISO,
    cliente: pedido.cliente,
    correoCliente: pedido.correoCliente,
    total: pedido.total,
    estado: pedido.estado,
    items: pedido.items.map((item) => ({
      id: item.productoId,
      nombre: item.nombre,
      precio: item.precio,
      cantidad: item.cantidad,
      subtotal: item.subtotal,
    })),
  };
}

/* Crea el estado inicial de la API a partir del catalogo del frontend.
   Los productos reciben ids numericos como los de la base de datos real. */
function crearEstado(opciones) {
  const productosBase = opciones.productos || PRODUCTOS_BASE;
  const contadores = {};
  const productos = productosBase.map((producto, indice) => {
    const prefijo = PREFIJOS[producto.categoria] || 'PRO';
    contadores[prefijo] = (contadores[prefijo] || 0) + 1;
    return {
      id: indice + 1,
      codigo: prefijo + '-' + String(contadores[prefijo]).padStart(3, '0'),
      nombre: producto.nombre,
      categoria: producto.categoria,
      descripcion: producto.descripcion || '',
      precio: Number(producto.precio) || 0,
      stock: Number(producto.stock) || 0,
      stockCritico: Number(producto.stockCritico) || 0,
      urlImagen: producto.urlImagen || producto.img || '',
      altImagen: producto.altImagen || producto.nombre,
    };
  });

  const usuarios = (opciones.usuarios || [
    {
      id: 1,
      run: '11.111.111-1',
      nombre: 'Administrador',
      apellidoPaterno: 'Chascone',
      apellidoMaterno: 'Café',
      correo: 'admin@duoc.cl',
      password: 'admin123',
      rol: 'Administrador',
    },
    {
      id: 2,
      run: '22.222.222-2',
      nombre: 'Vendedor',
      apellidoPaterno: 'Chascone',
      apellidoMaterno: 'Café',
      correo: 'vendedor@duoc.cl',
      password: 'vendedor123',
      rol: 'Vendedor',
    },
    {
      id: 3,
      run: '33.333.333-3',
      nombre: 'Cliente',
      apellidoPaterno: 'Demo',
      apellidoMaterno: 'Chascone',
      correo: 'cliente@duoc.cl',
      password: 'cliente123',
      rol: 'Cliente',
    },
  ]).map((usuario, indice) => ({ ...usuario, id: usuario.id || indice + 1 }));

  return {
    productos,
    usuarios,
    pedidos: [],
    mensajes: [],
    alertas: [],
    siguienteProducto: productos.length + 1,
    siguienteUsuario: usuarios.length + 1,
    siguientePedido: 1,
    siguienteMensaje: 1,
    siguienteAlerta: 1,
  };
}

function usuarioPorToken(estado, token) {
  if (!token) return null;
  const coincidencia = /^token-(\d+)$/.exec(token);
  if (!coincidencia) return null;
  const id = Number(coincidencia[1]);
  return estado.usuarios.find((usuario) => usuario.id === id) || null;
}

function rolesDe(usuario) {
  return (ROLES[usuario.rol] || ROLES.Cliente).slice();
}

function esAdmin(usuario) {
  return !!usuario && usuario.rol === 'Administrador';
}

function puedeGestionar(usuario) {
  return !!usuario && (usuario.rol === 'Administrador' || usuario.rol === 'Vendedor');
}

/* Instala window.fetch falso y devuelve utilidades para las pruebas. */
export function instalarApiFalsa(opciones = {}) {
  const estado = crearEstado(opciones);
  const fetchOriginal = window.fetch;

  function idProducto(nombre) {
    const producto = estado.productos.find((p) => p.nombre === nombre);
    return producto ? String(producto.id) : null;
  }

  function buscarProducto(id) {
    return estado.productos.find((p) => String(p.id) === String(id));
  }

  function responder(url, opcionesPeticion = {}) {
    const metodo = String(opcionesPeticion.method || 'GET').toUpperCase();
    const cabeceras = opcionesPeticion.headers || {};
    const token = String(cabeceras.Authorization || cabeceras.authorization || '')
      .replace(/^Bearer\s+/i, '')
      .trim();
    const usuario = usuarioPorToken(estado, token);
    const cuerpo = opcionesPeticion.body ? JSON.parse(opcionesPeticion.body) : null;
    const ruta = String(url).replace(API_URL, '').split('?')[0];

    /* ---------- Autenticacion ---------- */
    if (ruta === '/auth/login' && metodo === 'POST') {
      const encontrado = estado.usuarios.find(
        (u) => u.correo === cuerpo.correo && u.password === cuerpo.password,
      );
      if (!encontrado) return error(401, 'Correo o contraseña incorrectos.');
      return respuesta(200, {
        token: 'token-' + encontrado.id,
        nombre: encontrado.nombre,
        correo: encontrado.correo,
        roles: rolesDe(encontrado),
        usuario: aUsuarioRespuesta(encontrado),
      });
    }

    if (ruta === '/auth/register' && metodo === 'POST') {
      if (estado.usuarios.some((u) => u.correo === cuerpo.correo)) {
        return error(409, 'Ese correo ya está registrado.');
      }
      const nuevo = {
        id: estado.siguienteUsuario++,
        run: cuerpo.run,
        nombre: cuerpo.nombre,
        apellidoPaterno: cuerpo.apellidoPaterno,
        apellidoMaterno: cuerpo.apellidoMaterno,
        correo: cuerpo.correo,
        password: cuerpo.password,
        fechaNacimiento: cuerpo.fechaNacimiento,
        region: cuerpo.region,
        comuna: cuerpo.comuna,
        direccion: cuerpo.direccion,
        rol: 'Cliente',
      };
      estado.usuarios.push(nuevo);
      return respuesta(201, {
        token: 'token-' + nuevo.id,
        nombre: nuevo.nombre,
        correo: nuevo.correo,
        roles: rolesDe(nuevo),
        usuario: aUsuarioRespuesta(nuevo),
      });
    }

    if (ruta === '/auth/me' && metodo === 'GET') {
      if (!usuario) return error(401, 'No autenticado.');
      return respuesta(200, aUsuarioRespuesta(usuario));
    }

    if (ruta === '/auth/refresh' && metodo === 'POST') {
      if (!usuario) return error(401, 'No autenticado.');
      return respuesta(200, {
        token: 'token-' + usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        roles: rolesDe(usuario),
        usuario: aUsuarioRespuesta(usuario),
      });
    }

    /* ---------- Productos ---------- */
    if (ruta === '/productos' && metodo === 'GET') {
      return respuesta(200, estado.productos.map(aProductoRespuesta));
    }

    if (ruta === '/productos' && metodo === 'POST') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      const nuevo = {
        id: estado.siguienteProducto++,
        codigo: cuerpo.codigo || 'PRO-001',
        nombre: cuerpo.nombre,
        categoria: cuerpo.categoria,
        descripcion: cuerpo.descripcion,
        precio: Number(cuerpo.precio) || 0,
        stock: Number(cuerpo.stock) || 0,
        stockCritico: Number(cuerpo.stockCritico) || 0,
        urlImagen: cuerpo.urlImagen || '',
        altImagen: cuerpo.altImagen || cuerpo.nombre,
      };
      estado.productos.push(nuevo);
      return respuesta(201, aProductoRespuesta(nuevo));
    }

    const productoRuta = /^\/productos\/(\d+)$/.exec(ruta);
    if (productoRuta) {
      const producto = buscarProducto(productoRuta[1]);
      if (!producto) return error(404, 'Producto no encontrado.');
      if (metodo === 'PUT') {
        if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
        Object.assign(producto, {
          codigo: cuerpo.codigo || producto.codigo,
          nombre: cuerpo.nombre,
          categoria: cuerpo.categoria,
          descripcion: cuerpo.descripcion,
          precio: Number(cuerpo.precio) || 0,
          stock: Number(cuerpo.stock) || 0,
          stockCritico: Number(cuerpo.stockCritico) || 0,
          urlImagen: cuerpo.urlImagen || '',
          altImagen: cuerpo.altImagen || cuerpo.nombre,
        });
        return respuesta(200, aProductoRespuesta(producto));
      }
      if (metodo === 'DELETE') {
        if (!esAdmin(usuario)) return error(403, 'No autorizado.');
        estado.productos = estado.productos.filter((p) => p.id !== producto.id);
        return respuesta(204);
      }
    }

    /* ---------- Usuarios ---------- */
    if (ruta === '/usuarios' && metodo === 'GET') {
      if (!esAdmin(usuario)) return error(403, 'No autorizado.');
      return respuesta(200, estado.usuarios.map(aUsuarioRespuesta));
    }

    if (ruta === '/usuarios' && metodo === 'POST') {
      if (!esAdmin(usuario)) return error(403, 'No autorizado.');
      const nuevo = {
        id: estado.siguienteUsuario++,
        run: cuerpo.run,
        nombre: cuerpo.nombre,
        apellidoPaterno: cuerpo.apellidoPaterno,
        apellidoMaterno: cuerpo.apellidoMaterno,
        correo: cuerpo.correo,
        password: cuerpo.password || 'demo123',
        fechaNacimiento: cuerpo.fechaNacimiento,
        region: cuerpo.region,
        comuna: cuerpo.comuna,
        direccion: cuerpo.direccion,
        rol: cuerpo.rol || 'Cliente',
      };
      estado.usuarios.push(nuevo);
      return respuesta(201, aUsuarioRespuesta(nuevo));
    }

    const usuarioRuta = /^\/usuarios\/(\d+)$/.exec(ruta);
    if (usuarioRuta) {
      const encontrado = estado.usuarios.find((u) => String(u.id) === usuarioRuta[1]);
      if (!encontrado) return error(404, 'Usuario no encontrado.');
      if (metodo === 'PUT') {
        if (!esAdmin(usuario)) return error(403, 'No autorizado.');
        Object.assign(encontrado, {
          run: cuerpo.run,
          nombre: cuerpo.nombre,
          apellidoPaterno: cuerpo.apellidoPaterno,
          apellidoMaterno: cuerpo.apellidoMaterno,
          correo: cuerpo.correo,
          fechaNacimiento: cuerpo.fechaNacimiento,
          region: cuerpo.region,
          comuna: cuerpo.comuna,
          direccion: cuerpo.direccion,
          rol: cuerpo.rol || encontrado.rol,
        });
        if (cuerpo.password) encontrado.password = cuerpo.password;
        return respuesta(200, aUsuarioRespuesta(encontrado));
      }
      if (metodo === 'DELETE') {
        if (!esAdmin(usuario)) return error(403, 'No autorizado.');
        estado.usuarios = estado.usuarios.filter((u) => u.id !== encontrado.id);
        return respuesta(204);
      }
    }

    const rolRuta = /^\/usuarios\/(\d+)\/rol$/.exec(ruta);
    if (rolRuta && metodo === 'PATCH') {
      if (!esAdmin(usuario)) return error(403, 'No autorizado.');
      const encontrado = estado.usuarios.find((u) => String(u.id) === rolRuta[1]);
      if (!encontrado) return error(404, 'Usuario no encontrado.');
      encontrado.rol = cuerpo.rol;
      return respuesta(200, aUsuarioRespuesta(encontrado));
    }

    /* ---------- Pedidos ---------- */
    if (ruta === '/pedidos' && metodo === 'GET') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      return respuesta(200, estado.pedidos.map(aPedidoRespuesta));
    }

    if (ruta === '/pedidos/mis-pedidos' && metodo === 'GET') {
      if (!usuario) return error(401, 'No autenticado.');
      const mios = estado.pedidos.filter((p) => p.correoCliente === usuario.correo);
      return respuesta(200, mios.map(aPedidoRespuesta));
    }

    if (ruta === '/pedidos' && metodo === 'POST') {
      const items = (cuerpo.items || []).map((item) => {
        const producto = buscarProducto(item.productoId);
        if (!producto) return null;
        const cantidad = Number(item.cantidad) || 0;
        return {
          productoId: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          cantidad,
          subtotal: producto.precio * cantidad,
          producto,
        };
      });
      if (items.some((item) => item === null)) {
        return error(400, 'Producto no encontrado.');
      }
      for (const item of items) {
        if (item.producto.stock < item.cantidad) {
          return error(400, 'No hay stock suficiente de ' + item.producto.nombre + '.');
        }
      }
      items.forEach((item) => {
        item.producto.stock -= item.cantidad;
      });
      const total = items.reduce((suma, item) => suma + item.subtotal, 0);
      const numero = estado.siguientePedido++;
      const pedido = {
        id: numero,
        codigo: 'PED-' + String(numero).padStart(4, '0'),
        fecha: '1-12-2026, 10:00:00',
        fechaISO: new Date().toISOString(),
        cliente: cuerpo.cliente || 'Invitado',
        correoCliente: cuerpo.correoCliente || '',
        total,
        estado: 'Registrado',
        items: items.map(({ producto, ...resto }) => resto),
      };
      estado.pedidos.push(pedido);
      return respuesta(201, aPedidoRespuesta(pedido));
    }

    const pedidoRuta = /^\/pedidos\/(\d+)\/estado$/.exec(ruta);
    if (pedidoRuta && metodo === 'PATCH') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      const pedido = estado.pedidos.find((p) => String(p.id) === pedidoRuta[1]);
      if (!pedido) return error(404, 'Pedido no encontrado.');
      pedido.estado = cuerpo.estado;
      return respuesta(200, aPedidoRespuesta(pedido));
    }

    /* ---------- Mensajes ---------- */
    if (ruta === '/mensajes' && metodo === 'GET') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      return respuesta(200, estado.mensajes.slice());
    }

    if (ruta === '/mensajes' && metodo === 'POST') {
      const nuevo = {
        id: estado.siguienteMensaje++,
        nombre: cuerpo.nombre,
        correo: cuerpo.correo,
        mensaje: cuerpo.mensaje,
        estado: 'Nuevo',
        fecha: '1-12-2026, 10:00:00',
        fechaISO: new Date().toISOString(),
        usuario: cuerpo.usuario || '',
      };
      estado.mensajes.push(nuevo);
      return respuesta(201, nuevo);
    }

    const mensajeRuta = /^\/mensajes\/(\d+)\/estado$/.exec(ruta);
    if (mensajeRuta && metodo === 'PATCH') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      const mensaje = estado.mensajes.find((m) => String(m.id) === mensajeRuta[1]);
      if (!mensaje) return error(404, 'Mensaje no encontrado.');
      mensaje.estado = cuerpo.estado;
      return respuesta(200, mensaje);
    }

    const mensajeBorrar = /^\/mensajes\/(\d+)$/.exec(ruta);
    if (mensajeBorrar && metodo === 'DELETE') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      estado.mensajes = estado.mensajes.filter((m) => String(m.id) !== mensajeBorrar[1]);
      return respuesta(204);
    }

    /* ---------- Alertas ---------- */
    if (ruta === '/alertas' && metodo === 'GET') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      return respuesta(200, estado.alertas.slice());
    }

    if (ruta === '/alertas' && metodo === 'POST') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      const producto = buscarProducto(cuerpo.productoId);
      if (!producto) return error(404, 'Producto no encontrado.');
      const alerta = {
        id: estado.siguienteAlerta++,
        productoId: producto.id,
        producto: producto.nombre,
        stock: producto.stock,
        stockCritico: producto.stockCritico,
        vendedor: cuerpo.vendedor || '',
        estado: 'pendiente',
        fecha: '1-12-2026, 10:00:00',
        fechaISO: new Date().toISOString(),
      };
      estado.alertas.push(alerta);
      return respuesta(201, alerta);
    }

    const alertaRuta = /^\/alertas\/(\d+)\/revisada$/.exec(ruta);
    if (alertaRuta && metodo === 'PATCH') {
      if (!puedeGestionar(usuario)) return error(403, 'No autorizado.');
      const alerta = estado.alertas.find((a) => String(a.id) === alertaRuta[1]);
      if (!alerta) return error(404, 'Alerta no encontrada.');
      alerta.estado = 'revisada';
      return respuesta(200, alerta);
    }

    /* ---------- Reportes ---------- */
    if (ruta === '/reportes/ventas' && metodo === 'GET') {
      if (!esAdmin(usuario)) return error(403, 'No autorizado.');
      const porProducto = {};
      let total = 0;
      let unidades = 0;
      estado.pedidos.forEach((pedido) => {
        total += pedido.total;
        pedido.items.forEach((item) => {
          const clave = String(item.productoId);
          if (!porProducto[clave]) {
            porProducto[clave] = {
              id: item.productoId,
              nombre: item.nombre,
              unidades: 0,
              ingreso: 0,
            };
          }
          porProducto[clave].unidades += item.cantidad;
          porProducto[clave].ingreso += item.subtotal;
          unidades += item.cantidad;
        });
      });
      return respuesta(200, {
        pedidos: estado.pedidos.length,
        total,
        unidades,
        ticket: estado.pedidos.length ? total / estado.pedidos.length : 0,
        filas: Object.values(porProducto),
      });
    }

    return error(404, 'Ruta no implementada en la API falsa: ' + metodo + ' ' + ruta);
  }

  window.fetch = (url, opcionesPeticion) => responder(url, opcionesPeticion);

  return {
    estado,
    idProducto,
    restaurar() {
      window.fetch = fetchOriginal;
    },
  };
}
