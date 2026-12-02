# Cumplimiento de la rúbrica — Chascone Café

Documento de apoyo para la exposición. Relaciona cada criterio de la rúbrica con
la evidencia concreta en el proyecto.

- **EV3 (backend, API, JWT e integración):** ver la sección
  [Rúbrica EV3](#rúbrica-ev3-100-puntos) y el detalle completo en
  [`docs/EV3.md`](EV3.md).
- **EV2 (frontend React):** se conserva al final como referencia del trabajo
  previo, actualizada a 37 pruebas.

---

## Rúbrica EV3 (100 puntos)

| # | Criterio | Pts | Estado | Evidencia principal |
| --- | --- | :---: | --- | --- |
| 1 | Backend con base de datos y modelos | 8 | Cumplido | Spring Boot + JPA, 7 entidades, relaciones, `DataInitializer`, H2/PostgreSQL |
| 2 | API REST CRUD documentada con Swagger | 8 | Cumplido | 7 controladores, CRUD completo, springdoc OpenAPI 3 y Swagger UI |
| 3 | Integración con el frontend | 6 | Cumplido | `src/api/cliente.js`, `TiendaContexto.jsx`, mapeos y llamadas async |
| 4 | Autenticación JWT y roles | 6 | Cumplido | `JwtService`, `JwtAuthenticationFilter`, `SecurityConfig`, BCrypt, 3 roles |
| 5 | Sesión persistente en el frontend | 6 | Cumplido | Token en `localStorage`, restauración con `/auth/me`, logout |
| 6 | Restricciones de acceso | 6 | Cumplido | Matriz de permisos en backend, UI condicionada, respuestas 401/403 |
| 7 | Explicaciones y documentación | 60 | Cumplido | `docs/EV3.md`, `docs/API.md`, `README.md`, este documento, Swagger y demo |

**Total:** 100/100.

### 1. Backend con base de datos y modelos (8)

- **Stack:** Spring Boot 4.2.0, Spring Data JPA, Hibernate, Java 21.
- **Entidades:** `Usuario`, `Rol`, `Producto`, `Pedido`, `DetallePedido`,
  `MensajeContacto`, `AlertaStock`.
- **Relaciones:** `Usuario N:M Rol` (tabla `usuario_roles`) y
  `Pedido 1:N DetallePedido` (cascade + orphanRemoval).
- **Base de datos:** H2 en archivo por defecto (`./data/chascone.mv.db`) y
  perfil `postgres` con `docker-compose.yml`.
- **Datos iniciales:** 3 roles, 3 usuarios demo y 15 productos
  (`DataInitializer`, idempotente).

### 2. API REST CRUD documentada con Swagger (8)

- Controladores: `AuthController`, `ProductoController`, `PedidoController`,
  `UsuarioController`, `MensajeController`, `AlertaController`,
  `ReporteController`.
- CRUD completo de productos, usuarios, pedidos, mensajes y alertas; reportes de
  ventas por periodo.
- Anotaciones `@Tag`, `@Operation` y `@SecurityRequirement(name = "bearerAuth")`.
- Swagger UI: `http://localhost:4040/swagger-ui.html`; OpenAPI:
  `http://localhost:4040/v3/api-docs`.
- Ejemplos en [`docs/API.md`](API.md).

### 3. Integración con el frontend (6)

- `src/api/cliente.js`: URL base, token JWT, `ErrorApi`, `normalizarProducto`,
  `normalizarPedido` y objeto `api` con todos los endpoints.
- `src/contexto/TiendaContexto.jsx`: carga el catálogo público, restaura la
  sesión, ejecuta login/registro/logout, carrito local y CRUD async.
- Mapeos: `urlImagen ↔ img`, IDs de producto como `String`, ítems de pedido al
  formato histórico.
- Las páginas `Login`, `Registro`, `Contacto`, `Carrito` y `Admin` usan llamadas
  async con mensajes de error del servidor.

### 4. Autenticación JWT y roles (6)

- `JwtService`: genera el token con `subject=correo`, `claim roles` y expiración
  de 10 días; valida firma y expiración.
- `JwtAuthenticationFilter`: lee `Authorization: Bearer`, autentica en el
  `SecurityContext` y deja pasar sin autenticar si el token es inválido.
- `SecurityConfig`: sesión `STATELESS`, CSRF desactivado, CORS, reglas por
  ruta/rol y respuestas JSON `401`/`403`.
- Contraseñas con `BCryptPasswordEncoder`.
- Roles: `ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE`.

### 5. Sesión persistente en el frontend (6)

- El login guarda el token en `localStorage` (`chasonneToken`) y una copia de la
  sesión (`chasonneSesion`).
- Al montar, el contexto llama a `GET /api/auth/me` y reconstruye la sesión desde
  el servidor.
- Token inválido o vencido: se descarta y la app continúa como invitado.
- `cerrarSesion` borra token, sesión y datos operativos del estado.

### 6. Restricciones de acceso (6)

- Backend: matriz de permisos en `SecurityConfig` (público, autenticado,
  Admin/Vendedor, solo Admin).
- Frontend: `Layout` muestra **Panel** solo a Administrador/Vendedor; `Admin`
  oculta Reportes, Alertas y usuarios a los vendedores.
- Defensa en profundidad: aunque se fuerce una acción en la UI, el backend
  responde `403`.
- Verificado con peticiones reales: `401` sin token y `403` con rol insuficiente.

### 7. Explicaciones y documentación (60)

| Documento | Contenido |
| --- | --- |
| [`docs/EV3.md`](EV3.md) | Arquitectura, modelo de datos, JWT/roles, endpoints, flujos, reglas, pruebas, demo y mapa de rúbrica |
| [`docs/API.md`](API.md) | Ejemplos de petición/respuesta por endpoint |
| [`README.md`](../README.md) | Puesta en marcha full-stack, roles, pruebas y estructura |
| [`docs/RUBRICA.md`](RUBRICA.md) | Este documento |
| Swagger UI | Documentación interactiva de la API |
| Demo guiada | Guion de 10–15 minutos en `docs/EV3.md` |

Todo en **Markdown** (sin Word).

---

## Rúbrica EV2 (frontend React) — referencia

| # | Criterio | Puntaje | Estado | Evidencia principal |
| --- | --- | --- | --- | --- |
| 1 | Proyecto con framework JavaScript, estructura sólida y funcionalidades completas | 10 | Cumplido | Vite 5 + React 18, `src/` por capas, 11 rutas |
| 2 | Componentes React con props, estados y diseño responsivo | 10 | Cumplido | `useState`, `useMemo`, `useCallback`, contexto, Bootstrap 5 |
| 3 | 10 pruebas bien estructuradas | 12 | Superado (37) | `tests/` con 8 suites y 37 casos |
| 4 | Entorno de pruebas, mocks, análisis y cobertura | 8 | Cumplido | `karma.conf.cjs`, mocks en `tests/ayudas/`, cobertura y umbrales |
| 5 | Exposición del diseño y construcción frontend | 15 | Preparado | `README.md` + `docs/EV3.md` + demo |
| 6 | Proceso de desarrollo de componentes y responsive | 20 | Cumplido | Flujo datos → contexto → componentes y navbar colapsable |
| 7 | Demostración de 10 pruebas con Jasmine y Karma | 15 | Cumplido (37) | `npm.cmd run test` + `coverage/index.html` |
| 8 | Explicación del proceso de testeo unitario | 10 | Preparado | Sección de pruebas del README y guion |

### Pruebas unitarias (37)

| Suite | Casos | Qué verifica |
| --- | --- | --- |
| `tests/datos/usuarios.spec.js` | 8 | RUN módulo 11, dominios, contraseña, edad, región/comuna, roles |
| `tests/datos/productos.spec.js` | 4 | Búsqueda sin acentos, filtro, orden, códigos, stock |
| `tests/datos/tienda.spec.js` | 4 | Carrito, reporte de ventas, CSV, mensajes |
| `tests/datos/blog.spec.js` | 2 | Búsqueda y filtro de artículos |
| `tests/contexto/TiendaContexto.spec.jsx` | 11 | Catálogo API, pedido/stock, sesión JWT, restauración, CRUD, alertas, mensajes, usuarios, 403 |
| `tests/componentes/Productos.spec.jsx` | 2 | 15 tarjetas, filtro en vivo, agregar al carrito |
| `tests/componentes/Carrito.spec.jsx` | 3 | Estado vacío, cantidades y total, finalizar compra |
| `tests/componentes/Layout.spec.jsx` | 3 | Menú móvil, sesión JWT, cierre de sesión |

Resultado: **37 de 37 pruebas exitosas**. Cobertura: sentencias **76,4 %**,
ramas **59,02 %**, funciones **80,86 %**, líneas **80,18 %** (umbrales
70/50/75/75).

### Entorno y mocks

- **Karma 6 + Jasmine 4** como runner y framework de aserción.
- **webpack 5 + Babel** para compilar JSX y módulos ESM en las pruebas.
- **`tests/ayudas/apiFalsa.js`**: API en memoria con JWT y roles.
- **`tests/ayudas/almacenFalso.js`**: `localStorage` en memoria.
- **`tests/ayudas/descarga.js`**: intercepta la descarga de CSV.
- **`tests/ayudas/esperar.js`**: espera basada en `act` para Karma.
- Spies de Jasmine sobre `alert` y `confirm`.

### Guion de exposición frontend (referencia)

1. **Contexto:** tienda migrada a full-stack; React consume una API Spring Boot.
2. **Estructura:** `api → contexto → componentes/páginas`.
3. **Componentes y estado:** buscador con `useMemo`, menú móvil con `useState`.
4. **Demo:** carrito, pedido (stock baja), login y panel.
5. **Pruebas:** `npm.cmd run test`, cobertura y una prueba de 403.
6. **Cierre:** mocks, umbrales y limitaciones.

---

## Limitaciones y mejoras

- El backend no tiene pruebas automatizadas propias (se verificó funcionalmente).
- El token se guarda en `localStorage`; en producción conviene evaluar cookies
  `HttpOnly` y refresh tokens.
- `jwt.secret` está en el repositorio con fines académicos; debe externalizarse.
- La verificación E2E fue manual en navegador; falta automatizarla con
  Playwright/Cypress.
- La cobertura del frontend cubre los módulos cargados por las pruebas;
  `Admin.jsx` se valida funcionalmente.
