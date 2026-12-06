# ERS V2 — Especificación de Requisitos de Software

**Proyecto:** Chascone Café — tienda online full-stack
**Asignatura:** Desarrollo Fullstack II (DSY1104)
**Evaluación:** Examen Final Transversal (EFT)
**Versión:** 2.0
**Fecha:** diciembre de 2026
**Equipo:** Gerald (frontend/backend) — proyecto individual

---

## 1. Control de versiones

| Versión | Fecha | Cambios principales |
| --- | --- | --- |
| 1.0 | Noviembre 2026 | ERS inicial: alcance, requerimientos y modelo de datos del sitio estático migrado a React. |
| 2.0 | Diciembre 2026 | Se agrega backend Spring Boot, API REST versionada `/api/v1`, JWT con renovación, roles, panel administrativo, pruebas automatizadas, manual de usuario, cobertura de testing y documentación de integración. |

> Este documento reemplaza la versión 1.0 y refleja el estado **full-stack** del
> proyecto entregado en la Evaluación Final Transversal.

---

## 2. Introducción

### 2.1 Propósito

Especificar los requisitos funcionales y no funcionales de **Chascone Café**, una
tienda online de café y accesorios. El documento sirve como contrato entre el
equipo de desarrollo y el cliente/docente, y como base para el diseño, la
implementación, las pruebas y la presentación del proyecto.

### 2.2 Alcance

La solución incluye:

- **Frontend SPA** en React 18 + Vite + JavaScript, responsivo con Bootstrap 5.
- **Backend REST** en Spring Boot 4 con Spring Security, JPA y JWT.
- **Base de datos relacional** H2 en archivo (por defecto) o PostgreSQL (perfil
  opcional).
- **Tienda pública**: inicio, catálogo, categorías, detalle, carrito, blog,
  contacto y sobre nosotros.
- **Cuenta de usuario**: registro, login, sesión persistente y cierre de sesión.
- **Panel administrativo** por roles: productos, usuarios, pedidos, mensajes,
  reportes y alertas de stock.
- **Pruebas automatizadas**: 37 pruebas frontend (Jasmine + Karma) y 19 pruebas
  backend (JUnit 5 + Mockito).
- **Documentación**: ERS, manual de usuario, cobertura de testing, documentación
  de APIs, documento de APIs e integración y guía de verificación.

### 2.3 Fuera de alcance

- Pasarela de pago real (el pedido es una simulación académica).
- Envío de correos transaccionales.
- Aplicación móvil nativa.
- Despliegue en producción con dominio, HTTPS y cookies `HttpOnly`.
- Facturación electrónica o integración con servicios tributarios.

### 2.4 Definiciones y acrónimos

| Término | Significado |
| --- | --- |
| **SPA** | Single Page Application; la navegación ocurre en el navegador. |
| **JWT** | JSON Web Token; credencial firmada que identifica al usuario. |
| **REST** | Estilo de API basado en recursos y métodos HTTP. |
| **CRUD** | Crear, leer, actualizar y eliminar registros. |
| **RUN** | Rol Único Nacional chileno; se valida con módulo 11. |
| **ERS** | Especificación de Requisitos de Software (este documento). |
| **EFT** | Examen Final Transversal. |
| **RF / RNF** | Requisito funcional / no funcional. |

---

## 3. Descripción general

### 3.1 Contexto del negocio

Chascone Café es un emprendimiento de café que vende bebidas preparadas,
utensilios (prensa francesa, moka, molinillos, balanzas, filtros) y accesorios
(tazas). El negocio necesita una vitrina online para mostrar el catálogo, recibir
pedidos y administrar productos, usuarios, mensajes y stock desde un panel
privado.

### 3.2 Usuarios y actores

| Actor | Descripción | Necesidades principales |
| --- | --- | --- |
| **Visitante** | Persona sin sesión. | Ver catálogo, detalle, blog, contacto, agregar al carrito y comprar como invitado. |
| **Cliente** | Usuario registrado con `ROLE_CLIENTE`. | Todo lo del visitante, además de iniciar sesión y ver sus propios pedidos. |
| **Vendedor** | Usuario con `ROLE_VENDEDOR`. | Gestionar productos, pedidos, mensajes y alertas de stock. |
| **Administrador** | Usuario con `ROLE_ADMIN`. | Todo lo del vendedor, más usuarios, roles, reportes y eliminación de productos. |
| **Sistema** | Procesos automáticos. | Validar reglas, descontar stock, generar alertas y responder errores uniformes. |

### 3.3 Entorno operativo

- **Navegador:** Chrome, Edge o Firefox actualizado, en escritorio, tablet o móvil.
- **Backend:** JDK 21 o superior (probado con JDK 25), puerto `4040`.
- **Frontend:** Node.js 20 o superior (probado con Node 24), puerto `5173`.
- **Base de datos:** H2 en archivo local; PostgreSQL 15 opcional vía Docker.

### 3.4 Restricciones de diseño

- Frontend en **JavaScript**, sin TypeScript ni Next.js.
- **React + Vite** y **Bootstrap 5** para la interfaz responsiva.
- Pruebas frontend con **Jasmine + Karma**.
- Documentación **solo en Markdown** (sin Word ni Excel).
- API versionada en `/api/v1`; se mantiene el alias legado `/api` por
  compatibilidad.
- Las imágenes del catálogo se conservan **sin recompresión**.

---

## 4. Requisitos funcionales

Los requisitos se agrupan por módulo. La columna **Prioridad** usa
Alta/Media/Baja y la columna **Estado** indica si está implementado en la
versión 2.0.

### 4.1 Módulo público — navegación y contenido

| ID | Requisito | Prioridad | Estado |
| --- | --- | --- | --- |
| RF-01 | Mostrar una página de inicio con mensaje de bienvenida, beneficios y productos destacados. | Alta | Implementado |
| RF-02 | Mostrar el catálogo de productos con imagen, nombre, precio y botón para agregar al carrito. | Alta | Implementado |
| RF-03 | Permitir buscar productos por nombre, filtrar por categoría y ordenar por precio. | Alta | Implementado |
| RF-04 | Mostrar una vista de categorías (Bebidas, Utensilios, Accesorios) con acceso al catálogo filtrado. | Media | Implementado |
| RF-05 | Mostrar el detalle de un producto con descripción, precio, stock y botón para agregar al carrito. | Alta | Implementado |
| RF-06 | Mostrar un blog con artículos, buscador y vista de artículo. | Baja | Implementado |
| RF-07 | Mostrar la página "Sobre nosotros" con información del equipo. | Baja | Implementado |
| RF-08 | Mostrar una página de contacto con formulario validado. | Media | Implementado |
| RF-09 | Mostrar una página 404 para rutas inexistentes. | Baja | Implementado |

### 4.2 Módulo de carrito y pedidos

| ID | Requisito | Prioridad | Estado |
| --- | --- | --- | --- |
| RF-10 | Permitir agregar productos al carrito desde el catálogo y desde el detalle. | Alta | Implementado |
| RF-11 | Permitir cambiar cantidades y eliminar productos del carrito. | Alta | Implementado |
| RF-12 | Calcular subtotales y total del carrito en el cliente y recalcular el total en el servidor. | Alta | Implementado |
| RF-13 | Permitir finalizar el pedido como invitado o como usuario autenticado. | Alta | Implementado |
| RF-14 | Validar stock en el servidor, descontar unidades y rechazar cantidades inválidas. | Alta | Implementado |
| RF-15 | Generar una alerta de stock cuando un producto queda en nivel crítico. | Media | Implementado |
| RF-16 | Permitir al cliente autenticado consultar sus propios pedidos. | Media | Implementado |

### 4.3 Módulo de cuenta y seguridad

| ID | Requisito | Prioridad | Estado |
| --- | --- | --- | --- |
| RF-17 | Permitir registrar un usuario con rol Cliente y validar sus datos. | Alta | Implementado |
| RF-18 | Permitir iniciar sesión con correo y contraseña y devolver un JWT. | Alta | Implementado |
| RF-19 | Mantener la sesión activa al recargar la página revalidando el token con `/api/v1/auth/me`. | Alta | Implementado |
| RF-20 | Renovar el JWT sin volver a pedir la contraseña mediante `/api/v1/auth/refresh`. | Media | Implementado |
| RF-21 | Reintentar automáticamente una petición que recibe `401` tras renovar el token. | Media | Implementado |
| RF-22 | Permitir cerrar sesión y borrar el token y la copia local de la sesión. | Alta | Implementado |
| RF-23 | Restringir funcionalidades según el rol del usuario en el frontend y en el backend. | Alta | Implementado |
| RF-24 | Almacenar contraseñas con BCrypt y no exponerlas en las respuestas. | Alta | Implementado |

### 4.4 Módulo administrativo

| ID | Requisito | Prioridad | Estado |
| --- | --- | --- | --- |
| RF-25 | Permitir al Administrador y Vendedor crear y editar productos. | Alta | Implementado |
| RF-26 | Permitir solo al Administrador eliminar productos. | Media | Implementado |
| RF-27 | Permitir al Administrador gestionar usuarios, roles y eliminación con protecciones. | Alta | Implementado |
| RF-28 | Permitir al Administrador y Vendedor ver pedidos y cambiar su estado. | Alta | Implementado |
| RF-29 | Permitir al Administrador y Vendedor ver, marcar como leído y eliminar mensajes de contacto. | Media | Implementado |
| RF-30 | Permitir ver y gestionar alertas de stock. | Media | Implementado |
| RF-31 | Mostrar reportes de ventas por periodo (`todo`, `7`, `30` días) y exportar CSV. | Media | Implementado |
| RF-32 | Generar códigos de producto automáticos por categoría (`BEB-###`, `UTI-###`, `ACC-###`). | Media | Implementado |

---

## 5. Requisitos no funcionales

| ID | Requisito | Criterio de aceptación |
| --- | --- | --- |
| RNF-01 | **Usabilidad:** interfaz clara, en español y con mensajes de error comprensibles. | Un usuario nuevo completa una compra guiado por el manual. |
| RNF-02 | **Responsividad:** adaptarse a móvil, tablet y escritorio con Bootstrap 5. | La navbar colapsa y las tablas usan scroll horizontal en pantallas pequeñas. |
| RNF-03 | **Seguridad:** JWT firmado, contraseñas BCrypt, roles y rutas protegidas. | Sin token → `401`; rol insuficiente → `403`. |
| RNF-04 | **Persistencia:** los datos de la tienda viven en la base de datos del backend. | Al recargar el navegador se conservan productos, pedidos y usuarios. |
| RNF-05 | **Mantenibilidad:** separación en capas `controller → service → repository → model`. | Cada capa tiene una responsabilidad única. |
| RNF-06 | **Compatibilidad:** API versionada `/api/v1` con alias legado `/api`. | Ambas rutas responden; Swagger documenta solo `v1`. |
| RNF-07 | **Calidad:** pruebas automatizadas con cobertura mínima acordada. | Frontend con umbral 70/50/75/75; backend con 19 pruebas verdes. |
| RNF-08 | **Rendimiento:** catálogo y panel responden en tiempos de desarrollo normales. | La carga inicial del catálogo ocurre en menos de 3 s en local. |
| RNF-09 | **Documentación:** todos los entregables en Markdown y actualizados. | ERS, manual, cobertura, APIs e integración y rúbrica disponibles. |
| RNF-10 | **Portabilidad:** ejecutable en Windows con PowerShell y en otros sistemas con los mismos comandos. | El backend usa wrapper Maven y el frontend usa npm. |

---

## 6. Casos de uso principales

### CU-01 — Comprar como invitado

| Campo | Descripción |
| --- | --- |
| **Actor** | Visitante |
| **Precondición** | El backend y el frontend están en ejecución. |
| **Flujo principal** | 1. El visitante abre el catálogo. 2. Agrega productos al carrito. 3. Revisa cantidades y total. 4. Pulsa "Finalizar compra". 5. El sistema valida stock, descuenta unidades, registra el pedido y muestra el código. |
| **Flujos alternativos** | Stock insuficiente → mensaje de error y no se crea el pedido. Carrito vacío → no se permite finalizar. |
| **Postcondición** | Pedido registrado, stock actualizado y carrito vacío. |

### CU-02 — Registrarse e iniciar sesión

| Campo | Descripción |
| --- | --- |
| **Actor** | Visitante |
| **Precondición** | Correo no registrado y datos válidos. |
| **Flujo principal** | 1. El visitante abre el registro. 2. Completa RUN, nombres, correo permitido, fecha de nacimiento, región, comuna, dirección y contraseña. 3. El sistema valida en cliente y servidor. 4. Se crea el usuario con rol Cliente y se devuelve un JWT. 5. La sesión queda activa. |
| **Flujos alternativos** | RUN inválido, correo no permitido, menor de edad, contraseña débil o correo duplicado → mensajes específicos. |
| **Postcondición** | Usuario creado y autenticado. |

### CU-03 — Administrar productos

| Campo | Descripción |
| --- | --- |
| **Actor** | Administrador o Vendedor |
| **Precondición** | Sesión con rol autorizado. |
| **Flujo principal** | 1. El usuario entra al panel. 2. Crea o edita un producto. 3. El sistema valida precio, stock y código. 4. Guarda y refresca el catálogo. |
| **Flujos alternativos** | Código duplicado → error. Vendedor intenta eliminar → `403`. |
| **Postcondición** | Catálogo actualizado. |

### CU-04 — Gestionar pedidos y stock

| Campo | Descripción |
| --- | --- |
| **Actor** | Administrador o Vendedor |
| **Precondición** | Existen pedidos o productos con stock crítico. |
| **Flujo principal** | 1. El usuario abre el panel. 2. Revisa pedidos, cambia estado o revisa alertas. 3. El sistema actualiza la información. |
| **Postcondición** | Pedidos y alertas actualizados. |

### CU-05 — Renovar sesión

| Campo | Descripción |
| --- | --- |
| **Actor** | Usuario autenticado |
| **Precondición** | Token JWT vigente. |
| **Flujo principal** | 1. El frontend detecta un `401` o restaura la sesión. 2. Llama a `POST /api/v1/auth/refresh`. 3. Guarda el token nuevo y repite la petición original. |
| **Flujos alternativos** | Token vencido o inválido → se borra la sesión y se continúa como invitado. |
| **Postcondición** | Sesión renovada sin pedir contraseña. |

---

## 7. Modelo de datos

Base relacional creada por Hibernate (`ddl-auto=update`).

### 7.1 Entidades

| Entidad | Campos principales | Relaciones |
| --- | --- | --- |
| `Usuario` | `id`, `run`, `nombre`, `apellidoPaterno`, `apellidoMaterno`, `correo`, `password`, `fechaNacimiento`, `region`, `comuna`, `direccion`, `fechaRegistro` | N:M con `Rol` mediante `usuario_roles` |
| `Rol` | `id`, `nombre` (`ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE`) | N:M con `Usuario` |
| `Producto` | `id`, `codigo`, `nombre`, `categoria`, `descripcion`, `precio`, `stock`, `stockCritico`, `urlImagen`, `altImagen` | Referenciado por pedidos y alertas |
| `Pedido` | `id`, `codigo`, `fecha`, `fechaISO`, `cliente`, `correoCliente`, `total`, `estado` | 1:N con `DetallePedido` (cascade + orphanRemoval) |
| `DetallePedido` | `id`, `productoId`, `nombreProducto`, `precioUnitario`, `cantidad`, `subtotal` | N:1 con `Pedido` |
| `MensajeContacto` | `id`, `nombre`, `correo`, `mensaje`, `estado`, `fecha`, `fechaISO`, `usuario` | Independiente |
| `AlertaStock` | `id`, `productoId`, `producto`, `stock`, `stockCritico`, `vendedor`, `estado`, `fecha`, `fechaISO` | Referencia lógica a producto |

### 7.2 Diagrama

```text
usuarios ──< usuario_roles >── roles
productos
pedidos ──< pedido_items        (1:N, cascade)
mensajes                         (independiente)
alertas_stock                    (referencia producto_id sin FK)
```

### 7.3 Datos iniciales

El `DataInitializer` carga de forma idempotente:

- 3 roles: `ROLE_ADMIN`, `ROLE_VENDEDOR`, `ROLE_CLIENTE`.
- 3 usuarios demo: `admin@duoc.cl`, `vendedor@duoc.cl`, `cliente@duoc.cl`.
- 15 productos: 5 bebidas, 9 utensilios y 1 accesorio.

---

## 8. Arquitectura de la solución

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

### 8.1 Capas del backend

1. `controller`: endpoints REST y DTOs.
2. `service`: reglas de negocio y transacciones.
3. `repository`: interfaces Spring Data JPA.
4. `model`: entidades JPA.
5. `security`: JWT, filtro, `UserDetailsService`, roles y CORS.
6. `dto`: records de entrada y salida.
7. `config`: datos iniciales y OpenAPI.
8. `exception`: manejo uniforme de errores.
9. `util`: fechas y validaciones compartidas.

### 8.2 Capas del frontend

1. `api/cliente.js`: cliente HTTP, token, refresh y mapeos.
2. `contexto/TiendaContexto.jsx`: estado global y acciones async.
3. `componentes/`: layout, navbar y piezas reutilizables.
4. `paginas/`: vistas de la aplicación.
5. `datos/`: utilidades puras (validaciones, carrito, blog, almacenamiento).

---

## 9. Reglas de negocio

| Regla | Implementación |
| --- | --- |
| RUN chileno módulo 11 | `Validaciones.runValido/calcularDv/formatearRun` |
| Correos permitidos | `@duoc.cl`, `@profesor.duoc.cl`, `@gmail.com` |
| Edad mínima 18 años | `Validaciones.validarFechaNacimiento` |
| Contraseña 6–20, sin espacios | `Validaciones.validarPassword` |
| Nombre solo letras (≥ 2) | `Validaciones.validarNombre` |
| Dirección ≥ 5 caracteres | `Validaciones.validarTextoObligatorio` |
| Código producto `ABC-###` | `ProductoService.validar` + autogeneración |
| Stock no negativo / precio válido | `ProductoService.validar` |
| Pedido descuenta stock y recalcula total | `PedidoService.crear` |
| Alerta automática en stock crítico | `PedidoService.crear` |
| Alerta manual solo si stock ≤ crítico | `AlertaService.crear` |
| Mensaje 10–500 caracteres | `MensajeService.crear` |
| No eliminar el último administrador | `UsuarioService.eliminar/cambiarRol` |
| No eliminar el usuario en sesión | `UsuarioService.eliminar` |
| Contraseña opcional al editar usuario | `UsuarioService.actualizar` |

---

## 10. Trazabilidad requisitos → implementación → pruebas

| Requisito | Implementación | Evidencia de prueba |
| --- | --- | --- |
| RF-01 a RF-09 | `src/paginas/*`, `src/componentes/Layout.jsx` | `tests/componentes/*`, E2E manual |
| RF-10 a RF-16 | `Carrito.jsx`, `TiendaContexto.jsx`, `PedidoService` | `tests/datos/tienda.spec.js`, `PedidoServiceTest` |
| RF-17 a RF-24 | `Registro.jsx`, `Login.jsx`, `AuthService`, `JwtService` | `tests/datos/usuarios.spec.js`, `ValidacionesTest`, `JwtServiceTest` |
| RF-25 a RF-32 | `Admin.jsx`, controladores y servicios | `tests/contexto/TiendaContexto.spec.jsx`, E2E manual |
| RNF-01 a RNF-10 | Arquitectura, Bootstrap, SecurityConfig, Markdown | `npm run test`, `mvn test`, documentación |

---

## 11. Criterios de aceptación globales

La entrega se considera aceptada cuando:

1. El backend compila y las **19 pruebas** JUnit pasan con `BUILD SUCCESS`.
2. El frontend compila con `npm run build` y las **37 pruebas** Jasmine/Karma
   pasan (`TOTAL: 37 SUCCESS`).
3. El catálogo muestra los **15 productos** sembrados.
4. Es posible registrarse, iniciar sesión, recargar la página y mantener la
   sesión; el refresh de JWT funciona.
5. Un cliente no accede al panel; un vendedor no accede a usuarios, reportes ni
   eliminación de productos (`403`).
6. Es posible crear un pedido y ver el descuento de stock en el panel.
7. Swagger UI documenta los endpoints `/api/v1/**`.
8. Los documentos ERS, manual de usuario, cobertura, APIs e integración y
   rúbrica están en Markdown y actualizados.

---

## 12. Supuestos y dependencias

- El entorno de evaluación dispone de JDK 21+ y Node.js 20+.
- El puerto `4040` está libre para el backend y `5173` para el frontend.
- La base H2 se puede reiniciar borrando la carpeta `data/` del backend.
- El docente evalúa con la pauta EFT de 16 indicadores (40 % encargo + 60 %
  presentación).
- Las credenciales demo son solo para evaluación y no deben usarse en
  producción.

---

## 13. Anexos

- [`README.md`](../README.md): puesta en marcha.
- [`docs/MANUAL_USUARIO.md`](MANUAL_USUARIO.md): manual con pantallazos.
- [`docs/COBERTURA_TESTING.md`](COBERTURA_TESTING.md): estrategia y resultados
  de pruebas.
- [`docs/API.md`](API.md): ejemplos de la API.
- [`docs/APIS_INTEGRACION.md`](APIS_INTEGRACION.md): integración backend ↔
  frontend.
- [`docs/RUBRICA.md`](RUBRICA.md): cumplimiento de la pauta EFT.
- [`docs/GUIA_VERIFICACION.md`](GUIA_VERIFICACION.md): checklist de verificación.
