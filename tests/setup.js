/* Configuración global de Jasmine: agrega los matchers de Testing Library
   (toBeInTheDocument, toHaveTextContent, etc.). */
import jasmineDom from '@testing-library/jasmine-dom';

// El paquete es CommonJS: según el bundler, el objeto de matchers llega
// directamente o dentro de .default.
const matchers = jasmineDom.default || jasmineDom;

beforeAll(() => {
  jasmine.addMatchers(matchers);
});
