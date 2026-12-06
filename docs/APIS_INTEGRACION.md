# Documento de APIs e Integración — Chascone Café

**Versión:** 2.0 · **Evaluación:** Examen Final Transversal (EFT)
**Fecha:** diciembre de 2026

Este documento describe la API REST del backend, la forma en que el frontend
React se integra con ella, el modelo de datos y los flujos de extremo a extremo.

---

## 1. Arquitectura de integración

```text
┌────────────────────────────┐        HTTP + JSON        ┌──────────────────────────────┐
│  Frontend React (5173)     │  ───────────────────────► │  Backend Spring Boot (4040)  │
│                            │   Authorization: Bearer   │                              │
│  src/api/cliente.js        │ ◄─────────────────────── │  controller → service →      │
│  src/contexto/             │        JWT + roles        │  repository → JPA            │
│  TiendaContexto.jsx        │                           │                              │
└────────────────────────────┘                           └──────────────┬───────────────┘
                                                                        │ JDBC
                                                          ┌─────────────▼─────────────┐
                                                          │ Base de datos             │
                                                          │ H2 archivo / PostgreSQL   │
                                                          └───────────────────────────┘
```

- **Frontend:** React 18 + Vite 5 + React Router 7, JavaScript, Bootstrap 5.
- **Backend:** Spring Boot 4.2.0, Spring Security, Spring Data JPA, JJWT 0.13,
  springdoc OpenAPI 3.
- **Comunicación:** REST/JSON sobre HTTP.
- **Autenticación:** JWT en el header `Authorization: Bearer <token>`.
- **Base de datos:** H2 en archivo (por defecto) o PostgreSQL (perfil
  `postgres`).

---

## 2. Versionado de la API

| Ruta | Estado | Uso |
| --- | --- | --- |
| `/api/v1/**` | **Oficial** | Documentada en Swagger y usada por el frontend. |
| `/api/**` | Alias legado | Se mantiene por compatibilidad con documentación y clientes anteriores. |

Configuración relevante:

```properties
springdoc.paths-to-match=/api/v1/**
```

Swagger UI: `http://localhost:4040/swagger-ui.html`
OpenAPI JSON: `http://localhost:4040/v3/api-docs`

---

## 3. Autenticación y seguridad

### 3.1 Flujo de login

```text
1. POST /api/v1/auth/login { correo, password }
       │
       ▼
2. AuthService → AuthenticationManager → DaoAuthenticationProvider
       │  (BCryptPasswordEncoder compara el hash)
       ▼
3. JwtService.generarToken(UserDetails)
       │  subject = correo, claim roles = [ROLE_...], exp = 10 días
       ▼
4. Respuesta { token, nombre, correo, roles, usuario }
       │
       ▼
5. Frontend guarda el token en localStorage ("chasonneToken")
       │
       ▼
6. Cada petición protegida envía Authorization: Bearer <token>
       │
       ▼
7. JwtAuthenticationFilter valida el token y llena el SecurityContext
       │
       ▼
8. SecurityConfig autoriza según ruta y rol
```

### 3.2 Renovación de token

```text
Frontend detecta 401 o restaura la sesión
        │
        ▼
POST /api/v1/auth/refresh  (Authorization: Bearer <token vigente>)
        │
        ▼
AuthService.renovarToken() → JwtService.generarToken()
        │
        ▼
{ token nuevo, usuario, roles }
        │
        ▼
guardarToken() y reintento único de la petición original
```

- El refresh exige un token **vigente**; un token vencido o alterado no se puede
  renovar y la sesión se cierra.
- Varias peticiones que reciben `401` al mismo tiempo comparten una sola llamada
  de refresh (cola en `cliente.js`).
- El método `JwtService.esTokenValido` captura `JwtException` y devuelve `false`
  ante tokens vencidos o alterados, en lugar de lanzar una excepción.

### 3.3 Roles

| Backend (`roles`) | Backend (`rol`) | Frontend (`sesion.rol`) |
| --- | --- | --- |
| `ROLE_ADMIN` | `Administrador` | `Administrador` |
| `ROLE_VENDEDOR` | `Vendedor` | `Vendedor` |
| `ROLE_CLIENTE` | `Cliente` | `Cliente` |

### 3.4 Matriz de permisos

| Método y ruta | Público | Cliente | Vendedor | Admin |
| --- | :---: | :---: | :---: | :---: |
| `POST /api/v1/auth/login` | ✅ | — | — | — |
| `POST /api/v1/auth/register` | ✅ | — | — | — |
| `POST /api/v1/auth/refresh` | — | ✅ | ✅ | ✅ |
| `GET /api/v1/auth/me` | — | ✅ | ✅ | ✅ |
| `GET /api/v1/productos` y `/{id}` | ✅ | ✅ | ✅ | ✅ |
| `POST /api/v1/productos` | — | — | ✅ | ✅ |
| `PUT /api/v1/productos/{id}` | — | — | ✅ | ✅ |
| `DELETE /api/v1/productos/{id}` | — | — | — | ✅ |
| `POST /api/v1/pedidos` | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/pedidos` | — | — | ✅ | ✅ |
| `GET /api/v1/pedidos/mis-pedidos` | — | ✅ | ✅ | ✅ |
| `GET /api/v1/pedidos/{id}` | — | — | ✅ | ✅ |
| `PATCH /api/v1/pedidos/{id}/estado` | — | — | ✅ | ✅ |
| `DELETE /api/v1/pedidos/{id}` | — | — | ✅ | ✅ |
| `/api/v1/usuarios/**` | — | — | — | ✅ |
| `POST /api/v1/mensajes` | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/mensajes`, `PATCH /{id}/estado`, `DELETE /{id}` | — | — | ✅ | ✅ |
| `/api/v1/alertas/**` | — | — | ✅ | ✅ |
| `GET /api/v1/reportes/ventas` | — | — | — | ✅ |

---

## 4. Catálogo de endpoints

### 4.1 Autenticación

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | Público | Crea un cliente y devuelve JWT. |
| POST | `/api/v1/auth/login` | Público | Valida credenciales y devuelve JWT. |
| POST | `/api/v1/auth/refresh` | Autenticado | Renueva el JWT. |
| GET | `/api/v1/auth/me` | Autenticado | Devuelve el usuario del token. |

### 4.2 Productos

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/v1/productos` | Público |
| GET | `/api/v1/productos/{id}` | Público |
| POST | `/api/v1/productos` | Admin / Vendedor |
| PUT | `/api/v1/productos/{id}` | Admin / Vendedor |
| DELETE | `/api/v1/productos/{id}` | Solo Admin |

### 4.3 Pedidos

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/v1/pedidos` | Público |
| GET | `/api/v1/pedidos` | Admin / Vendedor |
| GET | `/api/v1/pedidos/mis-pedidos` | Autenticado |
| GET | `/api/v1/pedidos/{id}` | Admin / Vendedor |
| PATCH | `/api/v1/pedidos/{id}/estado` | Admin / Vendedor |
| DELETE | `/api/v1/pedidos/{id}` | Admin / Vendedor |

### 4.4 Usuarios

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/v1/usuarios` | Solo Admin |
| GET | `/api/v1/usuarios/{id}` | Solo Admin |
| POST | `/api/v1/usuarios` | Solo Admin |
| PUT | `/api/v1/usuarios/{id}` | Solo Admin |
| PATCH | `/api/v1/usuarios/{id}/rol` | Solo Admin |
| DELETE | `/api/v1/usuarios/{id}` | Solo Admin |

### 4.5 Mensajes

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/v1/mensajes` | Público |
| GET | `/api/v1/mensajes` | Admin / Vendedor |
| PATCH | `/api/v1/mensajes/{id}/estado` | Admin / Vendedor |
| DELETE | `/api/v1/mensajes/{id}` | Admin / Vendedor |

### 4.6 Alertas de stock

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/v1/alertas` | Admin / Vendedor |
| POST | `/api/v1/alertas` | Admin / Vendedor |
| PATCH | `/api/v1/alertas/{id}/revisada` | Admin / Vendedor |
| DELETE | `/api/v1/alertas/{id}` | Admin / Vendedor |

### 4.7 Reportes

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/v1/reportes/ventas?periodo=todo\|7\|30` | Solo Admin |

---

## 5. Ejemplos de integración

### 5.1 Login

```http
POST /api/v1/auth/login HTTP/1.1
Content-Type: application/json

{ "correo": "admin@duoc.cl", "password": "admin123" }
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "nombre": "Administrador Chascone Café",
  "correo": "admin@duoc.cl",
  "roles": ["ROLE_ADMIN"],
  "usuario": {
    "id": 1,
    "run": "11.111.111-1",
    "correo": "admin@duoc.cl",
    "rol": "Administrador",
    "roles": ["ROLE_ADMIN"]
  }
}
```

### 5.2 Petición autenticada

```http
GET /api/v1/auth/me HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

### 5.3 Crear un pedido

```http
POST /api/v1/pedidos HTTP/1.1
Content-Type: application/json

{
  "cliente": "Ana Pérez Soto",
  "correoCliente": "ana@gmail.com",
  "items": [
    { "productoId": 1, "cantidad": 2 },
    { "productoId": 6, "cantidad": 1 }
  ]
}
```

El servidor valida stock, descuenta unidades, recalcula el total y genera una
alerta si el stock queda crítico.

### 5.4 Renovar el token

```http
POST /api/v1/auth/refresh HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

```json
{ "token": "eyJhbGciOiJIUzI1NiJ9...", "usuario": { "correo": "admin@duoc.cl" } }
```

---

## 6. Cliente HTTP del frontend

Archivo: `src/api/cliente.js`.

```js
export const API_URL =
  (typeof window !== 'undefined' && window.__CHASCONE_API__) ||
  'http://localhost:4040/api/v1';

export const CLAVE_TOKEN = 'chasonneToken';
```

Responsabilidades:

- Agregar `Content-Type: application/json` y `Authorization: Bearer <token>`.
- Parsear la respuesta y lanzar `ErrorApi` con el mensaje del backend.
- **Renovar el token** ante un `401` y reintentar una vez.
- Convertir `urlImagen → img` y `id → String` (`normalizarProducto`).
- Convertir los ítems del pedido al formato del frontend
  (`normalizarPedido`).
- Agrupar las llamadas en el objeto `api`: `auth`, `productos`, `usuarios`,
  `pedidos`, `mensajes`, `alertas`, `reportes`.

### 6.1 Objeto `api` (resumen)

```js
api.auth.login(correo, password)
api.auth.registro(datos)
api.auth.me()
api.auth.refresh()

api.productos.listar()
api.productos.obtener(id)
api.productos.crear(datos)
api.productos.actualizar(id, datos)
api.productos.eliminar(id)

api.pedidos.listar()
api.pedidos.misPedidos()
api.pedidos.crear(datos)
api.pedidos.cambiarEstado(id, estado)
api.pedidos.eliminar(id)

api.usuarios.listar()
api.usuarios.crear(datos)
api.usuarios.actualizar(id, datos)
api.usuarios.cambiarRol(id, rol)
api.usuarios.eliminar(id)

api.mensajes.listar()
api.mensajes.crear(datos)
api.mensajes.cambiarEstado(id, estado)
api.mensajes.eliminar(id)

api.alertas.listar()
api.alertas.crear(datos)
api.alertas.marcarRevisada(id)
api.alertas.eliminar(id)

api.reportes.ventas(periodo)
```

### 6.2 Contexto global

`src/contexto/TiendaContexto.jsx`:

- Carga el catálogo público al montar.
- Restaura el carrito desde `localStorage`.
- Si hay token, llama a `/auth/me` y reconstruye la sesión.
- Carga datos según el rol (pedidos, mensajes, alertas y usuarios si es admin).
- Renueva el token de forma silenciosa.
- Expone acciones async para login, registro, CRUD, pedidos y mensajes.

---

## 7. Flujos de extremo a extremo

### 7.1 Catálogo público

```text
Productos.jsx → useTienda().productos
TiendaContexto → api.productos.listar() → GET /api/v1/productos
              → lista.map(normalizarProducto) → setProductos
```

### 7.2 Finalizar pedido

```text
Carrito.jsx → finalizarPedido()
  → POST /api/v1/pedidos { cliente, correoCliente, items:[{productoId, cantidad}] }
  → PedidoService.crear()  (@Transactional)
      1. Valida que el pedido tenga items.
      2. Busca cada producto y valida cantidad > 0 y stock suficiente.
      3. Copia nombre/precio en DetallePedido y calcula subtotal y total.
      4. Descuenta stock.
      5. Guarda el pedido.
      6. Si el stock quedó ≤ stock crítico, crea AlertaStock ("pendiente").
  ← PedidoResponse { codigo, total, items }
Frontend: vacía el carrito, recarga productos y pedidos, muestra alerta.
```

### 7.3 Panel administrativo

```text
Admin.jsx → guardarProducto/eliminarProducto → /api/v1/productos...
         → guardarUsuario/cambiarRol/eliminarUsuario → /api/v1/usuarios...
         → avisarFaltaStock → /api/v1/alertas
         → marcarMensaje/borrarMensaje → /api/v1/mensajes...
         → reporte → /api/v1/reportes/ventas?periodo=...
```

### 7.4 Restauración de sesión

```text
App monta → TiendaContexto
  → hayToken() ? api.auth.me() : invitado
  → si el token es válido: renovarTokenSilencioso() + cargarDatosOperacion(rol)
  → si falla: borrarToken() y continuar como invitado
```

---

## 8. Manejo de errores

Formato uniforme:

```json
{
  "estado": 400,
  "mensaje": "Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com.",
  "fecha": "2026-12-01T10:30:00-03:00"
}
```

| Excepción | HTTP |
| --- | --- |
| `RecursoNoEncontradoException` | `404` |
| `IllegalArgumentException` | `400` |
| `AuthenticationException` | `401` |
| `MethodArgumentNotValidException` | `400` |
| Acceso denegado | `403` |
| Otra | `500` |

| Código | Significado |
| --- | --- |
| `200` | Operación exitosa |
| `201` | Recurso creado |
| `204` | Eliminado sin contenido |
| `400` | Datos inválidos o regla de negocio |
| `401` | Falta token o credenciales incorrectas |
| `403` | Autenticado sin el rol requerido |
| `404` | Recurso no encontrado |
| `500` | Error inesperado del servidor |

---

## 9. CORS

El backend acepta peticiones del frontend en desarrollo y preview:

```text
http://localhost:5173, http://127.0.0.1:5173,
http://localhost:4173, http://127.0.0.1:4173
```

Métodos permitidos: `GET, POST, PUT, PATCH, DELETE, OPTIONS`.
Cabeceras permitidas: `Authorization, Content-Type`.

---

## 10. Modelo de datos

| Entidad | Campos principales | Relaciones |
| --- | --- | --- |
| `Usuario` | `id`, `run`, `nombre`, `apellidoPaterno`, `apellidoMaterno`, `correo`, `password`, `fechaNacimiento`, `region`, `comuna`, `direccion` | N:M con `Rol` (`usuario_roles`) |
| `Rol` | `id`, `nombre` | N:M con `Usuario` |
| `Producto` | `id`, `codigo`, `nombre`, `categoria`, `descripcion`, `precio`, `stock`, `stockCritico`, `urlImagen`, `altImagen` | Referenciado por pedidos y alertas |
| `Pedido` | `id`, `codigo`, `fecha`, `fechaISO`, `cliente`, `correoCliente`, `total`, `estado` | 1:N con `DetallePedido` |
| `DetallePedido` | `id`, `productoId`, `nombreProducto`, `precioUnitario`, `cantidad`, `subtotal` | N:1 con `Pedido` |
| `MensajeContacto` | `id`, `nombre`, `correo`, `mensaje`, `estado`, `fecha`, `fechaISO`, `usuario` | Independiente |
| `AlertaStock` | `id`, `productoId`, `producto`, `stock`, `stockCritico`, `vendedor`, `estado` | Referencia lógica a producto |

```text
usuarios ──< usuario_roles >── roles
productos
pedidos ──< pedido_items        (1:N, cascade)
mensajes                         (independiente)
alertas_stock                    (referencia producto_id sin FK)
```

---

## 11. Configuración del entorno

### Backend (`application.properties`)

```properties
server.port=4040
spring.datasource.url=jdbc:h2:file:./data/chascone;MODE=PostgreSQL;...
spring.jpa.hibernate.ddl-auto=update
jwt.secret=...
jwt.expiration=864000000
springdoc.paths-to-match=/api/v1/**
```

### Frontend

```html
<script>window.__CHASCONE_API__ = 'http://localhost:4040/api/v1';</script>
```

También se puede definir `VITE_API_URL` si se adapta el cliente.

---

## 12. Verificación de la integración

| Verificación | Comando / URL | Resultado |
| --- | --- | --- |
| Catálogo | `GET http://localhost:4040/api/v1/productos` | 15 productos |
| Swagger | `http://localhost:4040/swagger-ui.html` | Solo `/api/v1/**` |
| OpenAPI | `http://localhost:4040/v3/api-docs` | 20 rutas |
| Login | `POST /api/v1/auth/login` | `200` + JWT |
| Refresh | `POST /api/v1/auth/refresh` | Token nuevo |
| Sin token | `GET /api/v1/usuarios` | `401` |
| Rol insuficiente | `GET /api/v1/usuarios` con vendedor | `403` |
| Pedido | `POST /api/v1/pedidos` | `201` + stock descontado |
| Frontend | `npm.cmd run build` | `dist/` generado |
| Pruebas | `npm.cmd test` + `mvnw test` | 37 + 19 exitosas |

---

## 13. Documentos relacionados

- [`docs/API.md`](API.md): ejemplos detallados de petición y respuesta.
- [`docs/ERS.md`](ERS.md): requisitos y modelo de datos.
- [`docs/MANUAL_USUARIO.md`](MANUAL_USUARIO.md): manual con pantallazos.
- [`docs/COBERTURA_TESTING.md`](COBERTURA_TESTING.md): estrategia y cobertura.
- [`docs/RUBRICA.md`](RUBRICA.md): cumplimiento de la pauta EFT.
- Swagger UI: `http://localhost:4040/swagger-ui.html`.
