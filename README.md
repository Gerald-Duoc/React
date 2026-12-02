# Chascone Café — versión full-stack (React + Spring Boot)

Tienda de café migrada desde el sitio estático original (`trabajo-full-stack`) a
una arquitectura **full-stack**:

- **Frontend:** SPA con **React 18 + Vite 5 + React Router 7** (JavaScript).
- **Backend:** API REST con **Spring Boot 4.2.0 + Spring Security + JPA**.
- **Base de datos:** **H2 en archivo** (por defecto) o **PostgreSQL** (perfil
  `postgres`).
- **Seguridad:** autenticación **JWT** con roles `ROLE_ADMIN`,
  `ROLE_VENDEDOR` y `ROLE_CLIENTE`.

Conserva el catálogo, el carrito, los pedidos, el registro/login, el panel
administrativo, el blog, el contacto y las exportaciones CSV. Los datos de la
tienda viven en la base de datos del backend; en el navegador solo quedan el
**token JWT**, una copia de la **sesión** y el **carrito**.

> Documentación detallada:
> - [`docs/EV3.md`](docs/EV3.md): arquitectura, modelo de datos, JWT/roles,
>   flujos, pruebas, guion de demo y mapa de la rúbrica EV3.
> - [`docs/API.md`](docs/API.md): ejemplos de petición y respuesta por endpoint.
> - [`docs/RUBRICA.md`](docs/RUBRICA.md): cumplimiento de la rúbrica.
> - [`docs/GUIA_VERIFICACION.md`](docs/GUIA_VERIFICACION.md): checklist paso a
>   paso para comprobar el funcionamiento completo.

---

## Estructura del repositorio

```
C:\react\
├─ chascone-cafe\             # Frontend React (este proyecto)
│  ├─ src\
│  ├─ tests\
│  ├─ docs\                   # EV3.md, API.md, RUBRICA.md
│  └─ README.md
└─ chascone-cafe-backend\     # Backend Spring Boot (proyecto separado)
   ├─ src\main\java\com\chascone\cafe\
   ├─ src\main\resources\
   ├─ docker-compose.yml
   └─ pom.xml
```

---

## Requisitos

- **Node.js 20+** y npm 9+ (probado con Node 24).
- **JDK 21+** para el backend (probado con JDK 25 en
  `C:\Program Files\Java\jdk-25.0.2`).
- No hace falta instalar Maven: el backend incluye el wrapper `mvnw.cmd`.

> En PowerShell, si `npm` falla por la política de ejecución de scripts, usa
> `npm.cmd` (por ejemplo `npm.cmd run dev`).

---

## Puesta en marcha

### 1. Backend (puerto 4040)

```powershell
cd C:\react\chascone-cafe-backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
.\mvnw.cmd spring-boot:run
```

Servicios disponibles:

| Servicio | URL |
| --- | --- |
| API REST | `http://localhost:4040/api` |
| Swagger UI | `http://localhost:4040/swagger-ui.html` |
| OpenAPI JSON | `http://localhost:4040/v3/api-docs` |
| Consola H2 | `http://localhost:4040/h2-console` |

Compilar el JAR:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
.\mvnw.cmd -B -DskipTests package
java -jar target\chascone-cafe-backend-1.0.0.jar
```

### 2. Frontend (puerto 5173)

```powershell
cd C:\react\chascone-cafe
npm.cmd install
npm.cmd run dev
```

Vite abre automáticamente `http://localhost:5173`. El frontend apunta por
defecto a `http://localhost:4040/api`. Para usar otra URL, define
`window.__CHASCONE_API__` antes del script del módulo en `index.html`:

```html
<script>window.__CHASCONE_API__ = 'http://mi-servidor:4040/api';</script>
```

### 3. PostgreSQL opcional (perfil `postgres`)

```powershell
cd C:\react\chascone-cafe-backend
docker compose up -d
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=postgres
```

Credenciales del contenedor: base `chascone_db`, usuario `postgres_admin`,
contraseña `admin123`, puerto `5433`.

### Compilar el frontend para producción

```powershell
npm.cmd run build
npm.cmd run preview
```

El resultado queda en `dist/`. Como se usa `BrowserRouter`, el servidor de
producción debe redirigir cualquier ruta desconocida a `index.html` (fallback
SPA):

- **Nginx:** `try_files $uri $uri/ /index.html;`
- **Netlify/Vercel:** rewrite de `/*` a `/index.html`.
- **Apache:** `FallbackResource /index.html`.

---

## Credenciales de demostración

El backend crea estos usuarios y roles automáticamente al arrancar (solo si no
existen):

| Rol | Correo | Contraseña | RUN |
| --- | --- | --- | --- |
| Administrador | `admin@duoc.cl` | `admin123` | `11.111.111-1` |
| Vendedor | `vendedor@duoc.cl` | `vendedor123` | `22.222.222-2` |
| Cliente | `cliente@duoc.cl` | `cliente123` | `33.333.333-3` |

Las contraseñas se almacenan con **BCrypt**. El login devuelve un **JWT** que el
frontend guarda en `localStorage` y envía como `Authorization: Bearer <token>`.

---

## Rutas de la aplicación

| Ruta | Pantalla |
| --- | --- |
| `/` | Inicio |
| `/productos` | Catálogo con búsqueda, categoría y orden por precio |
| `/productos/:id` | Detalle del producto |
| `/carrito` | Carrito y finalización de pedido |
| `/login` | Iniciar sesión |
| `/registro` | Crear cuenta |
| `/admin` | Panel administrativo (Administrador y Vendedor) |
| `/blog` | Blog con buscador, filtro y vista de artículo |
| `/contacto` | Formulario de contacto |
| `/sobre-nosotros` | Información del equipo |
| `*` | Página no encontrada |

---

## Roles y permisos

| Acción | Cliente | Vendedor | Administrador |
| --- | :---: | :---: | :---: |
| Catálogo y detalle | ✅ | ✅ | ✅ |
| Carrito y crear pedido | ✅ | ✅ | ✅ |
| Ver sus propios pedidos | ✅ | ✅ | ✅ |
| Ver todos los pedidos | — | ✅ | ✅ |
| Crear/editar productos | — | ✅ | ✅ |
| Eliminar productos | — | — | ✅ |
| CRUD de usuarios y roles | — | — | ✅ |
| Mensajes y alertas de stock | — | ✅ | ✅ |
| Reportes de ventas | — | — | ✅ |

La seguridad real está en el **backend** (`SecurityConfig`). La interfaz oculta
las secciones no permitidas, y si se intenta una acción sin permiso el servidor
responde `403`.

---

## API REST (resumen)

| Recurso | Endpoints principales |
| --- | --- |
| Autenticación | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Productos | `GET /api/productos`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| Pedidos | `GET /api/pedidos`, `GET /mis-pedidos`, `GET /{id}`, `POST`, `PATCH /{id}/estado`, `DELETE /{id}` |
| Usuarios | `GET /api/usuarios`, `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/rol`, `DELETE /{id}` |
| Mensajes | `GET /api/mensajes`, `POST`, `PATCH /{id}/estado`, `DELETE /{id}` |
| Alertas | `GET /api/alertas`, `POST`, `PATCH /{id}/revisada`, `DELETE /{id}` |
| Reportes | `GET /api/reportes/ventas?periodo=todo\|7\|30` |

Todos los endpoints están documentados e interactivos en **Swagger UI**
(`http://localhost:4040/swagger-ui.html`). Ejemplos en
[`docs/API.md`](docs/API.md).

---

## Pruebas unitarias del frontend (Jasmine + Karma)

El proyecto incluye **37 pruebas unitarias** sobre la lógica de datos, el
contexto global y los componentes React, adaptadas a la API.

```powershell
npm.cmd run test          # ejecución única + reporte de cobertura
npm.cmd run test:watch    # modo interactivo
```

- **Runner:** Karma 6 con Jasmine 4.
- **Compilación de las pruebas:** webpack 5 + Babel (JSX y módulos ESM).
- **Cobertura:** `babel-plugin-istanbul` + `karma-coverage` → reporte HTML en
  `coverage/index.html` y `coverage/lcov.info`.
- **Navegador:** Chrome o Edge en modo headless (la configuración detecta cuál
  está instalado).
- **Umbrales mínimos:** 70 % sentencias, 50 % ramas, 75 % funciones y 75 % líneas.

| Suite | Archivo | Pruebas |
| --- | --- | --- |
| Validaciones de registro | `tests/datos/usuarios.spec.js` | 8 |
| Catálogo de productos | `tests/datos/productos.spec.js` | 4 |
| Carrito, reportes y CSV | `tests/datos/tienda.spec.js` | 4 |
| Blog | `tests/datos/blog.spec.js` | 2 |
| Contexto de la tienda | `tests/contexto/TiendaContexto.spec.jsx` | 11 |
| Productos (componente) | `tests/componentes/Productos.spec.jsx` | 2 |
| Carrito (componente) | `tests/componentes/Carrito.spec.jsx` | 3 |
| Layout / navbar | `tests/componentes/Layout.spec.jsx` | 3 |

Resultado actual: **37/37 SUCCESS**. Cobertura: sentencias **76,4 %**, ramas
**59,02 %**, funciones **80,86 %**, líneas **80,18 %**.

### Mocks

- `tests/ayudas/apiFalsa.js`: reemplaza `window.fetch` por una API en memoria que
  imita al backend (JWT, roles, stock, CRUD, reportes).
- `tests/ayudas/almacenFalso.js`: `localStorage` en memoria.
- `tests/ayudas/descarga.js`: intercepta la descarga de CSV.
- `tests/ayudas/esperar.js`: helpers de espera basados en `act` para Karma.
- Spies de Jasmine sobre `window.alert` y `window.confirm`.

---

## Reglas de negocio

Se validan en el **backend** (fuente de verdad) y también en el frontend:

- RUN chileno con validación de módulo 11 y formato `12.345.678-9`.
- Correos permitidos: `@duoc.cl`, `@profesor.duoc.cl` y `@gmail.com`.
- Edad mínima de 18 años; contraseña de 6 a 20 caracteres sin espacios.
- Dirección de al menos 5 caracteres.
- Códigos de producto por categoría: `BEB-###`, `UTI-###`, `ACC-###`
  (se generan automáticamente si se dejan vacíos).
- El pedido descuenta stock, recalcula el total y genera una alerta cuando el
  stock llega al nivel crítico.
- No se permite eliminar al último administrador ni al usuario en sesión.
- CSV con BOM UTF-8 y separador `;`.

---

## Datos en el navegador

| Clave | Contenido |
| --- | --- |
| `chasonneToken` | JWT devuelto por el backend |
| `chasonneSesion` | Copia de la sesión para arranque rápido (se revalida con `/auth/me`) |
| `chasonneCarrito` | Ítems del carrito (`id`, `cantidad`) |

El catálogo, los pedidos, los usuarios, los mensajes, las alertas y los reportes
ya **no** se guardan en el navegador: se consultan a la API.

---

## Estructura del frontend

```
chascone-cafe/
├─ index.html
├─ package.json
├─ vite.config.js
├─ karma.conf.cjs          # Configuración de Jasmine + Karma
├─ public/
│  ├─ fotos/               # Imágenes de productos (sin recomprimir)
│  └─ imagenes/            # Fondo, mapa y foto de "Sobre nosotros"
├─ docs/
│  ├─ EV3.md               # Documentación de la entrega EV3
│  ├─ API.md               # Ejemplos de la API
│  └─ RUBRICA.md           # Cumplimiento de la rúbrica
├─ tests/
│  ├─ ayudas/              # API falsa, localStorage, descargas y esperas
│  ├─ datos/               # Pruebas de lógica pura
│  ├─ contexto/            # Pruebas del estado global
│  └─ componentes/         # Pruebas de componentes React
└─ src/
   ├─ main.jsx
   ├─ App.jsx              # Rutas de React Router
   ├─ api/
   │  └─ cliente.js        # Cliente HTTP, JWT y mapeos backend → frontend
   ├─ contexto/
   │  └─ TiendaContexto.jsx
   ├─ datos/               # Utilidades de catálogo, usuarios, carrito y blog
   ├─ componentes/
   └─ paginas/
```

---

## Notas

- Los datos iniciales (roles, usuarios demo y 15 productos) se cargan con
  `DataInitializer` solo si la base está vacía.
- Para reiniciar la base H2: detener el backend y borrar la carpeta `data/` del
  backend.
- Las imágenes del catálogo se copiaron sin recompresión;
  `public/fotos/Cappuccino.jpg` conserva su tamaño original.
- El backend vive en una carpeta separada y sin repositorio Git propio; el
  repositorio original `trabajo-full-stack` no se modifica.
