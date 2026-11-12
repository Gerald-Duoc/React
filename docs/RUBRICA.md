# Cumplimiento de la rúbrica — Chascone Café (React)

Documento de apoyo para la exposición. Relaciona cada criterio de la rúbrica con la evidencia concreta en el proyecto.

## Resumen

| # | Criterio | Puntaje | Estado | Evidencia principal |
| --- | --- | --- | --- | --- |
| 1 | Proyecto con framework JavaScript, estructura sólida y funcionalidades completas | 10 | Cumplido | Vite 5 + React 18, `src/` por capas, 11 rutas y todas las funciones del sitio original |
| 2 | Componentes React con props, estados y diseño responsivo | 10 | Cumplido | `useState`, `useMemo`, `useCallback`, contexto, Bootstrap 5 y `src/estilos.css` |
| 3 | 10 pruebas bien estructuradas que verifican lógica y comportamiento | 12 | Superado (33) | `tests/` con 8 suites y 33 casos |
| 4 | Entorno de pruebas, mocks, análisis y cobertura | 8 | Cumplido | `karma.conf.cjs`, mocks en `tests/ayudas/`, cobertura 83 % de líneas y umbrales |
| 5 | Exposición del diseño y construcción frontend | 15 | Preparado | Este documento + `README.md` + demo guiada |
| 6 | Proceso de desarrollo de componentes y responsive | 20 | Cumplido | Flujo datos → contexto → componentes, componentes reutilizables y navbar colapsable |
| 7 | Demostración de 10 pruebas con Jasmine y Karma | 15 | Cumplido (33) | `npm run test` + reporte `coverage/index.html` |
| 8 | Explicación del proceso de testeo unitario | 10 | Preparado | Sección "Pruebas unitarias" del README + guion de abajo |

## 1. Framework y estructura

- **Stack:** React 18 + Vite 5 + React Router 7, JavaScript (sin TypeScript).
- **Separación por capas:**
  - `src/datos/`: reglas de negocio puras (productos, usuarios, carrito, blog).
  - `src/contexto/`: estado global y acciones (`TiendaContexto.jsx`).
  - `src/componentes/`: piezas reutilizables (`Layout`, `ScrollAlInicio`).
  - `src/paginas/`: una pantalla por ruta.
- **Funcionalidades:** catálogo, filtros, detalle, carrito, pedidos, login, registro, panel administrativo con roles, blog, contacto, alertas de stock y exportaciones CSV.

## 2. Componentes, props y estados

- Estados locales: `useState` en `Productos` (buscador, categoría, orden), `Carrito`, `Login`, `Registro`, `Admin` y `Layout` (menú móvil).
- Estados derivados: `useMemo` para filtros y totales; `useCallback` para acciones estables.
- Props: `Layout` recibe `children` vía `Outlet`; las páginas consumen el contexto con `useTienda()`.
- Diseño responsivo: grillas de Bootstrap (`col-sm-6 col-lg-4`), navbar colapsable y media queries en `src/estilos.css`.

## 3. Pruebas unitarias (33 casos)

| Suite | Casos | Qué verifica |
| --- | --- | --- |
| `tests/datos/usuarios.spec.js` | 8 | RUN módulo 11, dominios permitidos, contraseña, edad, región/comuna, roles, registro y sesión |
| `tests/datos/productos.spec.js` | 4 | Búsqueda sin acentos, filtro por categoría, orden sin mutar, códigos por categoría, stock |
| `tests/datos/tienda.spec.js` | 4 | Carrito, reporte de ventas, CSV con BOM y `;`, mensajes y estados |
| `tests/datos/blog.spec.js` | 2 | Búsqueda y filtro de artículos |
| `tests/contexto/TiendaContexto.spec.jsx` | 7 | Finalizar pedido y stock, límite de stock, sesión, CRUD de productos, alertas, mensajes, usuarios |
| `tests/componentes/Productos.spec.jsx` | 2 | Render de 15 tarjetas, filtro en vivo, agregar al carrito |
| `tests/componentes/Carrito.spec.jsx` | 3 | Estado vacío, cantidades y total, finalizar compra |
| `tests/componentes/Layout.spec.jsx` | 3 | Menú móvil, enlaces según rol, cierre de sesión |

Resultado: **33 de 33 pruebas exitosas**.

## 4. Entorno, mocks y cobertura

- **Karma 6 + Jasmine 4** como runner y framework de aserción.
- **webpack 5 + Babel** para compilar JSX y módulos ESM dentro de las pruebas.
- **Mocks:**
  - `tests/ayudas/almacenFalso.js`: `localStorage` en memoria; permite precargar datos y aislar cada caso.
  - `tests/ayudas/descarga.js`: intercepta `URL.createObjectURL` y el clic del enlace para capturar el CSV.
  - Spies de Jasmine sobre `alert` y `confirm`.
- **Cobertura:** `babel-plugin-istanbul` + `karma-coverage`; reporte HTML en `coverage/index.html` y `lcov.info`.
- **Umbrales** en `karma.conf.cjs`: 70 % sentencias, 50 % ramas, 75 % funciones, 75 % líneas. Si baja, la tarea falla.

Cobertura medida:

| Métrica | Resultado |
| --- | --- |
| Sentencias | 79 % |
| Ramas | 62 % |
| Funciones | 85 % |
| Líneas | 83 % |

## 5. Guion de exposición (10–12 minutos)

1. **Contexto (1 min):** tienda de café migrada de HTML/JS a React; misma funcionalidad y datos en `localStorage`.
2. **Estructura (2 min):** mostrar el árbol de `src/` y explicar el flujo `datos → contexto → páginas`.
3. **Componentes y estado (2 min):** abrir `Productos.jsx` y mostrar cómo el buscador filtra con `useMemo`; abrir `Layout.jsx` y mostrar el menú móvil con `useState`.
4. **Demo funcional (2 min):** agregar al carrito, finalizar pedido (stock baja), iniciar sesión como admin y mostrar el panel.
5. **Pruebas (3 min):** ejecutar `npm run test`, mostrar la salida y abrir `coverage/index.html`; explicar tres casos: RUN módulo 11, finalizar pedido y filtro de productos.
6. **Cierre (1 min):** mocks, umbrales de cobertura y limitaciones (el panel se validó funcionalmente, no con pruebas unitarias).

## 6. Pruebas recomendadas para explicar en vivo

### a) Validación del RUN (lógica pura)

`tests/datos/usuarios.spec.js` → `calcula el dígito verificador del RUN con módulo 11`.
Muestra que `calcularDv('12345678')` es `'5'` y que `runValido('12345678-9')` es falso. No necesita navegador ni DOM: prueba una regla de negocio aislada.

### b) Finalizar pedido (contexto + persistencia)

`tests/contexto/TiendaContexto.spec.jsx` → `finaliza el pedido, descuenta el stock y vacía el carrito`.
Renderiza el proveedor con `renderHook`, agrega un producto, finaliza y verifica tres cosas: stock 100 → 99, pedido guardado y carrito vacío.

### c) Filtro de productos (componente)

`tests/componentes/Productos.spec.jsx` → `muestra los 15 productos del catálogo y filtra por nombre`.
Renderiza el componente real dentro de `MemoryRouter` y `TiendaProveedor`, escribe "moka" en el buscador y comprueba que queda una sola tarjeta.

## 7. Limitaciones y mejoras

- El panel administrativo (`Admin.jsx`) no tiene pruebas unitarias: se validó manualmente en el navegador. Añadirlo requeriría pruebas de integración con sesión de administrador.
- La cobertura se calcula solo sobre los módulos cargados por las pruebas; por eso el reporte no incluye `Admin.jsx` ni las páginas no importadas.
- No hay pruebas end-to-end (E2E) con Playwright o Cypress; sería el siguiente paso para cubrir flujos completos.
