import { CLAVES, guardarJSON, leerJSON, normalizarTexto } from './almacen.js';

export const PREFIJOS_CODIGO = { Bebidas: 'BEB', Utensilios: 'UTI', Accesorios: 'ACC' };

export const PRODUCTOS_BASE = [
  { id: 'espresso', nombre: 'Espresso', categoria: 'Bebidas', descripcion: 'Café corto e intenso, base de todos los demás', precio: 1500, stock: 100, stockCritico: 10, img: 'fotos/Espresso.webp' },
  { id: 'cafe-americano', nombre: 'Café Americano', categoria: 'Bebidas', descripcion: 'Espresso diluido en agua caliente, más suave y largo', precio: 1800, stock: 100, stockCritico: 10, img: 'fotos/Cafe americano.jpg' },
  { id: 'cafe-con-leche', nombre: 'Café con Leche', categoria: 'Bebidas', descripcion: 'Espresso con leche caliente al vapor', precio: 2200, stock: 100, stockCritico: 10, img: 'fotos/Café con Leche.jpg' },
  { id: 'cappuccino', nombre: 'Cappuccino', categoria: 'Bebidas', descripcion: 'Espresso con leche vaporizada y espuma, espolvoreado con canela/cacao', precio: 2500, stock: 100, stockCritico: 10, img: 'fotos/Cappuccino.jpg' },
  { id: 'cortado', nombre: 'Cortado', categoria: 'Bebidas', descripcion: 'Espresso con una pequeña cantidad de leche tibia', precio: 2000, stock: 100, stockCritico: 10, img: 'fotos/Cortado.jpg' },
  { id: 'prensa-francesa', nombre: 'Prensa Francesa 500 ml', categoria: 'Utensilios', descripcion: 'Infusión de café de inmersión con émbolo, para 3 a 4 tazas', precio: 9990, stock: 15, stockCritico: 3, img: 'fotos/Prensa Francesa 500 ml.webp' },
  { id: 'cafetera-moka', nombre: 'Cafetera Moka 6 tazas', categoria: 'Utensilios', descripcion: 'Cafetera de acero inoxidable para café al estilo italiano', precio: 14990, stock: 15, stockCritico: 3, img: 'fotos/Cafetera Moka 6 tazas.webp' },
  { id: 'cafetera-goteo', nombre: 'Cafetera de Goteo/Verter', categoria: 'Utensilios', descripcion: 'Set para preparar café por vertido manual (soporte + goteo)', precio: 12990, stock: 15, stockCritico: 3, img: 'fotos/Cafetera de Goteo.webp' },
  { id: 'molinillo', nombre: 'Molinillo de Café Manual', categoria: 'Utensilios', descripcion: 'Molino de manivela con muelas de acero', precio: 19990, stock: 15, stockCritico: 3, img: 'fotos/Molinillo de Café Manual.jpg' },
  { id: 'jarra-leche', nombre: 'Jarra de Leche (vaporera)', categoria: 'Utensilios', descripcion: 'Jarra de acero inoxidable 600 ml para espumar leche', precio: 7990, stock: 15, stockCritico: 3, img: 'fotos/Jarra de Leche (vaporera).jpg' },
  { id: 'tetera-ganso', nombre: 'Tetera de Cuello de Ganso', categoria: 'Utensilios', descripcion: 'Tetera con pico preciso para vertido controlado', precio: 15990, stock: 15, stockCritico: 3, img: 'fotos/Tetera de Cuello de Ganso.webp' },
  { id: 'termometro', nombre: 'Termómetro de Cocina', categoria: 'Utensilios', descripcion: 'Para controlar la temperatura del agua y la leche', precio: 4990, stock: 15, stockCritico: 3, img: 'fotos/Termómetro de Cocina.jpg' },
  { id: 'balanza', nombre: 'Balanza de Café', categoria: 'Utensilios', descripcion: 'Balanza de precisión con temporizador para dosificar', precio: 13990, stock: 15, stockCritico: 3, img: 'fotos/Balanza de Café.jpg' },
  { id: 'filtros-v60', nombre: 'Filtros de Papel V60 (40 uds)', categoria: 'Utensilios', descripcion: 'Filtros cónicos para método de vertido', precio: 3490, stock: 15, stockCritico: 3, img: 'fotos/Filtros de Papel V60 (40 uds).jpg' },
  { id: 'taza-ceramica', nombre: 'Taza de Cerámica 250 ml', categoria: 'Accesorios', descripcion: 'Taza clásica para espresso y filtrado', precio: 4990, stock: 15, stockCritico: 3, img: 'fotos/Taza de Cerámica 250 ml.webp' },
];

export function prefijoCodigoProducto(categoria) {
  return PREFIJOS_CODIGO[categoria] || 'PRO';
}

export function generarCodigoProducto(categoria, lista, exceptoId) {
  const prefijo = prefijoCodigoProducto(categoria);
  const usados = (lista || [])
    .filter((producto) => producto.id !== exceptoId)
    .map((producto) => String(producto.codigo || '').toUpperCase());

  let numero = 1;
  while (usados.indexOf(prefijo + '-' + String(numero).padStart(3, '0')) !== -1) {
    numero++;
  }
  return prefijo + '-' + String(numero).padStart(3, '0');
}

export function codigoProductoValido(codigo) {
  return /^[A-Z]{3}-\d{3}$/.test(String(codigo || '').trim().toUpperCase());
}

export function codigoProductoExiste(codigo, lista, exceptoId) {
  const buscado = String(codigo || '').trim().toUpperCase();
  if (buscado === '') return false;
  return (lista || []).some(
    (producto) =>
      producto.id !== exceptoId && String(producto.codigo || '').toUpperCase() === buscado,
  );
}

export function obtenerProductoPorCodigo(codigo, lista) {
  const buscado = String(codigo || '').trim().toUpperCase();
  return (
    (lista || []).find(
      (producto) => String(producto.codigo || '').toUpperCase() === buscado,
    ) || null
  );
}

/** Lee el catálogo persistido y completa los códigos faltantes. */
export function obtenerProductosPersistidos() {
  let lista = null;
  const datos = leerJSON(CLAVES.productos, null);
  if (Array.isArray(datos)) lista = datos;

  let cambios = lista === null;
  if (cambios) {
    lista = PRODUCTOS_BASE.map((producto) => ({ ...producto }));
  }

  lista.forEach((producto) => {
    if (!producto.codigo) {
      producto.codigo = generarCodigoProducto(producto.categoria, lista);
      cambios = true;
    }
  });

  if (cambios) guardarJSON(CLAVES.productos, lista);
  return lista;
}

export function guardarProductosPersistidos(lista) {
  guardarJSON(CLAVES.productos, lista);
}

export function filtrarProductos(lista, texto, categoria) {
  const busqueda = normalizarTexto(texto).trim();
  return lista.filter((producto) => {
    const coincideCategoria =
      !categoria || categoria === 'Todas' || producto.categoria === categoria;
    const coincideTexto =
      busqueda === '' ||
      normalizarTexto(producto.nombre).indexOf(busqueda) !== -1 ||
      normalizarTexto(producto.descripcion).indexOf(busqueda) !== -1;
    return coincideCategoria && coincideTexto;
  });
}

export function ordenarPorPrecio(lista, sentido) {
  const copia = lista.slice();
  if (sentido === 'asc') {
    copia.sort((a, b) => Number(a.precio) - Number(b.precio));
  } else if (sentido === 'desc') {
    copia.sort((a, b) => Number(b.precio) - Number(a.precio));
  }
  return copia;
}

export function obtenerCategorias(lista) {
  const categorias = [];
  lista.forEach((producto) => {
    if (producto.categoria && categorias.indexOf(producto.categoria) === -1) {
      categorias.push(producto.categoria);
    }
  });
  return categorias.sort();
}

export function estaAgotado(producto) {
  return Number(producto && producto.stock) <= 0;
}

export function stockBajo(producto) {
  const stock = Number(producto && producto.stock);
  const critico = Number(producto && producto.stockCritico);
  return stock > 0 && stock <= critico;
}
