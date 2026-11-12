/* Mock de localStorage para aislar cada prueba.
   Evita depender del almacenamiento real del navegador y permite
   precargar datos (productos, usuarios, sesión) antes de renderizar. */

export function crearAlmacenFalso(inicial = {}) {
  const datos = new Map(
    Object.entries(inicial).map(([clave, valor]) => [
      clave,
      typeof valor === 'string' ? valor : JSON.stringify(valor),
    ]),
  );

  const almacen = {
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => {
      datos.set(clave, String(valor));
    },
    removeItem: (clave) => {
      datos.delete(clave);
    },
    clear: () => datos.clear(),
    key: (indice) => Array.from(datos.keys())[indice] ?? null,
  };

  Object.defineProperty(almacen, 'length', { get: () => datos.size });
  return almacen;
}

/* Instala el mock y devuelve una función para restaurar el localStorage real.
   Uso:
     let falso;
     beforeEach(() => { falso = instalarAlmacenFalso({ ... }); });
     afterEach(() => falso.restaurar()); */
export function instalarAlmacenFalso(inicial = {}) {
  const almacen = crearAlmacenFalso(inicial);
  const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');

  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    get: () => almacen,
  });

  return {
    almacen,
    getItem: (clave) => almacen.getItem(clave),
    setItem: (clave, valor) => almacen.setItem(clave, valor),
    restaurar: () => {
      if (descriptor) {
        Object.defineProperty(window, 'localStorage', descriptor);
      } else {
        delete window.localStorage;
      }
    },
  };
}
