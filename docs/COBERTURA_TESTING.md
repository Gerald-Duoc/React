# Documento de cobertura del testing — Chascone Café

**Versión:** 2.0 · **Evaluación:** Examen Final Transversal (EFT)
**Fecha:** diciembre de 2026

Este documento describe la estrategia de pruebas, el entorno, los casos
implementados y los resultados de cobertura del frontend y del backend.

---

## 1. Objetivo

Demostrar que la aplicación fue verificada con pruebas automatizadas y manuales,
cubriendo la lógica de negocio, el estado global, los componentes React, las
validaciones, la seguridad JWT y la integración con la API REST.

---

## 2. Resumen de resultados

| Capa | Herramienta | Pruebas | Resultado |
| --- | --- | --- | --- |
| Frontend | Jasmine 4 + Karma 6 | **37** | `TOTAL: 37 SUCCESS` |
| Backend | JUnit 5 + Mockito | **19** | `Tests run: 19, Failures: 0, Errors: 0` |
| **Total** | — | **56** | **56/56 exitosas** |

### Cobertura del frontend (última ejecución)

| Métrica | Cobertura | Umbral configurado | Estado |
| --- | ---: | ---: | --- |
| Sentencias | **76,26 %** (588/771) | 70 % | ✅ |
| Ramas | **59,16 %** (339/573) | 50 % | ✅ |
| Funciones | **80,93 %** (174/215) | 75 % | ✅ |
| Líneas | **80,11 %** (536/669) | 75 % | ✅ |

> El reporte HTML se genera en `coverage/index.html` y el archivo `lcov.info` en
> `coverage/lcov.info`.

---

## 3. Estrategia de pruebas

### 3.1 Pirámide aplicada

```text
        ▲
       / \        Pruebas E2E manuales (navegador + API real)
      /---\       Pruebas de componentes (React + Testing Library)
     /-----\      Pruebas de contexto / integración con API falsa
    /-------\     Pruebas unitarias de lógica pura (datos, validaciones, JWT)
   /---------\
```

- **Unitarias:** validaciones, carrito, reportes, blog, JWT, reglas de pedidos.
- **Integración:** contexto global contra una API falsa en memoria que imita el
  backend (JWT, roles, stock, CRUD).
- **Componentes:** render de React con Testing Library y Jasmine DOM.
- **E2E manual:** recorrido completo en navegador contra el backend real.

### 3.2 Aislamiento

- Las pruebas **no requieren el backend encendido**: `tests/ayudas/apiFalsa.js`
  reemplaza `window.fetch`.
- `tests/ayudas/almacenFalso.js` reemplaza `localStorage`.
- `tests/ayudas/descarga.js` intercepta la descarga de CSV.
- Se usan spies de Jasmine sobre `alert` y `confirm`.

---

## 4. Pruebas del frontend (37)

### 4.1 Distribución por suite

| Suite | Archivo | Casos | Qué verifica |
| --- | --- | :---: | --- |
| Validaciones de registro | `tests/datos/usuarios.spec.js` | 8 | RUN módulo 11, dominios de correo, contraseña, edad, región/comuna, roles |
| Catálogo de productos | `tests/datos/productos.spec.js` | 4 | Búsqueda sin acentos, filtro, orden, códigos, stock |
| Carrito, reportes y CSV | `tests/datos/tienda.spec.js` | 4 | Carrito, reporte de ventas, exportación CSV, mensajes |
| Blog | `tests/datos/blog.spec.js` | 2 | Búsqueda y filtro de artículos |
| Contexto de la tienda | `tests/contexto/TiendaContexto.spec.jsx` | 11 | Catálogo API, pedido/stock, sesión JWT, restauración, refresh, CRUD, alertas, mensajes, usuarios, 403 |
| Productos (componente) | `tests/componentes/Productos.spec.jsx` | 2 | 15 tarjetas, filtro en vivo, agregar al carrito |
| Carrito (componente) | `tests/componentes/Carrito.spec.jsx` | 3 | Estado vacío, cantidades y total, finalizar compra |
| Layout / navbar | `tests/componentes/Layout.spec.jsx` | 3 | Menú móvil, sesión JWT, cierre de sesión |
| **Total** | | **37** | |

### 4.2 Casos destacados

- **RUN:** acepta `12.345.678-5`, rechaza dígito verificador incorrecto y
  rechaza RUN vacío.
- **Correos:** acepta `@duoc.cl`, `@profesor.duoc.cl` y `@gmail.com`; rechaza
  otros dominios.
- **Contraseña:** exige 6–20 caracteres y prohíbe espacios.
- **Edad:** rechaza menores de 18 años y fechas futuras.
- **Carrito:** calcula total, cambia cantidades y vacía el carrito.
- **Pedido:** descuenta stock, registra el pedido y muestra alerta.
- **Sesión:** guarda el token, restaura con `/auth/me`, renueva con
  `/auth/refresh` y cierra sesión.
- **Permisos:** una respuesta `403` se propaga como error controlado.

### 4.3 Cómo ejecutar

```powershell
cd C:\react\chascone-cafe
npm.cmd test          # ejecución única + cobertura
npm.cmd run test:watch  # modo interactivo
```

Salida esperada:

```text
TOTAL: 37 SUCCESS
Statements   : 76.26 % ( 588/771 )
Branches     : 59.16 % ( 339/573 )
Functions    : 80.93 % ( 174/215 )
Lines        : 80.11 % ( 536/669 )
```

---

## 5. Pruebas del backend (19)

### 5.1 Distribución

| Suite | Archivo | Casos | Qué verifica |
| --- | --- | :---: | --- |
| Validaciones | `src/test/java/.../util/ValidacionesTest.java` | 11 | RUN, DV, formato, correos, contraseña, edad, nombres y textos |
| JWT | `src/test/java/.../security/JwtServiceTest.java` | 3 | Generación, token expirado y token de otro usuario |
| Pedidos | `src/test/java/.../service/PedidoServiceTest.java` | 5 | Total, stock, pedido vacío, stock insuficiente, alerta y producto inexistente |
| **Total** | | **19** | |

### 5.2 Casos destacados

- `ValidacionesTest`: 11 casos sobre RUN módulo 11, dominios permitidos,
  contraseña 6–20 sin espacios, mayoría de edad y nombres con acentos.
- `JwtServiceTest`: genera un token con el correo, rechaza tokens expirados y
  rechaza tokens de otro usuario.
- `PedidoServiceTest`:
  - Crea el pedido, calcula el total y descuenta stock.
  - Rechaza un pedido sin productos.
  - Rechaza cantidades mayores al stock disponible.
  - Genera una alerta cuando el stock queda crítico.
  - Informa cuando el producto no existe.

### 5.3 Cómo ejecutar

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
cd C:\react\chascone-cafe-backend
.\mvnw.cmd -B test
```

Salida esperada:

```text
[INFO] Tests run: 19, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

Los reportes se generan en `target/surefire-reports/`.

---

## 6. Pruebas de integración y E2E manual

Se verificó contra la API real y el frontend en ejecución:

| Flujo | Resultado esperado | Estado |
| --- | --- | --- |
| `GET /api/v1/productos` | 15 productos | ✅ |
| `POST /api/v1/auth/login` (3 roles) | `200` + JWT | ✅ |
| `GET /api/v1/auth/me` | Usuario del token | ✅ |
| `POST /api/v1/auth/refresh` | Token nuevo | ✅ |
| `GET /api/v1/usuarios` sin token | `401` | ✅ |
| `GET /api/v1/usuarios` como vendedor | `403` | ✅ |
| `POST /api/v1/pedidos` | Pedido creado y stock descontado | ✅ |
| `GET /api/v1/reportes/ventas` como admin | Reporte con totales | ✅ |
| Swagger UI | Solo rutas `/api/v1/**` | ✅ |
| Recarga con sesión activa | Sesión persiste | ✅ |

---

## 7. Cobertura no medida y justificación

| Módulo | Motivo |
| --- | --- |
| `Admin.jsx` | Componente grande con muchos formularios; se valida funcionalmente en E2E y mediante el contexto. |
| `cliente.js` (ramas de red) | Los caminos de error de red se cubren parcialmente con la API falsa. |
| Controladores Spring | Se validan con la API real y Swagger; no hay `@WebMvcTest` dedicado. |
| Configuración de seguridad | Se verifica con peticiones reales `401`/`403`. |

---

## 8. Mejoras futuras

1. Agregar `@SpringBootTest` + `MockMvc` para los controladores.
2. Añadir pruebas de componentes para `Admin.jsx` y `Registro.jsx`.
3. Medir cobertura del backend con JaCoCo y fijar un umbral mínimo.
4. Automatizar el E2E con Playwright o Cypress.
5. Incorporar pruebas de accesibilidad con axe.

---

## 9. Evidencias

| Evidencia | Ubicación |
| --- | --- |
| Reporte HTML de cobertura | `coverage/index.html` |
| Datos de cobertura | `coverage/lcov.info` |
| Reportes JUnit | `target/surefire-reports/` |
| Suites frontend | `tests/**/*.spec.js(x)` |
| Suites backend | `src/test/java/com/chascone/cafe/**` |
| Pantallazos del manual | `docs/img/` |
