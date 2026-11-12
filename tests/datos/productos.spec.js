import {
  PRODUCTOS_BASE,
  estaAgotado,
  filtrarProductos,
  generarCodigoProducto,
  ordenarPorPrecio,
  stockBajo,
} from '../../src/datos/productos.js';

describe('Catálogo de productos', () => {
  it('filtra por texto sin distinguir mayúsculas ni acentos, y por categoría', () => {
    const cafes = filtrarProductos(PRODUCTOS_BASE, 'CAFE', 'Todas').map((p) => p.nombre);
    expect(cafes).toContain('Café Americano');
    expect(cafes).toContain('Café con Leche');

    const utensilios = filtrarProductos(PRODUCTOS_BASE, '', 'Utensilios');
    expect(utensilios.length).toBe(9);
    expect(utensilios.every((p) => p.categoria === 'Utensilios')).toBeTrue();

    expect(filtrarProductos(PRODUCTOS_BASE, 'moka', 'Todas').length).toBe(1);
    expect(filtrarProductos(PRODUCTOS_BASE, 'zzz', 'Todas')).toEqual([]);
  });

  it('ordena por precio de forma ascendente y descendente sin mutar la lista original', () => {
    const idsOriginales = PRODUCTOS_BASE.map((p) => p.id);

    const ascendente = ordenarPorPrecio(PRODUCTOS_BASE, 'asc');
    const descendente = ordenarPorPrecio(PRODUCTOS_BASE, 'desc');

    expect(ascendente[0].precio).toBe(1500);
    expect(ascendente[ascendente.length - 1].precio).toBe(19990);
    expect(descendente[0].precio).toBe(19990);
    expect(descendente[descendente.length - 1].precio).toBe(1500);

    expect(PRODUCTOS_BASE.map((p) => p.id)).toEqual(idsOriginales);
    expect(ordenarPorPrecio(PRODUCTOS_BASE, '')).toEqual(PRODUCTOS_BASE);
  });

  it('genera códigos consecutivos por categoría y respeta el producto excluido', () => {
    expect(generarCodigoProducto('Bebidas', [])).toBe('BEB-001');
    expect(generarCodigoProducto('Accesorios', [])).toBe('ACC-001');
    expect(generarCodigoProducto('Otros', [])).toBe('PRO-001');

    const lista = [
      { id: 'a', categoria: 'Bebidas', codigo: 'BEB-001' },
      { id: 'b', categoria: 'Bebidas', codigo: 'BEB-002' },
    ];

    expect(generarCodigoProducto('Bebidas', lista)).toBe('BEB-003');
    expect(generarCodigoProducto('Bebidas', lista, 'a')).toBe('BEB-001');
  });

  it('detecta productos agotados y con stock bajo', () => {
    expect(estaAgotado({ stock: 0 })).toBeTrue();
    expect(estaAgotado({ stock: 5 })).toBeFalse();
    expect(estaAgotado(null)).toBeTrue();

    expect(stockBajo({ stock: 2, stockCritico: 3 })).toBeTrue();
    expect(stockBajo({ stock: 3, stockCritico: 3 })).toBeTrue();
    expect(stockBajo({ stock: 10, stockCritico: 3 })).toBeFalse();
    expect(stockBajo({ stock: 0, stockCritico: 3 })).toBeFalse();
  });
});
