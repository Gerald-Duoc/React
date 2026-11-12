import { ARTICULOS, CATEGORIAS_BLOG, filtrarArticulos } from '../../src/datos/blog.js';

describe('Blog', () => {
  it('filtra artículos por texto sin distinguir mayúsculas ni acentos', () => {
    const porTexto = filtrarArticulos('ESPRESSO', 'todas');
    expect(porTexto.length).toBeGreaterThan(0);
    expect(porTexto.some((a) => a.id === 'espresso')).toBeTrue();

    expect(filtrarArticulos('preparacion', 'todas').length).toBeGreaterThan(0);
    expect(filtrarArticulos('zzz', 'todas')).toEqual([]);
    expect(filtrarArticulos('', 'todas').length).toBe(ARTICULOS.length);
  });

  it('filtra por categoría y expone las categorías disponibles', () => {
    expect(filtrarArticulos('', 'Salud').length).toBe(1);
    expect(filtrarArticulos('', 'Preparación').length).toBe(2);
    expect(filtrarArticulos('', 'Curiosidades').length).toBe(1);
    expect(filtrarArticulos('', 'Inexistente')).toEqual([]);
    expect(CATEGORIAS_BLOG).toEqual(['Salud', 'Preparación', 'Curiosidades']);
  });
});
