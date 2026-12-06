# Cumplimiento de la rúbrica EFT — Chascone Café

**Evaluación:** Examen Final Transversal (EFT) — DSY1104 Desarrollo Fullstack II
**Ponderación:** 40 % encargo (informe) + 60 % presentación = **100 puntos**
**Fecha:** diciembre de 2026

Este documento relaciona cada indicador de la pauta EFT con la evidencia
concreta en el proyecto. La numeración y los pesos son los del instrumento
oficial: 8 indicadores de **encargo** (IE…1) y 8 de **presentación** (IE…2).

> Documentos de apoyo:
> [`ERS.md`](ERS.md) · [`MANUAL_USUARIO.md`](MANUAL_USUARIO.md) ·
> [`COBERTURA_TESTING.md`](COBERTURA_TESTING.md) · [`API.md`](API.md) ·
> [`APIS_INTEGRACION.md`](APIS_INTEGRACION.md) ·
> [`GUIA_VERIFICACION.md`](GUIA_VERIFICACION.md) · [`EV3.md`](EV3.md)

---

## 1. Resumen de puntaje

### 1.1 Encargo — 40 %

| Código | Indicador | Peso | Estado | Evidencia principal |
| --- | --- | :---: | :---: | --- |
| IE1.1.1 | Crea contenido web con estructura y etiquetado HTML actual y estilos CSS actuales | 4 % | Cumplido | SPA React, `index.html` semántico, Bootstrap 5 y `src/estilos.css` |
| IE1.2.1 | Valida los formularios con etiquetas asociadas, autocompletar y sugerencias en JS | 4 % | Cumplido | `Login.jsx`, `Registro.jsx`, `Contacto.jsx`, `validaciones.js` |
| IE1.3.1 | Aplica operaciones en un repositorio de trabajo colaborativo | 5 % | Cumplido | Repos públicos frontend/backend, commits, ramas y `push` |
| IE2.1.1 | Incorpora frontend JS con responsividad para páginas web | 6 % | Cumplido | React 18 + Vite, Bootstrap 5, navbar colapsable y grillas |
| IE2.3.1 | Implementa testeo con pruebas unitarias de FRONT-END | 5 % | Cumplido | 37 pruebas Jasmine + Karma, cobertura sobre umbrales |
| IE3.1.1 | Crea aplicación web con framework backend y base de datos | 6 % | Cumplido | Spring Boot 4.2, JPA, H2/PostgreSQL, 7 entidades |
| IE3.2.1 | Integra backend y frontend vía REST con CRUD | 6 % | Cumplido | `src/api/cliente.js`, `TiendaContexto`, 20 rutas `/api/v1` |
| IE3.3.1 | Establece acceso con autenticación segura y restricción por usuario | 4 % | Cumplido | JWT + BCrypt, roles, `SecurityConfig`, refresh y 401/403 |
| | **Total encargo** | **40 %** | | |

### 1.2 Presentación — 60 %

| Código | Indicador | Peso | Estado | Evidencia para exponer |
| --- | --- | :---: | :---: | --- |
| IE1.1.2 | Explica la creación de contenido web con HTML/CSS actuales | 5 % | Preparado | Recorrido por `App.jsx`, `Layout.jsx`, `estilos.css` y pantallazos |
| IE1.2.2 | Describe cómo validó los formularios en JS | 7 % | Preparado | Demo de errores en Registro/Contacto y reglas en `validaciones.js` |
| IE1.3.2 | Muestra las operaciones en el repositorio colaborativo | 7 % | Preparado | `git log`, `git branch`, GitHub de frontend y backend |
| IE2.1.2 | Argumenta la incorporación del frontend JS responsivo | 9 % | Preparado | Demo responsive y explicación de componentes/estado |
| IE2.3.2 | Explica la implementación del proceso de testeo | 7 % | Preparado | `npm.cmd test`, `coverage/index.html` y `COBERTURA_TESTING.md` |
| IE3.1.2 | Expone la aplicación web con framework backend y BD | 10 % | Preparado | Demo de API, Swagger, H2 y modelo de datos |
| IE3.2.2 | Argumenta la integración REST entre backend y frontend | 9 % | Preparado | Flujo carrito → pedido → stock y panel administrativo |
| IE3.3.2 | Muestra el acceso seguro y las restricciones por rol | 8 % | Preparado | Login de los 3 roles, 401/403 y refresh de JWT |
| | **Total presentación** | **60 %** | | |

**Total:** 100 %.

---

## 2. Evidencias por indicador de encargo

### IE1.1.1 — Contenido web, HTML y CSS actuales (4 %)

- **HTML5 semántico:** `index.html` con `lang="es"`, `meta viewport`,
  `meta description` y título; componentes con `header`, `nav`, `main`,
  `section`, `article`, `footer`.
- **Etiquetado accesible:** `aria-label`, `aria-expanded`, `aria-controls`,
  `aria-describedby`, `alt` en imágenes y `label for` en formularios.
- **CSS actual:** Bootstrap 5 por CDN + hoja propia `src/estilos.css` con
  variables CSS, gradientes, tarjetas, sombras y transiciones.
- **Verificación:** `docs/img/01-inicio.png` a `docs/img/14-admin-alertas.png`.

### IE1.2.1 — Validación de formularios en JS (4 %)

- **Etiquetas asociadas:** cada campo tiene `label htmlFor` y `id`.
- **Autocompletar:** `autoComplete="email"`, `"current-password"`,
  `"new-password"`, `"name"`, `"bday"`, `"address-level1"`,
  `"address-level2"`, `"street-address"`.
- **Sugerencias y ayudas:** `aria-describedby` enlaza el campo con el texto de
  ayuda (`form-text`).
- **Restricciones HTML5:** `required`, `type`, `minLength`, `maxLength`,
  `pattern`, `inputMode`.
- **Validación JS:** `src/datos/validaciones.js` valida RUN (módulo 11), correo
  permitido, edad ≥ 18, contraseña 6–20 sin espacios, nombres y dirección.
- **Validación servidor:** duplicada en `Validaciones.java`; el backend es la
  fuente de verdad y devuelve errores uniformes.

### IE1.3.1 — Repositorio de trabajo colaborativo (5 %)

- **Repositorios públicos:**
  - Frontend: `https://github.com/Gerald-Duoc/React.git`
  - Backend: `https://github.com/Gerald-Duoc/chascone-cafe-backend.git`
- **Operaciones aplicadas:** `clone`, `add`, `commit`, `push`, `pull`,
  `branch`, `checkout`, `merge` y revisión de `log`/`diff`/`status`.
- **Buenas prácticas:** commits descriptivos, `.gitignore` para
  `node_modules/`, `dist/`, `coverage/`, `target/` y `data/`; ramas de trabajo
  para cambios mayores.
- **Evidencia:** historial de commits en GitHub y sección 12 de este documento.

### IE2.1.1 — Frontend JS responsivo (6 %)

- **Stack:** React 18 + Vite 5 + React Router 7, JavaScript (sin TypeScript).
- **Responsividad:** Bootstrap 5; navbar `navbar-expand-lg` con botón ☰,
  grillas `row`/`col-*`, tablas con `table-responsive`.
- **Estado y componentes:** `useState`, `useMemo`, `useCallback`, contexto
  global (`TiendaContexto`) y componentes reutilizables.
- **Vistas:** inicio, catálogo, categorías, detalle, carrito, login, registro,
  panel, blog, contacto y 404.

### IE2.3.1 — Testeo unitario de frontend (5 %)

- **Herramientas:** Jasmine 4 + Karma 6 + Testing Library + webpack/Babel.
- **Resultado:** **37 de 37 pruebas exitosas** (`TOTAL: 37 SUCCESS`).
- **Cobertura:** sentencias **76,26 %**, ramas **59,16 %**, funciones
  **80,93 %**, líneas **80,11 %**; umbrales 70/50/75/75.
- **Suites:** validaciones (8), productos (4), carrito/reportes/CSV (4), blog
  (2), contexto (11), componentes Productos/Carrito/Layout (8).
- **Detalle:** [`COBERTURA_TESTING.md`](COBERTURA_TESTING.md).

### IE3.1.1 — Backend con framework y base de datos (6 %)

- **Framework:** Spring Boot 4.2.0 + Spring Security + Spring Data JPA.
- **Base de datos:** H2 en archivo por defecto (`./data/chascone.mv.db`) y
  perfil `postgres` con `docker-compose.yml`.
- **Entidades:** `Usuario`, `Rol`, `Producto`, `Pedido`, `DetallePedido`,
  `MensajeContacto`, `AlertaStock`.
- **Relaciones:** `Usuario N:M Rol` (`usuario_roles`) y `Pedido 1:N
  DetallePedido` (cascade + orphanRemoval).
- **Datos iniciales:** 3 roles, 3 usuarios demo y 15 productos
  (`DataInitializer`, idempotente).
- **Pruebas backend:** 19 pruebas JUnit 5 + Mockito (`BUILD SUCCESS`).

### IE3.2.1 — Integración REST con CRUD (6 %)

- **Cliente HTTP:** `src/api/cliente.js` con URL base
  `http://localhost:4040/api/v1`, token JWT, `ErrorApi`, normalización de
  productos/pedidos y objeto `api`.
- **Contexto:** `TiendaContexto.jsx` carga catálogo, restaura sesión, ejecuta
  login/registro/logout, carrito y CRUD asíncrono.
- **CRUD completo:** productos, usuarios, pedidos, mensajes y alertas;
  reportes de ventas y exportación CSV.
- **API documentada:** 7 controladores, 20 rutas `/api/v1/**`, Swagger UI y
  OpenAPI JSON.
- **Detalle:** [`API.md`](API.md) y [`APIS_INTEGRACION.md`](APIS_INTEGRACION.md).

### IE3.3.1 — Acceso seguro y restricciones (4 %)

- **JWT:** `JwtService` firma con `subject=correo`, claim `roles` y expiración;
  `JwtAuthenticationFilter` valida cada petición.
- **Contraseñas:** `BCryptPasswordEncoder`; nunca se devuelven en respuestas.
- **Renovación:** `POST /api/v1/auth/refresh` renueva el token vigente; el
  frontend reintenta una vez tras un `401`.
- **Roles:** `ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE`.
- **Restricciones:** `SecurityConfig` responde `401` sin token y `403` con rol
  insuficiente; la UI oculta secciones no permitidas.
- **Sesión persistente:** token en `localStorage` revalidado con `/auth/me`.

---

## 3. Guion de presentación (60 %)

Duración sugerida: **12–15 minutos**. Cada bloque indica el indicador que
evidencia.

| Min | Bloque | Qué mostrar | Indicador |
| :---: | --- | --- | --- |
| 0–1 | Contexto | Negocio, problema y alcance full-stack | — |
| 1–3 | Contenido y estilos | Inicio, navbar responsiva, `Layout.jsx`, `estilos.css` | IE1.1.2 |
| 3–4 | Formularios | Registro con errores de RUN/correo/edad; ayudas y `autocomplete` | IE1.2.2 |
| 4–5 | Repositorio | `git log --oneline`, ramas y repos en GitHub | IE1.3.2 |
| 5–7 | Frontend JS | Catálogo, búsqueda, filtro por categoría, carrito y Responsive Design Mode | IE2.1.2 |
| 7–8 | Testing | `npm.cmd test`, salida 37/37 y `coverage/index.html` | IE2.3.2 |
| 8–10 | Backend y BD | Swagger, H2, entidades y `GET /api/v1/productos` | IE3.1.2 |
| 10–12 | Integración | Compra → pedido → descuento de stock → panel y reportes | IE3.2.2 |
| 12–14 | Seguridad | Login admin/vendedor/cliente, 401/403, refresh y sesión persistente | IE3.3.2 |
| 14–15 | Cierre | Documentos, limitaciones y mejoras | — |

### Frases de apoyo

- **HTML/CSS:** “La SPA usa HTML5 semántico y Bootstrap 5; la hoja propia define
  variables, tarjetas y transiciones, y la navbar colapsa en móvil.”
- **Formularios:** “La validación ocurre en el cliente con HTML5 + JS y se repite
  en el backend; así el usuario recibe feedback inmediato y la API no confía en
  el navegador.”
- **Git:** “Trabajé con dos repos públicos, commits descriptivos, ramas y pull
  requests; el repositorio original quedó intacto.”
- **Testing:** “37 pruebas de frontend y 19 de backend cubren validaciones,
  carrito, JWT, pedidos y estado global; la cobertura supera los umbrales.”
- **Backend:** “Spring Boot con JPA y H2; el modelo tiene 7 entidades y relaciones
  N:M y 1:N.”
- **Integración:** “El frontend consume `/api/v1`; al comprar, el backend valida
  stock, recalcula el total, descuenta unidades y genera alertas.”
- **Seguridad:** “JWT con BCrypt y roles; sin token es 401, con rol insuficiente
  es 403, y el token se renueva sin pedir contraseña.”

---

## 4. Entregables EFT y ubicación

| Entregable | Ubicación |
| --- | --- |
| Enlace GitHub frontend | `https://github.com/Gerald-Duoc/React` |
| Enlace GitHub backend | `https://github.com/Gerald-Duoc/chascone-cafe-backend` |
| Frontend comprimido | `Entrega_ET/chascone-cafe-frontend.zip` |
| Backend comprimido | `Entrega_ET/chascone-cafe-backend.zip` |
| Documento ERS | [`ERS.md`](ERS.md) |
| Manual de usuario | [`MANUAL_USUARIO.md`](MANUAL_USUARIO.md) |
| Cobertura de testing | [`COBERTURA_TESTING.md`](COBERTURA_TESTING.md) |
| Documentación de APIs | [`API.md`](API.md) |
| Documento APIs e Integración | [`APIS_INTEGRACION.md`](APIS_INTEGRACION.md) |

Todos los documentos están en **Markdown**, sin archivos Word ni Excel.

---

## 5. Verificación rápida de la entrega

```powershell
# Backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
cd C:\react\chascone-cafe-backend
.\mvnw.cmd -B test          # 19 pruebas, BUILD SUCCESS

# Frontend
cd C:\react\chascone-cafe
npm.cmd test                # 37 pruebas, TOTAL: 37 SUCCESS
npm.cmd run build           # dist/ generado
```

| Verificación funcional | Resultado esperado |
| --- | --- |
| `GET http://localhost:4040/api/v1/productos` | 15 productos |
| `http://localhost:4040/swagger-ui.html` | 20 rutas `/api/v1/**` |
| Login de los 3 roles | `200` + JWT |
| `POST /api/v1/auth/refresh` | Token nuevo |
| `GET /api/v1/usuarios` sin token | `401` |
| `GET /api/v1/usuarios` con vendedor | `403` |
| Compra en `/carrito` | Pedido creado y stock descontado |
| Recarga con sesión | Sesión persistente |

Checklist detallado: [`GUIA_VERIFICACION.md`](GUIA_VERIFICACION.md).

---

## 6. Limitaciones y mejoras

- El token se guarda en `localStorage`; en producción conviene evaluar cookies
  `HttpOnly` y refresh tokens de mayor duración.
- `jwt.secret` está en el repositorio con fines académicos; debe externalizarse.
- La cobertura del backend no se mide con JaCoCo; se añadieron 19 pruebas
  unitarias y verificación funcional de la API.
- El E2E es manual; una mejora es automatizarlo con Playwright o Cypress.
- `Admin.jsx` es un componente grande; se recomienda dividirlo por pestañas.
- La pasarela de pago es simulada, acorde al alcance académico.

---

## 7. Historial de repositorios

| Repositorio | URL | Contenido |
| --- | --- | --- |
| Frontend | `https://github.com/Gerald-Duoc/React.git` | React + Vite, pruebas, docs y pantallazos |
| Backend | `https://github.com/Gerald-Duoc/chascone-cafe-backend.git` | Spring Boot, JPA, JWT y pruebas |
| Original | `trabajo-full-stack` | Sitio estático de referencia, sin modificaciones |

Operaciones evidenciables en la exposición:

```powershell
git log --oneline --graph --decorate -15
git branch -a
git status
git remote -v
```
