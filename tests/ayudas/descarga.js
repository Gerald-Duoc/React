/* Mock de la descarga de archivos: intercepta URL.createObjectURL y el clic
   del enlace para capturar el Blob generado, sin descargar nada realmente. */

export function capturarDescarga() {
  const capturado = { blob: null, nombre: null };

  spyOn(URL, 'createObjectURL').and.callFake((blob) => {
    capturado.blob = blob;
    return 'blob:prueba';
  });
  spyOn(URL, 'revokeObjectURL');

  spyOn(HTMLAnchorElement.prototype, 'click').and.callFake(function clicFalso() {
    capturado.nombre = this.download;
  });

  return capturado;
}
