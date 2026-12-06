# EV3/EFT — Backend, base de datos, API REST y seguridad JWT

Documento de la **Evaluación 3 y del Examen Final Transversal (EFT)** de
**Chascone Café**. Describe la arquitectura completa (frontend React + backend
Spring Boot + base de datos), el modelo de datos, la API REST versionada en
`/api/v1` y documentada con Swagger, la autenticación JWT con renovación y
roles, y la integración con el frontend, incluyendo la sesión persistente y las
restricciones de acceso.

> Este documento complementa `README.md` (puesta en marcha) y
> [`docs/RUBRICA.md`](RUBRICA.md) (mapa de los 16 indicadores EFT). Los ejemplos
> de peticiones y respuestas están en [`docs/API.md`](API.md); la estrategia de
> pruebas, en [`docs/COBERTURA_TESTING.md`](COBERTURA_TESTING.md).

---

## 1. Resumen de la entrega

| Componente | Tecnología | Ubicación |
| --- | --- | --- |
| Frontend | React 18 + Vite 5 + React Router 7 (JavaScript) | `C:\react\chascone-cafe` |
| Backend | Spring Boot 4.2.0 + Spring Security + JPA + JWT | `C:\react\chascone-cafe-backend` |
| Base de datos | H2 en archivo (por defecto) / PostgreSQL (perfil `postgres`) | `./data/chascone.mv.db` |
| Documentación API | springdoc OpenAPI 3 + Swagger UI | `http://localhost:4040/swagger-ui.html` |
| Pruebas frontend | Jasmine 4 + Karma 6 + Testing Library | 37 pruebas, `npm run test` |
| Pruebas backend | JUnit 5 + Mockito | 19 pruebas, `mvnw.cmd -B test` |
| Documentos EFT | ERS, manual, cobertura, API e integración | `docs/ERS.md`, `docs/MANUAL_USUARIO.md`, `docs/COBERTURA_TESTING.md`, `docs/API.md`, `docs/APIS_INTEGRACION.md` |

La aplicación del frontend **ya no guarda la tienda en `localStorage`**: el
catálogo, los pedidos, los usuarios, los mensajes, las alertas y los reportes
viven en la base de datos del backend. En el navegador solo quedan el **token
JWT** (`chasonneToken`), una copia de la **sesión** para arranque rápido y el
**carrito** (estado local de compra).

---

## 2. Arquitectura general

```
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

Capas del backend (mismo orden que el Kit Seguridad):

1. **`controller`**: expone los endpoints REST y recibe/entrega DTOs.
2. **`service`**: contiene las reglas de negocio y las transacciones.
3. **`repository`**: interfaces Spring Data JPA.
4. **`model`**: entidades JPA.
5. **`security`**: JWT, filtro, `UserDetailsService`, configuración de roles/CORS.
6. **`dto`**: objetos de entrada y salida (records).
7. **`config`**: datos iniciales (`DataInitializer`) y OpenAPI.
8. **`exception`**: manejo uniforme de errores en JSON.
9. **`util`**: fechas y validaciones compartidas.

---

## 3. Tecnologías y versiones

### Backend (`pom.xml`)

| Dependencia | Versión | Para qué |
| --- | --- | --- |
| Spring Boot (parent) | 4.2.0 | Base del proyecto |
| `spring-boot-starter-data-jpa` | — | Persistencia con Hibernate |
| `spring-boot-starter-webmvc` | — | API REST |
| `spring-boot-starter-security` | — | Autenticación y autorización |
| `spring-boot-starter-validation` | — | Validación de entrada |
| `jjwt-api` / `jjwt-impl` / `jjwt-jackson` | 0.13.0 | Generación y validación de JWT |
| `springdoc-openapi-starter-webmvc-ui` | 3.2.1 | Swagger UI + OpenAPI 3 |
| H2 | — | Base de datos local en archivo |
| PostgreSQL | — | Perfil alternativo / Docker |
| Java | 21 (compilado con JDK 25) | Lenguaje |

### Frontend (`package.json`)

- React 18, React DOM 18, React Router 7, Bootstrap 5.
- Vite 5 (build), Karma 6 + Jasmine 4 + Testing Library (pruebas).
- JavaScript puro (sin TypeScript ni Next.js).

---

## 4. Estructura del backend

```
chascone-cafe-backend/
├─ pom.xml
├─ mvnw / mvnw.cmd              # Wrapper de Maven (no requiere Maven instalado)
├─ docker-compose.yml           # PostgreSQL 15 para el perfil postgres
├─ src/main/resources/
│  ├─ application.properties         # H2, JWT, puerto 4040, Swagger
│  └─ application-postgres.properties # Perfil PostgreSQL
└─ src/main/java/com/chascone/cafe/
   ├─ ChasconeCafeApplication.java
   ├─ config/
   │  ├─ DataInitializer.java     # Roles, usuarios demo y 15 productos
   │  └─ OpenApiConfig.java       # Esquema bearerAuth para Swagger
   ├─ controller/                 # Auth, Producto, Pedido, Usuario, Mensaje, Alerta, Reporte
   ├─ dto/                        # Request/Response (records)
   ├─ exception/                  # ErrorResponse + GlobalExceptionHandler
   ├─ model/                      # Usuario, Rol, Producto, Pedido, DetallePedido,
   │                              # MensajeContacto, AlertaStock
   ├─ repository/                 # 6 interfaces Spring Data JPA
   ├─ security/                   # JwtService, JwtAuthenticationFilter,
   │                              # CustomUserDetailsService, SecurityConfig
   ├─ service/                    # Auth, Usuario, Producto, Pedido, Mensaje, Alerta, Reporte
   └─ util/                       # Fechas, Validaciones
```

---

## 5. Modelo de datos

Base de datos relacional creada por Hibernate (`ddl-auto=update`). Tablas y
relaciones principales:

### 5.1 `usuarios`

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | BIGINT (PK, auto) | — |
| `nombre` | VARCHAR | Obligatorio |
| `apellido_paterno`, `apellido_materno` | VARCHAR | — |
| `correo` | VARCHAR | Único, obligatorio (login) |
| `rut` | VARCHAR | Único, obligatorio (RUN chileno) |
| `password` | VARCHAR | Hash BCrypt, `@JsonIgnore` |
| `fecha_nacimiento`, `region`, `comuna`, `direccion` | VARCHAR | Datos de perfil |
| `fecha_registro` | VARCHAR | Fecha legible |

Relación **muchos a muchos** con `roles` mediante la tabla puente
`usuario_roles(usuario_id, rol_id)` (igual que el Kit Seguridad).

### 5.2 `roles`

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | BIGINT (PK) | — |
| `nombre` | VARCHAR único | `ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE` |

### 5.3 `productos`

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | BIGINT (PK) | — |
| `codigo` | VARCHAR único | `BEB-###`, `UTI-###`, `ACC-###` |
| `nombre` | VARCHAR | Obligatorio |
| `categoria` | VARCHAR | Bebidas / Utensilios / Accesorios |
| `descripcion` | VARCHAR | — |
| `precio` | FLOAT | ≥ 0 |
| `stock` | INT | ≥ 0 |
| `stock_critico` | INT | Umbral de alerta |
| `url_imagen`, `alt_imagen` | VARCHAR | Imagen del producto |

El backend expone además el alias JSON **`img`** (además de `urlImagen`) para no
romper las pantallas React existentes (`@JsonProperty("img")`).

### 5.4 `pedidos` y `pedido_items`

`pedidos`:

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | BIGINT (PK) | — |
| `codigo` | VARCHAR único | `PED-<timestamp>` |
| `fecha`, `fecha_iso` | VARCHAR | Fecha legible e ISO |
| `cliente` | VARCHAR | Nombre o "Invitado" |
| `correo_cliente` | VARCHAR | Para "mis pedidos" |
| `total` | FLOAT | Calculado en el servidor |
| `estado` | VARCHAR | Registrado, Preparando, Enviado, Entregado… |

`pedido_items` (detalle):

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | BIGINT (PK) | — |
| `pedido_id` | BIGINT (FK) | `@ManyToOne` a `pedidos` |
| `producto_id` | BIGINT | **Sin FK**: conserva historial si se borra el producto |
| `nombre_producto` | VARCHAR | Copia del nombre al momento de la compra |
| `precio_unitario` | FLOAT | Copia del precio |
| `cantidad` | INT | — |
| `subtotal` | FLOAT | `precio × cantidad` |

Relación **uno a muchos** `Pedido → DetallePedido` con `cascade = ALL` y
`orphanRemoval = true`.

### 5.5 `mensajes`

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | BIGINT (PK) | — |
| `nombre`, `correo` | VARCHAR | Contacto |
| `mensaje` | VARCHAR(500) | Obligatorio, 10–500 caracteres |
| `estado` | VARCHAR | `Nuevo` / `Leído` |
| `fecha`, `fecha_iso` | VARCHAR | — |
| `usuario` | VARCHAR | Usuario que envió o "Invitado" |

### 5.6 `alertas_stock`

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | BIGINT (PK) | — |
| `producto_id` | BIGINT | Sin FK, igual que el detalle |
| `producto` | VARCHAR | Nombre |
| `stock`, `stock_critico` | INT | Valores al generar la alerta |
| `vendedor` | VARCHAR | Quién la generó o "Sistema" |
| `estado` | VARCHAR | `pendiente` / `revisada` |
| `fecha`, `fecha_iso` | VARCHAR | — |

### 5.7 Diagrama de relaciones

```
usuarios ──< usuario_roles >── roles
productos
pedidos ──< pedido_items        (1:N, cascade)
mensajes                         (independiente)
alertas_stock                    (referencia producto_id sin FK)
```

### 5.8 Datos iniciales (`DataInitializer`)

Se insertan solo si no existen, por lo que el arranque es idempotente:

- **Roles:** `ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE`.
- **Usuarios demo:**

  | Rol | Correo | Contraseña | RUN |
  | --- | --- | --- | --- |
  | Administrador | `admin@duoc.cl` | `admin123` | `11.111.111-1` |
  | Vendedor | `vendedor@duoc.cl` | `vendedor123` | `22.222.222-2` |
  | Cliente | `cliente@duoc.cl` | `cliente123` | `33.333.333-3` |

- **15 productos** con códigos `BEB-001…005`, `UTI-001…009`, `ACC-001`, sus
  precios, stock, stock crítico e imágenes del catálogo original.

---

## 6. Seguridad: JWT y roles

### 6.1 Flujo de autenticación

```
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
6. Cada petición protegida envía  Authorization: Bearer <token>
       │
       ▼
7. JwtAuthenticationFilter extrae el correo, carga el usuario y,
   si el token es válido, llena el SecurityContext con sus roles.
       │
       ▼
8. SecurityConfig autoriza según la ruta y el rol.
```

### 6.1.1 Renovación del token

```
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
- `JwtService.esTokenValido` captura `JwtException` y devuelve `false` ante
  tokens vencidos o alterados.

### 6.2 Piezas del Kit Seguridad implementadas

| Clase | Responsabilidad |
| --- | --- |
| `JwtService` | Genera el token con `subject=correo` y `claim roles`; lo valida y revisa expiración. Firma HMAC con `jwt.secret`. |
| `AuthService.renovarToken` | Renueva el JWT de un usuario autenticado sin pedir contraseña (`POST /auth/refresh`). |
| `JwtAuthenticationFilter` | `OncePerRequestFilter`: lee `Authorization: Bearer`, valida el token y autentica en el `SecurityContext`. Token inválido → sigue sin autenticar (401/403). |
| `CustomUserDetailsService` | Carga el usuario por correo y traduce sus roles a `GrantedAuthority`. |
| `SecurityConfig` | Sesión `STATELESS`, CSRF desactivado, CORS, reglas por ruta/rol y respuestas JSON 401/403. |
| `PasswordEncoder` | `BCryptPasswordEncoder` para almacenar contraseñas. |
| `OpenApiConfig` | Esquema `bearerAuth` para probar endpoints desde Swagger. |

### 6.3 Configuración JWT (`application.properties`)

```properties
jwt.secret=chascone_cafe_clave_secreta_super_segura_2026_cambiar_en_produccion
jwt.expiration=864000000   # 10 días en milisegundos
```

> En producción se debe cambiar `jwt.secret` y, idealmente, externalizarlo como
> variable de entorno.

### 6.4 Matriz de permisos por endpoint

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
| `GET/POST/PUT/PATCH/DELETE /api/v1/usuarios/**` | — | — | — | ✅ |
| `POST /api/v1/mensajes` | ✅ | ✅ | ✅ | ✅ |
| `GET /api/v1/mensajes`, `PATCH /{id}/estado`, `DELETE /{id}` | — | — | ✅ | ✅ |
| `GET/POST/PATCH/DELETE /api/v1/alertas/**` | — | — | ✅ | ✅ |
| `GET /api/v1/reportes/ventas` | — | — | — | ✅ |

Reglas exactas en `SecurityConfig`:

- Rutas públicas: login, registro, `GET /api/v1/productos/**`, `POST /api/v1/pedidos`,
  `POST /api/v1/mensajes`, Swagger, H2 y `/error`.
- Solo `ROLE_ADMIN`: `/api/v1/usuarios/**`, `/api/v1/reportes/**` y
  `DELETE /api/v1/productos/**`.
- `ROLE_ADMIN` o `ROLE_VENDEDOR`: escritura de productos, `/api/v1/pedidos/**`,
  `/api/v1/mensajes/**`, `/api/v1/alertas/**`.
- Autenticados: `/api/v1/auth/me`, `/api/v1/auth/refresh` y
  `/api/v1/pedidos/mis-pedidos`.
- Cualquier otra ruta: autenticada.

### 6.5 Respuestas de seguridad

| Situación | Código | Cuerpo |
| --- | --- | --- |
| Sin token o token inválido en ruta protegida | `401` | `{"estado":401,"mensaje":"Debes iniciar sesion para acceder a este recurso."}` |
| Autenticado sin el rol necesario | `403` | `{"estado":403,"mensaje":"No tienes permisos para realizar esta accion."}` |
| Credenciales incorrectas en login | `401` | `{"estado":401,"mensaje":"Correo o contraseña incorrectos."}` |

### 6.6 CORS

El backend acepta peticiones del frontend en desarrollo y preview:

```
http://localhost:5173, http://127.0.0.1:5173,
http://localhost:4173, http://127.0.0.1:4173
```

Métodos permitidos: `GET, POST, PUT, PATCH, DELETE, OPTIONS`. Cabeceras:
`Authorization, Content-Type`.

---

## 7. API REST y Swagger

### 7.1 Resumen de endpoints

| Recurso | Endpoints |
| --- | --- |
| Autenticación | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `GET /api/v1/auth/me` |
| Productos | `GET /api/v1/productos`, `GET /api/v1/productos/{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| Pedidos | `GET /api/v1/pedidos`, `GET /api/v1/pedidos/mis-pedidos`, `GET /api/v1/pedidos/{id}`, `POST /api/v1/pedidos`, `PATCH /api/v1/pedidos/{id}/estado`, `DELETE /api/v1/pedidos/{id}` |
| Usuarios | `GET /api/v1/usuarios`, `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/rol`, `DELETE /{id}` |
| Mensajes | `GET /api/v1/mensajes`, `POST /api/v1/mensajes`, `PATCH /api/v1/mensajes/{id}/estado`, `DELETE /api/v1/mensajes/{id}` |
| Alertas | `GET /api/v1/alertas`, `POST /api/v1/alertas`, `PATCH /api/v1/alertas/{id}/revisada`, `DELETE /api/v1/alertas/{id}` |
| Reportes | `GET /api/v1/reportes/ventas?periodo=todo\|7\|30` |

`docs/API.md` contiene ejemplos de petición y respuesta para cada uno.

### 7.2 Swagger UI

- URL: `http://localhost:4040/swagger-ui.html`
- OpenAPI JSON: `http://localhost:4040/v3/api-docs`
- `springdoc.paths-to-match=/api/v1/**`: Swagger documenta **solo** las rutas
  oficiales versionadas (20 rutas). El alias legado `/api/**` sigue operativo
  pero no se publica en la documentación.
- Botón **Authorize** → pegar el JWT devuelto por `/auth/login` (sin la palabra
  `Bearer`, Swagger la agrega).

Los controladores usan anotaciones `@Tag`, `@Operation` y
`@SecurityRequirement(name = "bearerAuth")`, por lo que la documentación
interactiva refleja descripciones, roles requeridos y el esquema de seguridad.

### 7.3 Formato de error uniforme

`GlobalExceptionHandler` traduce las excepciones a JSON:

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
| Otra | `500` |

---

## 8. Base de datos

### 8.1 H2 en archivo (por defecto)

```properties
spring.datasource.url=jdbc:h2:file:./data/chascone;MODE=PostgreSQL;...
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console
spring.jpa.hibernate.ddl-auto=update
```

- Los datos persisten en `chascone-cafe-backend/data/chascone.mv.db`.
- Consola web: `http://localhost:4040/h2-console` (JDBC URL
  `jdbc:h2:file:./data/chascone`, usuario `sa`, sin contraseña).
- Para reiniciar a los datos semilla: detener el backend y borrar la carpeta
  `data/`.

### 8.2 PostgreSQL (perfil `postgres`)

`docker-compose.yml` levanta PostgreSQL 15:

```bash
docker compose up -d
./mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=postgres
```

`application-postgres.properties` apunta a `jdbc:postgresql://localhost:5433/chascone_db`
usuario `postgres_admin` / `admin123`.

---

## 9. Integración con el frontend

### 9.1 Cliente HTTP (`src/api/cliente.js`)

- `API_URL` = `window.__CHASCONE_API__` o `http://localhost:4040/api/v1`.
- `CLAVE_TOKEN = 'chasonneToken'` en `localStorage`.
- `solicitar()` agrega `Content-Type` y `Authorization: Bearer <token>`, parsea
  la respuesta y lanza `ErrorApi` con el `mensaje` del backend.
- Ante un `401`, llama a `api.auth.refresh()`, guarda el token nuevo y reintenta
  la petición original **una sola vez**; si el refresh falla, borra la sesión.
- `normalizarProducto()` convierte `urlImagen → img`, `id → String`.
- `normalizarPedido()` convierte `items[].productoId/nombre/precio` al formato
  histórico (`id`, `nombre`, `precio`).
- `api` agrupa: `auth`, `productos`, `usuarios`, `pedidos`, `mensajes`,
  `alertas`, `reportes`.

### 9.2 Estado global (`src/contexto/TiendaContexto.jsx`)

- Al montar:
  1. Carga el **catálogo público**.
  2. Restaura el **carrito** desde `localStorage`.
  3. Si hay token, llama a `/auth/me` y reconstruye la sesión.
  4. Renueva el token en segundo plano con `/auth/refresh`.
  5. Carga los datos según el rol (pedidos, mensajes, alertas y, si es admin,
     usuarios). Un cliente solo ve `mis-pedidos`.
- Token inválido o vencido → se borra y la app sigue como invitado.
- Acciones async: `iniciarSesion`, `cerrarSesion`, `registrarUsuario`,
  `guardarUsuario`, `eliminarUsuario`, `cambiarRol`, `guardarProducto`,
  `eliminarProducto`, `finalizarPedido`, `avisarFaltaStock`,
  `marcarAlertaRevisada`, `enviarMensaje`, `marcarMensaje`, `borrarMensaje`.

### 9.3 Sesión persistente

1. En el login, el backend devuelve `token` + `usuario`.
2. El frontend guarda el token en `localStorage` (`chasonneToken`) y una copia
   de la sesión en `chasonneSesion`.
3. Al recargar la página, el contexto llama a `/auth/me` con el token y
   reconstruye la sesión desde el servidor (fuente de verdad).
4. `cerrarSesion` borra token, sesión y datos operativos del estado.

### 9.4 Restricciones de acceso en la interfaz

- `Layout.jsx` muestra **Panel** solo para Administrador/Vendedor.
- `Admin.jsx` calcula `esAdmin`/`esVendedor`; oculta Reportes, Alertas y el CRUD
  de usuarios a los vendedores.
- Aun si se intentara una acción no permitida, el backend responde `403` y el
  frontend muestra el mensaje del servidor. La seguridad real está en el
  backend; la UI solo mejora la experiencia.

### 9.5 Mapeo de roles

| Backend (`roles`) | Backend (`rol`) | Frontend (`sesion.rol`) |
| --- | --- | --- |
| `ROLE_ADMIN` | `Administrador` | `Administrador` |
| `ROLE_VENDEDOR` | `Vendedor` | `Vendedor` |
| `ROLE_CLIENTE` | `Cliente` | `Cliente` |

---

## 10. Flujo de datos de extremo a extremo

### 10.1 Inicio de sesión

```
Login.jsx → api.auth.login() → POST /api/v1/auth/login
          → AuthService (BCrypt + AuthenticationManager)
          → JwtService.generarToken()
          → { token, usuario }
Frontend: guardarToken() + guardarJSON(sesion)
          → cargarDatosOperacion(rol)
```

### 10.2 Catálogo público

```
Productos.jsx → useTienda().productos
TiendaContexto → api.productos.listar() → GET /api/v1/productos
              → lista.map(normalizarProducto) → setProductos
```

### 10.3 Finalizar pedido (stock y alerta)

```
Carrito.jsx → finalizarPedido()
  → POST /api/v1/pedidos { cliente, correoCliente, items:[{productoId, cantidad}] }
  → PedidoService.crear()  (@Transactional)
      1. Valida que el pedido tenga items.
      2. Busca cada producto y valida cantidad > 0 y stock suficiente.
      3. Copia nombre/precio en DetallePedido, calcula subtotal y total.
      4. Descuenta stock (producto.setStock(stock - cantidad)).
      5. Guarda el pedido.
      6. Si el stock quedó ≤ stock crítico, crea AlertaStock ("pendiente").
  ← PedidoResponse { codigo, total, items }
Frontend: vacía el carrito, recarga productos y pedidos, muestra alerta.
```

### 10.4 Panel administrativo

```
Admin.jsx → guardarProducto/eliminarProducto → /api/v1/productos...
         → guardarUsuario/cambiarRol/eliminarUsuario → /api/v1/usuarios...
         → avisarFaltaStock → /api/v1/alertas
         → marcarMensaje/borrarMensaje → /api/v1/mensajes...
         → reporte → /api/v1/reportes/ventas?periodo=...
```

---

## 11. Reglas de negocio (servidor y cliente)

Se validan en el backend (fuente de verdad) y también en el frontend para dar
feedback inmediato:

| Regla | Implementación |
| --- | --- |
| RUN chileno módulo 11 | `Validaciones.runValido/calcularDv/formatearRun` |
| Correos permitidos | `@duoc.cl`, `@profesor.duoc.cl`, `@gmail.com` |
| Edad mínima 18 años | `Validaciones.validarFechaNacimiento` |
| Contraseña 6–20, sin espacios | `Validaciones.validarPassword` |
| Nombre solo letras (≥ 2) | `Validaciones.validarNombre` |
| Dirección ≥ 5 caracteres | `Validaciones.validarTextoObligatorio` |
| Código producto `ABC-###` | `ProductoService.validar` + autogeneración por categoría |
| Stock no negativo / precio válido | `ProductoService.validar` |
| Pedido descuenta stock y recalcula total | `PedidoService.crear` |
| Alerta automática en stock crítico | `PedidoService.crear` |
| Alerta manual solo si stock ≤ crítico | `AlertaService.crear` |
| Mensaje 10–500 caracteres | `MensajeService.crear` |
| No eliminar el último administrador | `UsuarioService.eliminar/cambiarRol` |
| No eliminar el usuario en sesión | `UsuarioService.eliminar` |
| Contraseña opcional al editar usuario | `UsuarioService.actualizar` |

---

## 12. Puesta en marcha

### 12.1 Backend

Requisitos: **JDK 21 o superior** (probado con JDK 25). No se necesita Maven
instalado (se usa el wrapper).

```powershell
cd C:\react\chascone-cafe-backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
.\mvnw.cmd spring-boot:run
```

- API: `http://localhost:4040/api/v1`
- Swagger: `http://localhost:4040/swagger-ui.html`
- H2: `http://localhost:4040/h2-console`

Compilar el JAR:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
.\mvnw.cmd -B -DskipTests package
java -jar target\chascone-cafe-backend-1.0.0.jar
```

### 12.2 Frontend

```powershell
cd C:\react\chascone-cafe
npm.cmd install
npm.cmd run dev
```

Abre `http://localhost:5173`. Si el backend usa otra URL, define
`window.__CHASCONE_API__ = 'http://mi-servidor:4040/api/v1'` antes del script del
módulo en `index.html`.

### 12.3 Orden recomendado de la demo

1. Backend encendido (4040) y frontend encendido (5173).
2. Abrir Swagger y mostrar `/auth/login`.
3. En el navegador, iniciar sesión como administrador.
4. Recorrer catálogo, carrito y pedido.
5. Abrir el panel: productos, usuarios, pedidos, mensajes, alertas, reportes.
6. Cerrar sesión y entrar como vendedor para mostrar el 403 de usuarios.
7. Ejecutar `npm.cmd test`.

---

## 13. Pruebas y verificación

### 13.1 Frontend: 37 pruebas (Jasmine + Karma)

| Suite | Archivo | Casos |
| --- | --- | --- |
| Validaciones de registro | `tests/datos/usuarios.spec.js` | 8 |
| Catálogo de productos | `tests/datos/productos.spec.js` | 4 |
| Carrito, reportes y CSV | `tests/datos/tienda.spec.js` | 4 |
| Blog | `tests/datos/blog.spec.js` | 2 |
| Contexto de la tienda | `tests/contexto/TiendaContexto.spec.jsx` | 11 |
| Productos (componente) | `tests/componentes/Productos.spec.jsx` | 2 |
| Carrito (componente) | `tests/componentes/Carrito.spec.jsx` | 3 |
| Layout / navbar | `tests/componentes/Layout.spec.jsx` | 3 |
| **Total** | | **37** |

Mocks:

- `tests/ayudas/apiFalsa.js`: reemplaza `window.fetch` por una API en memoria que
  imita al backend (JWT `token-<id>`, roles, stock, CRUD, reportes).
- `tests/ayudas/almacenFalso.js`: `localStorage` en memoria.
- `tests/ayudas/descarga.js`: intercepta la descarga de CSV.
- `tests/ayudas/esperar.js`: `esperarHasta`/`esperarApi` (basados en `act`) para
  el entorno Karma, donde `waitFor` no espera promesas.
- Spies de Jasmine sobre `alert` y `confirm`.

Resultado: **37/37 SUCCESS**. Cobertura: sentencias **76,26 %**, ramas
**59,16 %**, funciones **80,93 %**, líneas **80,11 %** (umbrales 70/50/75/75).

> Checklist detallado para repetir esta verificación:
> [`docs/GUIA_VERIFICACION.md`](GUIA_VERIFICACION.md).

### 13.2 Backend: 19 pruebas automatizadas (JUnit 5 + Mockito)

| Suite | Archivo | Casos | Qué verifica |
| --- | --- | :---: | --- |
| Validaciones | `src/test/java/.../util/ValidacionesTest.java` | 11 | RUN módulo 11, DV, formato, correos, contraseña, edad, nombres y textos |
| JWT | `src/test/java/.../security/JwtServiceTest.java` | 3 | Generación, token expirado y token de otro usuario |
| Pedidos | `src/test/java/.../service/PedidoServiceTest.java` | 5 | Total, stock, pedido vacío, stock insuficiente, alerta y producto inexistente |
| **Total** | | **19** | |

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
cd C:\react\chascone-cafe-backend
.\mvnw.cmd -B test
```

Salida esperada: `Tests run: 19, Failures: 0, Errors: 0, Skipped: 0` y
`BUILD SUCCESS`. Reportes en `target/surefire-reports/`.

### 13.2.1 Verificación funcional contra la API real

- Compila y empaqueta con `.\mvnw.cmd -B -DskipTests package`.
- Verificado contra la API real en `http://localhost:4040`:
  - Registro público (`201`), login de los tres roles, `/auth/me` y
    `/auth/refresh`.
  - `/usuarios` (3), `/pedidos` (1 pedido de prueba), `/mensajes` (alta,
    cambio a `Leído` y borrado) y `/alertas`.
  - Pedido `PED-1796153301953` con descuento de stock (`100 → 99`) y aparición
    en el panel administrativo.
  - Reporte de ventas.
  - `401` sin token y `403` con rol insuficiente (`/usuarios` y
    `/reportes/ventas` como vendedor).
  - Swagger UI y OpenAPI disponibles, con 20 rutas `/api/v1/**`.

### 13.3 Verificación E2E en navegador

Flujo recorrido con el navegador integrado sobre `http://localhost:5173` y la
API real, sin errores en consola:

- Catálogo: **15 tarjetas**, texto `Mostrando 15 de 15 productos` y las 15
  imágenes del catálogo cargadas.
- Login administrador: token en `chasonneToken`, llamada a `/auth/me` al
  recargar y sesión persistente.
- Carrito: Espresso ×1 → pedido `PED-1796153301953` por `$1.500`, carrito
  vacío tras la compra y stock visible en `99` dentro del panel.
- Panel administrador: productos (15), usuarios, pedidos, mensajes, reportes y
  alertas de stock.
- Rol vendedor: pestañas solo Productos/Pedidos/Mensajes, sin botón Eliminar;
  `GET /api/v1/usuarios` y `GET /api/v1/reportes/ventas` responden **403**.
- Registro público: `201` con rol `ROLE_CLIENTE`, login inmediato del usuario
  nuevo y eliminación posterior para dejar la base con los 3 usuarios demo.
- Mensaje de contacto: `201`, cambio a `Leído` y eliminación (`204`).
- Swagger UI carga el título **Chascone Café API** y el documento OpenAPI.

### 13.4 Build de producción

```powershell
npm.cmd run build
```

Genera `dist/` correctamente (Vite).

---

## 14. Guion de exposición EFT (10–15 min)

1. **Contexto (1 min):** la tienda pasó de `localStorage` a una arquitectura
   full-stack con backend, base de datos, JWT y roles.
2. **Arquitectura (2 min):** mostrar el diagrama y el árbol del backend por
   capas (controller → service → repository → model).
3. **Base de datos (2 min):** abrir `http://localhost:4040/h2-console`, mostrar
   las tablas `usuarios`, `roles`, `productos`, `pedidos`, `pedido_items`,
   `mensajes`, `alertas_stock`.
4. **Swagger (2 min):** abrir `/swagger-ui.html`, mostrar los tags, ejecutar
   `POST /auth/login`, autorizar con el token y ejecutar `GET /api/v1/auth/me`.
5. **JWT y roles (2 min):** explicar el filtro, el claim `roles` y la matriz de
   permisos; mostrar un `403` real con el vendedor.
6. **Integración frontend (2 min):** iniciar sesión, recargar la página y mostrar
   que la sesión persiste; finalizar un pedido y ver el stock bajar y el pedido
   aparecer en el panel.
7. **Pruebas (2–3 min):** ejecutar `npm.cmd test` (37) y
   `.\mvnw.cmd -B test` (19); mostrar la cobertura y explicar `apiFalsa.js` y una
   prueba de 403.
8. **Cierre (1 min):** reglas de negocio en servidor, manejo de errores y
   limitaciones.

---

## 15. Mapa de la rúbrica EFT (100 puntos)

La pauta oficial tiene **16 indicadores**: 8 de **encargo (40 %)** y 8 de
**presentación (60 %)**. El detalle completo, con la evidencia de cada código,
está en [`docs/RUBRICA.md`](RUBRICA.md).

| Bloque | Códigos | Peso | Evidencia principal |
| --- | --- | :---: | --- |
| Encargo: HTML/CSS y formularios | IE1.1.1, IE1.2.1 | 8 % | SPA React, HTML semántico, Bootstrap, validaciones JS y de servidor |
| Encargo: repositorio colaborativo | IE1.3.1 | 5 % | Repos públicos, commits, ramas y `push` |
| Encargo: frontend JS y testing | IE2.1.1, IE2.3.1 | 11 % | React responsivo, 37 pruebas Jasmine/Karma y cobertura |
| Encargo: backend, integración y acceso | IE3.1.1, IE3.2.1, IE3.3.1 | 16 % | Spring Boot + JPA, API `/api/v1`, JWT/roles y 19 pruebas |
| Presentación | IE1.1.2 … IE3.3.2 | 60 % | Guion de 15 minutos y demo funcional |

> El desglose de los 60 puntos de presentación se cubre con el guion de la
> sección 14 y la tabla de exposición de `docs/RUBRICA.md`, todos en Markdown.

---

## 16. Limitaciones y mejoras futuras

- El backend cuenta con **19 pruebas unitarias** (validaciones, JWT y pedidos);
  una mejora es agregar `@SpringBootTest` + `MockMvc` para los controladores y
  medir cobertura con JaCoCo.
- El token se guarda en `localStorage`; para producción conviene evaluar cookies
  `HttpOnly` y rotación de refresh tokens.
- `jwt.secret` está en el repositorio con fines académicos; debe externalizarse
  y rotarse en producción.
- La verificación E2E fue manual con el navegador integrado; una mejora sería
  automatizarla con Playwright/Cypress.
- La cobertura del frontend se mide sobre los módulos cargados por las pruebas;
  `Admin.jsx` se valida funcionalmente.
