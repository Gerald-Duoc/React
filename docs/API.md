# API REST — Chascone Café

Referencia rápida de la API. Base URL oficial:

```
http://localhost:4040/api/v1
```

> El backend mantiene el alias legado `/api/**` por compatibilidad con clientes
> anteriores, pero la versión documentada en Swagger y usada por el frontend es
> **`/api/v1/**`**.

Documentación interactiva: `http://localhost:4040/swagger-ui.html`

Los endpoints protegidos requieren el header:

```
Authorization: Bearer <token>
```

El token se obtiene en `POST /api/v1/auth/login`. Formato de error uniforme:

```json
{
  "estado": 400,
  "mensaje": "Descripción del error.",
  "fecha": "2026-12-01T10:30:00-03:00"
}
```

> `docs/EV3.md` explica la arquitectura, el modelo de datos, los roles y los
> flujos. Este archivo solo reúne ejemplos de uso.

---

## Índice

- [Autenticación](#autenticación)
  - [Registro](#post-apiauthregister)
  - [Login](#post-apiauthlogin)
  - [Usuario actual](#get-apiauthme)
  - [Renovar token](#post-apiauthrefresh)
- [Productos](#productos)
- [Pedidos](#pedidos)
- [Usuarios](#usuarios)
- [Mensajes](#mensajes)
- [Alertas de stock](#alertas-de-stock)
- [Reportes](#reportes)
- [Códigos de estado](#códigos-de-estado)

---

## Autenticación

### `POST /api/v1/auth/register`

Público. Crea un usuario con rol `ROLE_CLIENTE` y devuelve su JWT.

**Petición**

```json
{
  "run": "12.345.678-5",
  "nombre": "Ana",
  "apellidoPaterno": "Pérez",
  "apellidoMaterno": "Soto",
  "correo": "ana@gmail.com",
  "password": "cafe123",
  "fechaNacimiento": "1995-04-10",
  "region": "Metropolitana de Santiago",
  "comuna": "Santiago",
  "direccion": "Av. Siempre Viva 742"
}
```

**Respuesta `201 Created`**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "nombre": "Ana Pérez Soto",
  "correo": "ana@gmail.com",
  "roles": ["ROLE_CLIENTE"],
  "usuario": {
    "id": 4,
    "run": "12.345.678-5",
    "nombre": "Ana",
    "apellidoPaterno": "Pérez",
    "apellidoMaterno": "Soto",
    "correo": "ana@gmail.com",
    "fechaNacimiento": "1995-04-10",
    "region": "Metropolitana de Santiago",
    "comuna": "Santiago",
    "direccion": "Av. Siempre Viva 742",
    "fechaRegistro": "1-12-2026, 10:00:00",
    "rol": "Cliente",
    "roles": ["ROLE_CLIENTE"]
  }
}
```

Errores: `400` (validaciones), `409`/`400` (correo o RUN ya registrado según el
caso).

---

### `POST /api/v1/auth/login`

Público. Valida correo y contraseña y devuelve el JWT con los roles.

**Petición**

```json
{
  "correo": "admin@duoc.cl",
  "password": "admin123"
}
```

**Respuesta `200 OK`**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "nombre": "Administrador Chascone Café",
  "correo": "admin@duoc.cl",
  "roles": ["ROLE_ADMIN"],
  "usuario": {
    "id": 1,
    "run": "11.111.111-1",
    "nombre": "Administrador",
    "apellidoPaterno": "Chascone",
    "apellidoMaterno": "Café",
    "correo": "admin@duoc.cl",
    "fechaNacimiento": "1990-01-01",
    "region": "Metropolitana de Santiago",
    "comuna": "Santiago",
    "direccion": "Av. Siempre Viva 742",
    "fechaRegistro": "1-12-2026, 09:00:00",
    "rol": "Administrador",
    "roles": ["ROLE_ADMIN"]
  }
}
```

Credenciales demo:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@duoc.cl` | `admin123` |
| Vendedor | `vendedor@duoc.cl` | `vendedor123` |
| Cliente | `cliente@duoc.cl` | `cliente123` |

Error: `401` si las credenciales son incorrectas.

---

### `GET /api/v1/auth/me`

Requiere token. Devuelve el usuario dueño del JWT (se usa para restaurar la
sesión al recargar el frontend).

**Respuesta `200 OK`**

```json
{
  "id": 1,
  "run": "11.111.111-1",
  "nombre": "Administrador",
  "apellidoPaterno": "Chascone",
  "apellidoMaterno": "Café",
  "correo": "admin@duoc.cl",
  "fechaNacimiento": "1990-01-01",
  "region": "Metropolitana de Santiago",
  "comuna": "Santiago",
  "direccion": "Av. Siempre Viva 742",
  "fechaRegistro": "1-12-2026, 09:00:00",
  "rol": "Administrador",
  "roles": ["ROLE_ADMIN"]
}
```

Error: `401` sin token o con token inválido.

---

### `POST /api/v1/auth/refresh`

Requiere un token **vigente**. Devuelve un JWT nuevo para el mismo usuario sin
volver a pedir la contraseña. El frontend lo llama al restaurar la sesión y
cuando una petición recibe `401`; luego reintenta una sola vez la petición
original.

**Petición**

```http
POST /api/v1/auth/refresh HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

**Respuesta `200 OK`**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "nombre": "Administrador Chascone Café",
  "correo": "admin@duoc.cl",
  "roles": ["ROLE_ADMIN"],
  "usuario": {
    "id": 1,
    "correo": "admin@duoc.cl",
    "rol": "Administrador",
    "roles": ["ROLE_ADMIN"]
  }
}
```

Errores: `401` si el token falta, está vencido o fue alterado (en ese caso el
frontend borra la sesión y continúa como invitado).

---

## Productos

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/v1/productos` | Público |
| GET | `/api/v1/productos/{id}` | Público |
| POST | `/api/v1/productos` | Admin / Vendedor |
| PUT | `/api/v1/productos/{id}` | Admin / Vendedor |
| DELETE | `/api/v1/productos/{id}` | Solo Admin |

### `GET /api/v1/productos`

**Respuesta `200 OK`** (fragmento)

```json
[
  {
    "id": 1,
    "codigo": "BEB-001",
    "nombre": "Espresso",
    "categoria": "Bebidas",
    "descripcion": "Café corto e intenso, base de todos los demás",
    "precio": 1500.0,
    "stock": 100,
    "stockCritico": 10,
    "urlImagen": "fotos/Espresso.webp",
    "altImagen": "Espresso",
    "img": "fotos/Espresso.webp"
  }
]
```

> `img` es un alias de `urlImagen` para compatibilidad con el frontend.

### `POST /api/v1/productos`

**Petición** (el código puede ir vacío para autogenerarlo)

```json
{
  "codigo": "",
  "nombre": "Cold Brew",
  "categoria": "Bebidas",
  "descripcion": "Café frío de extracción lenta",
  "precio": 3200,
  "stock": 20,
  "stockCritico": 5,
  "urlImagen": "fotos/Espresso.webp",
  "altImagen": "Cold Brew"
}
```

**Respuesta `201 Created`**

```json
{
  "id": 16,
  "codigo": "BEB-006",
  "nombre": "Cold Brew",
  "categoria": "Bebidas",
  "descripcion": "Café frío de extracción lenta",
  "precio": 3200.0,
  "stock": 20,
  "stockCritico": 5,
  "urlImagen": "fotos/Espresso.webp",
  "altImagen": "Cold Brew",
  "img": "fotos/Espresso.webp"
}
```

Errores: `400` (datos inválidos o código duplicado), `403` (cliente o sin token).

### `PUT /api/v1/productos/{id}`

Mismo cuerpo que `POST`. Devuelve `200 OK` con el producto actualizado.
Errores: `404`, `400`, `403`.

### `DELETE /api/v1/productos/{id}`

Devuelve `204 No Content`. Los pedidos históricos conservan el nombre y precio
del producto. Errores: `404`, `403` (solo admin).

---

## Pedidos

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/v1/pedidos` | Público |
| GET | `/api/v1/pedidos` | Admin / Vendedor |
| GET | `/api/v1/pedidos/mis-pedidos` | Autenticado |
| GET | `/api/v1/pedidos/{id}` | Admin / Vendedor |
| PATCH | `/api/v1/pedidos/{id}/estado` | Admin / Vendedor |
| DELETE | `/api/v1/pedidos/{id}` | Admin / Vendedor |

### `POST /api/v1/pedidos`

El servidor valida stock, descuenta unidades, recalcula el total y genera una
alerta si el stock queda crítico.

**Petición**

```json
{
  "cliente": "Ana Pérez Soto",
  "correoCliente": "ana@gmail.com",
  "items": [
    { "productoId": 1, "cantidad": 2 },
    { "productoId": 6, "cantidad": 1 }
  ]
}
```

**Respuesta `201 Created`**

```json
{
  "id": 1,
  "codigo": "PED-1796151260715",
  "fecha": "1-12-2026, 10:15:00",
  "fechaISO": "2026-12-01T10:15:00-03:00",
  "cliente": "Ana Pérez Soto",
  "correoCliente": "ana@gmail.com",
  "total": 12990.0,
  "estado": "Registrado",
  "items": [
    { "id": 1, "nombre": "Espresso", "precio": 1500.0, "cantidad": 2, "subtotal": 3000.0 },
    { "id": 6, "nombre": "Prensa Francesa 500 ml", "precio": 9990.0, "cantidad": 1, "subtotal": 9990.0 }
  ]
}
```

Errores: `400` (sin items, cantidad ≤ 0, stock insuficiente), `404` (producto
no encontrado).

### `GET /api/v1/pedidos`

Devuelve todos los pedidos, más recientes primero. `403` para clientes.

### `GET /api/v1/pedidos/mis-pedidos`

Devuelve los pedidos del correo autenticado. `401` sin token.

### `PATCH /api/v1/pedidos/{id}/estado`

**Petición**

```json
{ "estado": "Preparando" }
```

**Respuesta `200 OK`** con el pedido actualizado.

### `DELETE /api/v1/pedidos/{id}`

`204 No Content`. Errores: `404`, `403`.

---

## Usuarios

> Todas las rutas requieren `ROLE_ADMIN`.

| Método | Ruta |
| --- | --- |
| GET | `/api/v1/usuarios` |
| GET | `/api/v1/usuarios/{id}` |
| POST | `/api/v1/usuarios` |
| PUT | `/api/v1/usuarios/{id}` |
| PATCH | `/api/v1/usuarios/{id}/rol` |
| DELETE | `/api/v1/usuarios/{id}` |

### `POST /api/v1/usuarios`

Permite asignar el rol (`Administrador`, `Vendedor` o `Cliente`).

```json
{
  "run": "13.456.789-0",
  "nombre": "Pedro",
  "apellidoPaterno": "Rojas",
  "apellidoMaterno": "Díaz",
  "correo": "pedro@duoc.cl",
  "password": "clave123",
  "fechaNacimiento": "1998-07-20",
  "region": "Valparaíso",
  "comuna": "Viña del Mar",
  "direccion": "Av. Marina 100",
  "rol": "Vendedor"
}
```

**Respuesta `201 Created`**

```json
{
  "id": 5,
  "run": "13.456.789-0",
  "nombre": "Pedro",
  "apellidoPaterno": "Rojas",
  "apellidoMaterno": "Díaz",
  "correo": "pedro@duoc.cl",
  "fechaNacimiento": "1998-07-20",
  "region": "Valparaíso",
  "comuna": "Viña del Mar",
  "direccion": "Av. Marina 100",
  "fechaRegistro": "1-12-2026, 11:00:00",
  "rol": "Vendedor",
  "roles": ["ROLE_VENDEDOR"]
}
```

### `PUT /api/v1/usuarios/{id}`

Mismos campos que `POST`. Si `password` viene vacío se conserva la actual.

### `PATCH /api/v1/usuarios/{id}/rol`

```json
{ "rol": "Administrador" }
```

No permite dejar el sistema sin administradores. Devuelve `200 OK`.

### `DELETE /api/v1/usuarios/{id}`

`204 No Content`. No permite eliminar el usuario en sesión ni al último
administrador (`400`).

---

## Mensajes

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/v1/mensajes` | Público |
| GET | `/api/v1/mensajes` | Admin / Vendedor |
| PATCH | `/api/v1/mensajes/{id}/estado` | Admin / Vendedor |
| DELETE | `/api/v1/mensajes/{id}` | Admin / Vendedor |

### `POST /api/v1/mensajes`

```json
{
  "nombre": "Ana",
  "correo": "ana@gmail.com",
  "mensaje": "Quisiera consultar por el stock de la prensa francesa.",
  "usuario": "Ana Pérez"
}
```

**Respuesta `201 Created`**

```json
{
  "id": 1,
  "nombre": "Ana",
  "correo": "ana@gmail.com",
  "mensaje": "Quisiera consultar por el stock de la prensa francesa.",
  "estado": "Nuevo",
  "fecha": "1-12-2026, 11:10:00",
  "fechaISO": "2026-12-01T11:10:00-03:00",
  "usuario": "Ana Pérez"
}
```

Errores: `400` (nombre < 3, correo no permitido, mensaje < 10 o > 500).

### `PATCH /api/v1/mensajes/{id}/estado`

```json
{ "estado": "Leído" }
```

Estados válidos: `Nuevo`, `Leído`. Devuelve `200 OK`.

### `DELETE /api/v1/mensajes/{id}`

`204 No Content`.

---

## Alertas de stock

> Todas las rutas requieren `ROLE_ADMIN` o `ROLE_VENDEDOR`.

| Método | Ruta |
| --- | --- |
| GET | `/api/v1/alertas` |
| POST | `/api/v1/alertas` |
| PATCH | `/api/v1/alertas/{id}/revisada` |
| DELETE | `/api/v1/alertas/{id}` |

### `POST /api/v1/alertas`

Solo se registra si el producto está en stock crítico (`stock ≤ stockCritico`).

```json
{
  "productoId": 1,
  "vendedor": "Vendedor Chascone Café"
}
```

**Respuesta `201 Created`**

```json
{
  "id": 1,
  "productoId": 1,
  "producto": "Espresso",
  "stock": 8,
  "stockCritico": 10,
  "vendedor": "Vendedor Chascone Café",
  "estado": "pendiente",
  "fecha": "1-12-2026, 11:20:00",
  "fechaISO": "2026-12-01T11:20:00-03:00"
}
```

Error: `400` si el producto aún tiene stock suficiente.

### `PATCH /api/v1/alertas/{id}/revisada`

Marca la alerta como `revisada`. Devuelve `200 OK`.

### `DELETE /api/v1/alertas/{id}`

`204 No Content`.

---

## Reportes

### `GET /api/v1/reportes/ventas?periodo=todo|7|30`

Solo `ROLE_ADMIN`. `periodo` por defecto: `todo`.

| Valor | Significado |
| --- | --- |
| `todo` | Todos los pedidos |
| `7` | Últimos 7 días |
| `30` | Últimos 30 días |

**Respuesta `200 OK`**

```json
{
  "pedidos": 3,
  "total": 18990.0,
  "unidades": 5,
  "ticket": 6330.0,
  "filas": [
    { "id": 6, "nombre": "Prensa Francesa 500 ml", "unidades": 1, "ingreso": 9990.0 },
    { "id": 1, "nombre": "Espresso", "unidades": 4, "ingreso": 6000.0 }
  ]
}
```

`filas` se ordena por ingreso descendente.

---

## Códigos de estado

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
