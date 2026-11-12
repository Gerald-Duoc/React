import {
  agregarMensajeContacto,
  calcularReporte,
  cambiarEstadoMensaje,
  cantidadMensajesNuevos,
  contarItems,
  exportarMensajesCSV,
  exportarReporteCSV,
  guardarCarrito,
  leerMensajes,
  obtenerCarrito,
} from '../../src/datos/tienda.js';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';
import { capturarDescarga } from '../ayudas/descarga.js';

describe('Carrito, reportes y exportaciones', () => {
  let falso;

  beforeEach(() => {
    falso = instalarAlmacenFalso();
  });

  afterEach(() => {
    falso.restaurar();
  });

  it('guarda el carrito y cuenta las unidades totales', () => {
    guardarCarrito([
      { id: 'espresso', cantidad: 2 },
      { id: 'cortado', cantidad: 3 },
    ]);

    expect(obtenerCarrito()).toEqual([
      { id: 'espresso', cantidad: 2 },
      { id: 'cortado', cantidad: 3 },
    ]);
    expect(contarItems(obtenerCarrito())).toBe(5);
    expect(contarItems([])).toBe(0);
    expect(contarItems(undefined)).toBe(0);
  });

  it('calcula el reporte de ventas agrupado por producto', () => {
    const pedidos = [
      {
        total: 3000,
        items: [{ id: 'espresso', nombre: 'Espresso', precio: 1500, cantidad: 2 }],
      },
      {
        total: 4500,
        items: [
          { id: 'espresso', nombre: 'Espresso', precio: 1500, cantidad: 1 },
          { id: 'cortado', nombre: 'Cortado', precio: 3000, cantidad: 1 },
        ],
      },
    ];

    const reporte = calcularReporte(pedidos);

    expect(reporte.pedidos).toBe(2);
    expect(reporte.total).toBe(7500);
    expect(reporte.unidades).toBe(4);
    expect(reporte.ticket).toBe(3750);
    expect(reporte.filas.length).toBe(2);
    expect(reporte.filas[0].nombre).toBe('Espresso');
    expect(reporte.filas[0].unidades).toBe(3);
    expect(reporte.filas[0].ingreso).toBe(4500);
  });

  it('exporta el reporte en CSV con BOM UTF-8 y separador punto y coma', async () => {
    const descarga = capturarDescarga();
    const productos = [{ id: 'espresso', codigo: 'BEB-001' }];
    const pedidos = [
      {
        fechaISO: new Date().toISOString(),
        total: 3000,
        items: [{ id: 'espresso', nombre: 'Espresso', precio: 1500, cantidad: 2 }],
      },
    ];

    const exportado = exportarReporteCSV('todo', pedidos, productos);

    expect(exportado).toBeTrue();
    expect(descarga.nombre).toBe('reporte-ventas-todo.csv');

    // Blob.text() descarta el BOM al decodificar, por eso se revisan los bytes.
    const bytes = new Uint8Array(await descarga.blob.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);

    const texto = await descarga.blob.text();
    expect(texto).toContain('Codigo;Producto;Unidades;Ingreso');
    expect(texto).toContain('BEB-001;Espresso;2;3000');
    expect(texto).toContain('TOTAL;;2;3000');
  });

  it('exporta los mensajes de contacto con su estado y sin saltos de línea', async () => {
    agregarMensajeContacto({
      nombre: 'Ana',
      correo: 'ana@gmail.com',
      mensaje: 'Hola;\nmundo',
    });

    const mensajes = leerMensajes();
    expect(mensajes.length).toBe(1);
    expect(mensajes[0].estado).toBe('Nuevo');
    expect(cantidadMensajesNuevos(mensajes)).toBe(1);
    expect(cambiarEstadoMensaje(mensajes[0].id, 'Leído')).toBeTrue();
    expect(cantidadMensajesNuevos(leerMensajes())).toBe(0);
    expect(cambiarEstadoMensaje(mensajes[0].id, 'Inventado')).toBeFalse();

    const descarga = capturarDescarga();
    expect(exportarMensajesCSV(leerMensajes())).toBeTrue();

    const bytes = new Uint8Array(await descarga.blob.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);

    const texto = await descarga.blob.text();
    expect(texto).toContain('Fecha;Nombre;Correo;Estado;Mensaje');
    expect(texto).toContain('Ana;ana@gmail.com;Leído;Hola, mundo');
  });
});
