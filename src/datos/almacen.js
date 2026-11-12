/* Claves y utilidades de persistencia compartidas.
   Se mantienen los mismos nombres usados por el sitio original para que los
   datos guardados en el navegador sigan siendo compatibles. */

export const CLAVES = {
  productos: 'chasonneProductos',
  carrito: 'chasonneCarrito',
  pedidos: 'chasonnePedidos',
  usuarios: 'chasonneUsuarios',
  sesion: 'chasonneSesion',
  alertas: 'chasonneAlertas',
  mensajes: 'chasonneMensajes',
};

export function leerJSON(clave, defecto) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave));
    return datos === null || datos === undefined ? defecto : datos;
  } catch (e) {
    return defecto;
  }
}

export function guardarJSON(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

export function formatearPrecio(valor) {
  return '$' + Number(valor || 0).toLocaleString('es-CL');
}

export function normalizarTexto(texto) {
  return String(texto == null ? '' : texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** Convierte la ruta guardada (fotos/...) en una URL servida desde /public. */
export function rutaImagen(ruta) {
  const valor = String(ruta || '').trim();
  if (valor === '') return '/fotos/Espresso.webp';
  if (/^(https?:)?\/\//i.test(valor) || valor.startsWith('data:')) return valor;
  return '/' + valor.replace(/^\/+/, '');
}
