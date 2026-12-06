# Guía de verificación paso a paso — EFT Chascone Café

> Tiempo estimado: 10–15 minutos. Todos los comandos son para **PowerShell** en
> Windows. La aplicación queda en `http://localhost:5173` y la API en
> `http://localhost:4040`. La ruta oficial es **`/api/v1`** (el alias `/api` se
> conserva por compatibilidad).

## Checklist rápido

| # | Qué revisar | Dónde | Resultado esperado |
| --- | --- | --- | --- |
| 1 | Backend y frontend arriba | Puertos `4040` y `5173` | Ambos escuchando |
| 2 | Seed de la base | `GET /api/v1/productos` | 15 productos |
| 3 | Swagger | `http://localhost:4040/swagger-ui.html` | `Chascone Café API` con 20 rutas `/api/v1/**` |
| 4 | Catálogo y categorías | `/productos` y `/categorias` | 15 tarjetas, “Mostrando 15 de 15” y 3 categorías |
| 5 | Login admin | `/login` | Panel visible y sesión persiste al recargar |
| 6 | Refresh de JWT | `POST /api/v1/auth/refresh` | Token nuevo sin pedir contraseña |
| 7 | Carrito y pedido | `/carrito` | Pedido creado y stock baja |
| 8 | Panel administrador | `/admin` | 6 pestañas operativas |
| 9 | Restricción vendedor | `/admin` y API | Sin Usuarios/Reportes; API responde 403 |
| 10 | Pruebas frontend | `npm.cmd test` | 37/37 SUCCESS |
| 11 | Pruebas backend | `.\mvnw.cmd -B test` | 19/19, BUILD SUCCESS |
| 12 | Build | `npm.cmd run build` | `dist/` generado |
| 13 | Documentos EFT | `docs/` | ERS, manual, cobertura, API e integración |

---

## 1. Comprobar que los servicios estén arriba

```powershell
foreach ($p in 4040, 5173) {
  $c = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
  if ($c) { "Puerto $p OK (PID $($c.OwningProcess -join ','))" }
  else { "Puerto $p CAIDO" }
}
```

Si ambos están OK, salta al paso 4. Si no, sigue desde el paso 2.

---

## 2. Levantar el backend desde cero

Abre una terminal:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
cd C:\react\chascone-cafe-backend
.\mvnw.cmd -B -DskipTests package
java -jar target\chascone-cafe-backend-1.0.0.jar
```

Espera a que el puerto `4040` responda. **Importante:** los primeros segundos el
endpoint puede devolver 0 productos mientras `DataInitializer` carga el seed.

```powershell
$listo = $false
for ($i = 0; $i -lt 40; $i++) {
  try {
    $p = Invoke-RestMethod "http://localhost:4040/api/v1/productos" -TimeoutSec 2
    if ($p.Count -ge 15) { $listo = $true; break }
  } catch { }
  Start-Sleep -Milliseconds 750
}
if ($listo) { "Backend listo con $($p.Count) productos" } else { "Revisa la consola del backend" }
```

Resultado esperado: `Backend listo con 15 productos`.

---

## 3. Levantar el frontend desde cero

En otra terminal:

```powershell
cd C:\react\chascone-cafe
npm.cmd install   # solo la primera vez
npm.cmd run dev
```

Abre `http://localhost:5173`. El frontend apunta por defecto a
`http://localhost:4040/api/v1`.

---

## 4. Verificar datos iniciales y login por API

```powershell
$productos = Invoke-RestMethod "http://localhost:4040/api/v1/productos"
"Productos: $($productos.Count)"

$login = Invoke-RestMethod -Uri "http://localhost:4040/api/v1/auth/login" `
  -Method Post -ContentType "application/json" `
  -Body '{"correo":"admin@duoc.cl","password":"admin123"}'

$h = @{ Authorization = "Bearer $($login.token)" }
"Login: $($login.usuario.nombre) / $($login.usuario.rol)"
(Invoke-RestMethod "http://localhost:4040/api/v1/usuarios" -Headers $h).Count

$refresh = Invoke-RestMethod -Uri "http://localhost:4040/api/v1/auth/refresh" `
  -Method Post -Headers $h
"Refresh OK: token nuevo de $($refresh.token.Length) caracteres"
```

Resultado esperado:

- `Productos: 15`
- `Login: Administrador / Administrador`
- `3` usuarios
- `Refresh OK: token nuevo de ... caracteres`

---

## 5. Revisar Swagger

1. Abre `http://localhost:4040/swagger-ui.html`.
2. Confirma el título **Chascone Café API** y los tags:
   Autenticación, Productos, Pedidos, Usuarios, Mensajes, Alertas de stock y
   Reportes.
3. Despliega `POST /api/v1/auth/login` → **Try it out** → usa:

   ```json
   { "correo": "admin@duoc.cl", "password": "admin123" }
   ```

4. **Execute** → respuesta `200` con un campo `token`.
5. Copia el token, pulsa **Authorize**, pégalo (sin la palabra `Bearer`) y
   confirma.
6. Ejecuta `GET /api/v1/auth/me` → debe devolver el administrador.
7. Ejecuta `POST /api/v1/auth/refresh` → devuelve un token nuevo.
8. Prueba `GET /api/v1/usuarios` → `200` con 3 usuarios.
9. Prueba `GET /api/v1/productos` sin autorizar (cierra sesión en Authorize) →
   sigue siendo público y responde `200`.

> El documento OpenAPI debe listar **20 rutas**, todas bajo `/api/v1/**`.

---

## 6. Revisar la consola H2 (opcional)

1. Abre `http://localhost:4040/h2-console`.
2. Usa:
   - **JDBC URL:** `jdbc:h2:file:./data/chascone;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH`
   - **User:** `sa`
   - **Password:** vacío
3. Deberías ver las tablas `usuarios`, `roles`, `productos`, `pedidos`,
   `pedido_items`, `mensajes` y `alertas_stock`.

Si la consola no conecta, verifica que solo haya **un** backend usando esa base
(H2 en archivo no permite dos procesos a la vez).

---

## 7. Revisar el catálogo

1. Abre `http://localhost:5173/productos`.
2. Verifica:
   - **15 tarjetas** de producto.
   - Texto **“Mostrando 15 de 15 productos”**.
   - Imágenes cargadas (sin íconos roto).
   - Buscador, filtro por categoría y orden por precio funcionando.
3. Abre `http://localhost:5173/productos/1` y revisa el detalle.
4. Abre `http://localhost:5173/categorias`:
   - Deben aparecer **Bebidas**, **Utensilios** y **Accesorios** con su conteo.
   - Al pulsar **Ver bebidas**, el catálogo se abre con `?categoria=Bebidas`.

---

## 8. Revisar login y sesión persistente

1. Entra a `http://localhost:5173/login`.
2. Ingresa `admin@duoc.cl` / `admin123`.
3. Acepta el mensaje **“Bienvenido, Administrador Chascone Café”**.
4. La barra debe mostrar **Panel** y **Salir (Administrador Chascone Café)**.
5. **Recarga la página con F5.**
6. La sesión debe mantenerse: sigue apareciendo **Salir**.

En DevTools → Application → Local Storage deben existir `chasonneToken` y
`chasonneSesion`. En Network debe aparecer `GET /api/v1/auth/me` al recargar y,
si el token está por vencer, `POST /api/v1/auth/refresh`. También puedes forzar
el refresh desde la consola:

```js
const t = localStorage.getItem('chasonneToken');
await fetch('http://localhost:4040/api/v1/auth/refresh', {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + t },
}).then((r) => r.json());
```

---

## 9. Revisar carrito, pedido y descuento de stock

1. En `/productos`, pulsa **Añadir al carrito** en *Espresso*.
   - Mensaje esperado: “Espresso agregado al carrito.”
2. Abre `/carrito`.
   - Debe aparecer Espresso, cantidad 1, subtotal `$1.500`.
3. Pulsa **Finalizar compra**.
   - Mensaje esperado: `Pedido PED-... registrado. Total: $1.500`.
4. El carrito debe quedar vacío.
5. Abre `/admin` → pestaña **Pedidos**.
   - El pedido aparece con el detalle de Espresso.
6. Vuelve a **Productos** en el panel.
   - El stock de Espresso debe haber bajado en 1.

> Estado actual de la demo: ya existe el pedido `PED-1796153301953` y Espresso
> está en stock `99`. Si repites la compra, bajará a `98`; es el comportamiento
> esperado.

### Volver a dejar la base como recién sembrada (opcional)

Detén el backend y respalda la carpeta `data`:

```powershell
$pidBackend = (Get-NetTCPConnection -LocalPort 4040 -State Listen).OwningProcess
Stop-Process -Id $pidBackend -Force

cd C:\react\chascone-cafe-backend
Rename-Item data ("data_backup_" + (Get-Date -Format 'yyyyMMdd_HHmmss'))
```

Vuelve a iniciar el backend con el comando del paso 2. Al arrancar se crean de
nuevo 15 productos, 3 usuarios y 0 pedidos. Si tenías sesión en el navegador,
cierra sesión y vuelve a entrar porque el token anterior ya no sirve.

---

## 10. Revisar el panel administrador

Con sesión de administrador, abre `http://localhost:5173/admin`. Deben existir
seis pestañas:

| Pestaña | Qué revisar |
| --- | --- |
| Productos | 15 filas, botones Editar/Eliminar/Avisar falta de stock |
| Usuarios | 3 usuarios demo y selector de rol |
| Pedidos | Pedidos registrados, detalle y cambio de estado |
| Mensajes | Bandeja con marcar como leído y eliminar |
| Reportes | Venta acumulada y descarga CSV |
| Alertas de stock | Alertas generadas por stock crítico |

Prueba rápida de CRUD: crea un producto con código `ACC-999`, guárdalo, edítalo
y elimínalo. Luego verifica que vuelven a quedar 15 productos.

---

## 11. Revisar restricciones por rol

### Vendedor en la interfaz

1. Pulsa **Salir**.
2. Entra con `vendedor@duoc.cl` / `vendedor123`.
3. Abre `/admin`.
4. Debe mostrar solo **Productos**, **Pedidos** y **Mensajes**.
5. En Productos **no** debe aparecer el botón **Eliminar**.

### Vendedor contra la API (403)

```powershell
$v = Invoke-RestMethod -Uri "http://localhost:4040/api/v1/auth/login" `
  -Method Post -ContentType "application/json" `
  -Body '{"correo":"vendedor@duoc.cl","password":"vendedor123"}'

curl.exe -s -o NUL -w "usuarios con vendedor: %{http_code}\n" `
  -H "Authorization: Bearer $($v.token)" `
  http://localhost:4040/api/v1/usuarios

curl.exe -s -o NUL -w "reportes con vendedor: %{http_code}\n" `
  -H "Authorization: Bearer $($v.token)" `
  http://localhost:4040/api/v1/reportes/ventas
```

Resultado esperado: `403` en ambos casos.

### Sin token (401)

```powershell
curl.exe -s -o NUL -w "sin token: %{http_code}\n" http://localhost:4040/api/v1/usuarios
```

Resultado esperado: `401`.

### Cliente

Entra con `cliente@duoc.cl` / `cliente123`:

- No debe ver el Panel administrativo.
- `GET /api/v1/pedidos` y `GET /api/v1/usuarios` → `403`.
- `GET /api/v1/pedidos/mis-pedidos` → `200`.

---

## 12. Revisar registro y formulario de contacto

### Registro

1. Abre `/registro`.
2. Completa con un RUN válido, correo `@duoc.cl` (o `@gmail.com`), fecha de
   nacimiento de mayor de 18 años y contraseña de 6–20 caracteres.
3. Al registrarte debe iniciar sesión como **Cliente**.
4. Si eres administrador, el usuario nuevo aparece en la pestaña **Usuarios**.

### Contacto

1. Abre `/contacto` y envía un mensaje.
2. Entra como administrador o vendedor a `/admin` → **Mensajes**.
3. El mensaje debe aparecer como **Nuevo**; márcalo como leído y elimínalo.

---

## 13. Ejecutar pruebas y build

### Frontend

```powershell
cd C:\react\chascone-cafe
npm.cmd test
```

Resultado esperado:

```text
TOTAL: 37 SUCCESS
Statements   : 76.26 % ( 588/771 )
Branches     : 59.16 % ( 339/573 )
Functions    : 80.93 % ( 174/215 )
Lines        : 80.11 % ( 536/669 )
```

Abre `coverage/index.html` si quieres mostrar el reporte visual.

### Backend

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
cd C:\react\chascone-cafe-backend
.\mvnw.cmd -B test
```

Resultado esperado:

```text
Tests run: 19, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### Build de producción

```powershell
cd C:\react\chascone-cafe
npm.cmd run build
```

Resultado esperado: compilación de Vite en pocos segundos y carpeta `dist/`
generada.

---

## 14. Revisar la documentación

Archivos que debes mostrar:

| Archivo | Contenido |
| --- | --- |
| `README.md` | Puesta en marcha full-stack, roles, rutas y pruebas |
| `docs/ERS.md` | ERS V2: alcance, requisitos, casos de uso y modelo |
| `docs/MANUAL_USUARIO.md` | Manual con 14 pantallazos reales |
| `docs/COBERTURA_TESTING.md` | Estrategia, 56 pruebas y cobertura |
| `docs/API.md` | Ejemplos de petición/respuesta por endpoint |
| `docs/APIS_INTEGRACION.md` | Integración backend ↔ frontend y flujos |
| `docs/RUBRICA.md` | 16 indicadores EFT con evidencias y guion |
| `docs/EV3.md` | Arquitectura, modelo, JWT, flujos y E2E |
| `docs/GUIA_VERIFICACION.md` | Esta guía |

Repositorios:

- Frontend: <https://github.com/Gerald-Duoc/React.git>
- Backend: <https://github.com/Gerald-Duoc/chascone-cafe-backend.git>

---

## 15. Problemas comunes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `JAVA_HOME` no reconocido | Variable no definida | `$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"` |
| Puerto 4040 ocupado | Otro backend activo | Ver paso 1 y detener el PID |
| API responde 0 productos | Seed aún cargando | Esperar 5–10 s y repetir |
| 401 con un token que antes servía | Base reiniciada o token vencido | Cerrar sesión y volver a entrar |
| CORS bloqueado | Frontend en un puerto no permitido | Usar `5173` (dev) o `4173` (preview) |
| H2 no conecta | Dos procesos usando la misma BD | Dejar solo un backend |
| Cambios no visibles | Caché del navegador | `Ctrl + F5` o ventana incógnita |
| Alerta de stock no aparece | Stock todavía sobre el crítico | El pedido debe dejar el stock en el nivel crítico o menos |
