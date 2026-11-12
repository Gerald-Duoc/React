# Chascone Café — versión React

Tienda de café migrada desde el sitio estático original (`trabajo-full-stack`) a una SPA con **React 18 + Vite 5 + React Router 7**. Conserva el catálogo, el carrito, los pedidos, el registro/login, el panel administrativo, el blog, el contacto y las exportaciones CSV, sin backend: todos los datos se guardan en `localStorage`.

## Requisitos

- Node.js 20 o superior (probado con Node 24).
- npm 9 o superior.

> En PowerShell, si `npm` falla por la política de ejecución de scripts, usa `npm.cmd` (por ejemplo `npm.cmd run dev`).

## Instalación y ejecución

```bash
cd C:\react\chascone-cafe
npm install
npm run dev
```

Vite abre automáticamente `http://localhost:5173`.

### Compilar para producción

```bash
npm run build
npm run preview
```

El resultado queda en `dist/`. Como se usa `BrowserRouter`, el servidor de producción debe redirigir cualquier ruta desconocida a `index.html` (fallback SPA). Ejemplos:

- **Nginx:** `try_files $uri $uri/ /index.html;`
- **Netlify/Vercel:** agregar una regla de rewrite de `/*` a `/index.html`.
- **Apache:** `FallbackResource /index.html`.

Sin ese fallback, rutas como `/productos` o `/admin` darán 404 al recargar.

## Pruebas unitarias (Jasmine + Karma)

El proyecto incluye **33 pruebas unitarias** sobre la lógica de datos, el contexto global y los componentes React.

```bash
npm run test          # ejecución única + reporte de cobertura
npm run test:watch    # modo interactivo (se re-ejecuta al guardar)
```

- **Runner:** Karma 6 con Jasmine 4.
- **Compilación de las pruebas:** webpack 5 + Babel (JSX y módulos ESM).
- **Cobertura:** `babel-plugin-istanbul` + `karma-coverage` → reporte HTML en `coverage/index.html` y `coverage/lcov.info`.
- **Navegador:** Chrome o Edge en modo headless; la configuración detecta cuál está instalado.
- **Umbrales mínimos:** 70 % de sentencias, 50 % de ramas, 75 % de funciones y 75 % de líneas. Si la cobertura baja, `npm run test` falla.

| Suite | Archivo | Pruebas |
| --- | --- | --- |
| Validaciones de registro | `tests/datos/usuarios.spec.js` | 8 |
| Catálogo de productos | `tests/datos/productos.spec.js` | 4 |
| Carrito, reportes y CSV | `tests/datos/tienda.spec.js` | 4 |
| Blog | `tests/datos/blog.spec.js` | 2 |
| Contexto de la tienda | `tests/contexto/TiendaContexto.spec.jsx` | 7 |
| Productos (componente) | `tests/componentes/Productos.spec.jsx` | 2 |
| Carrito (componente) | `tests/componentes/Carrito.spec.jsx` | 3 |
| Layout / navbar | `tests/componentes/Layout.spec.jsx` | 3 |

**Mocks usados:**

- `tests/ayudas/almacenFalso.js`: reemplaza `localStorage` por un almacén en memoria, para aislar cada prueba y precargar datos.
- `tests/ayudas/descarga.js`: intercepta `URL.createObjectURL` y el clic del enlace para capturar el CSV sin descargarlo.
- Spies de Jasmine sobre `window.alert` y `window.confirm` para verificar mensajes sin bloquear la ejecución.

La cobertura actual es de **83 % de líneas** sobre los módulos que participan en las pruebas (datos, contexto y componentes de la tienda). El panel administrativo se validó de forma funcional en el navegador y queda fuera de la medición unitaria.

## Credenciales de administrador

| Campo | Valor |
| --- | --- |
| Correo | `admin@duoc.cl` |
| Contraseña | `admin123` |
| RUN | `11.111.111-1` |

El usuario administrador se crea automáticamente la primera vez que se abre la aplicación en un navegador.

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

## Roles

- **Administrador:** productos, usuarios, pedidos, mensajes, reportes y alertas de stock.
- **Vendedor:** productos (editar y avisar falta de stock), pedidos y mensajes.
- **Cliente:** tienda pública, carrito y contacto.

## Reglas de negocio conservadas

- RUN chileno con validación de módulo 11 y formato `12.345.678-9`.
- Correos permitidos: `@duoc.cl`, `@profesor.duoc.cl` y `@gmail.com`.
- Edad mínima de 18 años; contraseña de 6 a 20 caracteres sin espacios.
- Dirección de 5 a 100 caracteres.
- Códigos de producto por categoría: `BEB-###`, `UTI-###`, `ACC-###` (se generan automáticamente si se dejan vacíos).
- Stock descontado al finalizar el pedido y alerta cuando el stock llega al valor crítico.
- CSV con BOM UTF-8 y separador `;`.

## Datos en `localStorage`

| Clave | Contenido |
| --- | --- |
| `chasonneProductos` | Catálogo (15 productos base + cambios del panel) |
| `chasonneCarrito` | Ítems del carrito (`id`, `cantidad`) |
| `chasonnePedidos` | Pedidos finalizados |
| `chasonneUsuarios` | Usuarios registrados y roles |
| `chasonneSesion` | Sesión activa |
| `chasonneMensajes` | Mensajes del formulario de contacto |
| `chasonneAlertas` | Alertas de falta de stock |

Los datos son por navegador y no se sincronizan entre equipos. Para reiniciar la tienda a su estado inicial, borra estas claves desde las herramientas de desarrollo del navegador (Application → Local Storage) y recarga la página.

## Estructura del proyecto

```
chascone-cafe/
├─ index.html
├─ package.json
├─ vite.config.js
├─ karma.conf.cjs       # Configuración de Jasmine + Karma
├─ public/
│  ├─ fotos/            # 18 imágenes de productos (sin recomprimir)
│  └─ imagenes/         # fondo, mapa y foto de "Sobre nosotros"
├─ tests/
│  ├─ index.js          # Punto de entrada de las pruebas
│  ├─ setup.js          # Matchers de Testing Library
│  ├─ ayudas/           # Mocks de localStorage y descargas
│  ├─ datos/            # Pruebas de lógica pura
│  ├─ contexto/         # Pruebas del estado global
│  └─ componentes/      # Pruebas de componentes React
└─ src/
   ├─ main.jsx
   ├─ App.jsx           # Rutas de React Router
   ├─ estilos.css       # Paleta y responsive del sitio original
   ├─ componentes/
   │  ├─ Layout.jsx     # Navbar, footer y menú de sesión
   │  └─ ScrollAlInicio.jsx
   ├─ contexto/
   │  └─ TiendaContexto.jsx
   ├─ datos/
   │  ├─ almacen.js     # Claves, JSON, precios y rutas de imágenes
   │  ├─ productos.js   # Catálogo, códigos, filtros y orden
   │  ├─ usuarios.js    # RUN, validaciones, regiones/comunas y sesión
   │  ├─ tienda.js      # Carrito, pedidos, mensajes, reportes y CSV
   │  └─ blog.js        # Artículos del blog
   └─ paginas/
      ├─ Inicio.jsx
      ├─ Productos.jsx
      ├─ Detalle.jsx
      ├─ Carrito.jsx
      ├─ Login.jsx
      ├─ Registro.jsx
      ├─ Admin.jsx
      ├─ Blog.jsx
      ├─ Contacto.jsx
      └─ SobreNosotros.jsx
```

## Diferencias con el sitio original

- Una sola aplicación React en lugar de diez archivos HTML con scripts globales.
- Navegación sin recargas mediante React Router.
- Mismos nombres de claves de `localStorage`, por lo que los datos guardados por el sitio original pueden reutilizarse en esta versión.
- Las imágenes se copiaron sin recompresión; `public/fotos/Cappuccino.jpg` conserva su tamaño original (5.264.643 bytes).
