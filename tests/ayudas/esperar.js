/* Utilidad de espera para Karma + Jasmine.
   En este entorno el waitFor de Testing Library no espera a las promesas que
   actualizan el estado de React, por lo que se usa act() para vaciar la cola de
   microtareas y se reintenta la condición hasta que se cumpla. */

import { act } from '@testing-library/react';

export async function esperarHasta(condicion, opciones = {}) {
  const intentos = opciones.intentos || 50;
  let ultimoError = null;

  for (let i = 0; i < intentos; i += 1) {
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 0));
    });

    try {
      condicion();
      return;
    } catch (error) {
      ultimoError = error;
    }
  }

  throw ultimoError || new Error('La condición no se cumplió a tiempo.');
}

export async function esperarApi() {
  await act(async () => {
    await new Promise((resolver) => setTimeout(resolver, 0));
    await new Promise((resolver) => setTimeout(resolver, 0));
  });
}
