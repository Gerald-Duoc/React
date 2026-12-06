# Manual de usuario — Chascone Café

**Versión:** 2.0 · **Evaluación:** Examen Final Transversal (EFT)
**Aplicación:** tienda online full-stack (React + Spring Boot)

Este manual explica cómo usar Chascone Café desde el navegador. Incluye la
tienda pública, el registro y la sesión, el carrito, la compra y el panel
administrativo. Los pantallazos fueron tomados de la aplicación en ejecución.

---

## 1. Antes de comenzar

### 1.1 Requisitos

- Un navegador actualizado (Chrome, Edge o Firefox).
- El backend en ejecución en `http://localhost:4040`.
- El frontend en ejecución en `http://localhost:5173`.

### 1.2 Cómo levantar la aplicación

En dos terminales de PowerShell:

```powershell
# Terminal 1 — backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.2"
cd C:\react\chascone-cafe-backend
.\mvnw.cmd spring-boot:run
```

```powershell
# Terminal 2 — frontend
cd C:\react\chascone-cafe
npm.cmd run dev
```

Luego abre `http://localhost:5173` en el navegador.

### 1.3 Credenciales de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@duoc.cl` | `admin123` |
| Vendedor | `vendedor@duoc.cl` | `vendedor123` |
| Cliente | `cliente@duoc.cl` | `cliente123` |

---

## 2. Página de inicio

Al entrar a `http://localhost:5173` verás la portada con el mensaje de
bienvenida, los beneficios de comprar en Chascone Café y una selección de
productos destacados.

![Página de inicio](img/01-inicio.png)

**Elementos principales:**

- **Barra de navegación:** Inicio, Productos, Categorías, Blog, Sobre nosotros y
  Contacto.
- **Acceso a la cuenta:** botón para iniciar sesión o registrarse.
- **Carrito:** indicador con la cantidad de productos agregados.
- **Productos destacados:** Espresso, Cappuccino y Prensa Francesa.

> En pantallas pequeñas la barra se transforma en un menú desplegable (botón
> ☰). El diseño es responsivo gracias a Bootstrap 5.

---

## 3. Catálogo de productos

Abre **Productos** en la barra de navegación o visita
`http://localhost:5173/productos`.

![Catálogo de productos](img/02-productos.png)

En esta vista puedes:

1. **Buscar** por nombre en el cuadro de búsqueda (no distingue mayúsculas ni
   acentos).
2. **Filtrar por categoría** con el selector: Todas, Bebidas, Utensilios o
   Accesorios.
3. **Ordenar por precio**: menor a mayor o mayor a menor.
4. **Agregar al carrito** con el botón de cada tarjeta.
5. **Ver el detalle** haciendo clic en el nombre o la imagen del producto.

El texto inferior indica cuántos productos se están mostrando, por ejemplo
`Mostrando 15 de 15 productos`.

---

## 4. Categorías

La vista **Categorías** agrupa el catálogo en Bebidas, Utensilios y Accesorios.
Cada tarjeta muestra cuántos productos tiene la categoría y un botón para ver
solo esos productos.

![Vista de categorías](img/03-categorias.png)

Al pulsar **Ver bebidas**, **Ver utensilios** o **Ver accesorios** se abre el
catálogo con el filtro de categoría ya aplicado.

---

## 5. Detalle del producto

Haz clic en un producto del catálogo para abrir su detalle, por ejemplo
`http://localhost:5173/productos/1`.

![Detalle de un producto](img/04-detalle.png)

La página muestra:

- Imagen, nombre y categoría.
- Descripción y precio.
- Stock disponible.
- Botón **Añadir al carrito** y enlace para volver al catálogo.

---

## 6. Carrito de compras

Abre el carrito desde el ícono de la barra o visita
`http://localhost:5173/carrito`.

![Carrito con productos](img/08-carrito.png)

Acciones disponibles:

| Acción | Cómo hacerlo |
| --- | --- |
| Cambiar cantidad | Usa los botones **−** / **+** o edita la cantidad. |
| Eliminar un producto | Pulsa **Eliminar** en la fila. |
| Vaciar el carrito | Pulsa **Vaciar carrito**. |
| Finalizar compra | Pulsa **Finalizar compra**. |

Al finalizar, el sistema valida el stock, registra el pedido, muestra el código
y el total, vacía el carrito y actualiza el stock del producto.

> Si un producto no tiene stock suficiente, la compra se rechaza con un mensaje
> claro y el carrito se conserva para que puedas ajustar cantidades.

---

## 7. Registro de usuario

Abre **Registro** en la barra o visita `http://localhost:5173/registro`.

![Formulario de registro](img/06-registro.png)

Completa los campos:

- **RUN:** con o sin puntos y guion; se valida con módulo 11.
- **Nombre y apellidos:** solo letras.
- **Correo:** debe pertenecer a `@duoc.cl`, `@profesor.duoc.cl` o `@gmail.com`.
- **Fecha de nacimiento:** debes tener al menos 18 años.
- **Región y comuna:** la comuna se habilita al elegir la región.
- **Dirección:** al menos 5 caracteres.
- **Contraseña y confirmación:** entre 6 y 20 caracteres, sin espacios.

El formulario usa etiquetas asociadas, `autocomplete`, `required`, `minLength`,
`maxLength` y ayudas contextuales. Si algo está mal, verás el mensaje bajo el
campo y el borde en rojo.

Al registrarte correctamente, se crea un usuario con rol **Cliente** y la sesión
se inicia automáticamente.

---

## 8. Iniciar sesión

Abre **Iniciar sesión** o visita `http://localhost:5173/login`.

![Formulario de inicio de sesión](img/05-login.png)

1. Escribe tu correo y contraseña.
2. Pulsa **Entrar**.
3. Si las credenciales son correctas, verás tu nombre en la barra y el acceso al
   panel si tu rol lo permite.

La sesión se mantiene al recargar la página: el frontend guarda el token JWT y
lo revalida contra el backend. Si el token está por vencer, se renueva de forma
automática con `POST /api/v1/auth/refresh`.

Para cerrar sesión, pulsa **Salir** en la barra de navegación.

---

## 9. Contacto

La página **Contacto** permite enviar una consulta al equipo.

![Formulario de contacto](img/07-contacto.png)

1. Escribe tu nombre (mínimo 3 caracteres).
2. Indica un correo permitido.
3. Escribe el mensaje (entre 10 y 500 caracteres).
4. Pulsa **Enviar mensaje**.

El mensaje aparece en el panel administrativo, en la pestaña **Mensajes**, con
estado **Nuevo**.

---

## 10. Panel administrativo

El panel está disponible para usuarios con rol **Administrador** o **Vendedor**.
Ingresa con `admin@duoc.cl` / `admin123` y abre **Panel**.

### 10.1 Productos

![Panel — gestión de productos](img/09-admin-productos.png)

- Lista todos los productos con código, categoría, precio y stock.
- **Nuevo producto**: abre el formulario; si dejas el código vacío se genera
  automáticamente según la categoría.
- **Editar**: modifica los datos del producto.
- **Avisar falta de stock**: crea una alerta si el stock está en nivel crítico.
- **Eliminar**: solo visible para el Administrador.

### 10.2 Usuarios

![Panel — gestión de usuarios](img/10-admin-usuarios.png)

Solo el Administrador ve esta pestaña. Permite:

- Crear usuarios y asignar rol (Administrador, Vendedor o Cliente).
- Editar datos y cambiar el rol.
- Eliminar usuarios, con dos protecciones: no se puede eliminar al usuario en
  sesión ni al último administrador.

### 10.3 Pedidos

![Panel — gestión de pedidos](img/11-admin-pedidos.png)

- Muestra los pedidos registrados, del más reciente al más antiguo.
- Cada pedido incluye cliente, correo, total, estado y detalle de productos.
- Permite cambiar el estado (Registrado, Preparando, Enviado, Entregado, etc.).
- Permite eliminar pedidos.

### 10.4 Reportes

![Panel — reportes de ventas](img/13-admin-reportes.png)

Solo el Administrador ve esta pestaña. Muestra:

- Cantidad de pedidos, venta acumulada, unidades vendidas y ticket promedio.
- Desglose por producto, ordenado por ingreso.
- Filtro por periodo: todo, últimos 7 días o últimos 30 días.
- Exportación a CSV.

### 10.5 Alertas de stock

![Panel — alertas de stock](img/14-admin-alertas.png)

- Lista las alertas generadas cuando un producto queda en stock crítico.
- Muestra producto, stock actual, stock crítico, fecha y estado.
- Permite marcar una alerta como revisada o eliminarla.

### 10.6 Mensajes

La pestaña **Mensajes** muestra las consultas enviadas desde el formulario de
contacto. Permite marcarlas como leídas y eliminarlas.

---

## 11. Documentación de la API (Swagger)

Con el backend encendido, abre `http://localhost:4040/swagger-ui.html`.

![Swagger UI](img/12-swagger.png)

1. Despliega `POST /api/v1/auth/login`.
2. Pulsa **Try it out** y usa las credenciales demo.
3. Copia el `token` de la respuesta.
4. Pulsa **Authorize**, pega el token (sin la palabra `Bearer`) y confirma.
5. Ya puedes probar los endpoints protegidos, por ejemplo
   `GET /api/v1/auth/me` o `GET /api/v1/usuarios`.

---

## 12. Roles y permisos

| Acción | Cliente | Vendedor | Administrador |
| --- | :---: | :---: | :---: |
| Ver catálogo y detalle | ✅ | ✅ | ✅ |
| Carrito y crear pedido | ✅ | ✅ | ✅ |
| Ver sus propios pedidos | ✅ | ✅ | ✅ |
| Ver todos los pedidos | — | ✅ | ✅ |
| Crear/editar productos | — | ✅ | ✅ |
| Eliminar productos | — | — | ✅ |
| Gestionar usuarios y roles | — | — | ✅ |
| Mensajes y alertas de stock | — | ✅ | ✅ |
| Reportes de ventas | — | — | ✅ |

Si intentas una acción sin permiso, el backend responde `403` y el frontend
muestra el mensaje del servidor.

---

## 13. Preguntas frecuentes

| Problema | Solución |
| --- | --- |
| La página no carga | Verifica que el frontend esté en `5173` y el backend en `4040`. |
| "Correo o contraseña incorrectos" | Revisa las credenciales demo o regístrate. |
| El catálogo aparece vacío | Espera unos segundos: el backend está cargando los datos iniciales. |
| La sesión se cerró sola | El token venció o la base se reinició; vuelve a iniciar sesión. |
| No veo el Panel | Tu usuario no tiene rol Administrador o Vendedor. |
| Un producto no se puede comprar | No hay stock suficiente; ajusta la cantidad. |
| Swagger no autoriza | Pega el token sin la palabra `Bearer`. |
| Los cambios no se ven | Recarga con `Ctrl + F5` o usa una ventana incógnita. |

---

## 14. Cierre de sesión y buenas prácticas

- Pulsa **Salir** al terminar, especialmente en equipos compartidos.
- No uses las credenciales demo en un entorno real.
- El token se guarda en `localStorage`; en producción se recomienda evaluar
  cookies `HttpOnly`.
- La base H2 puede reiniciarse deteniendo el backend y borrando la carpeta
  `data/` del proyecto backend.

---

## 15. Índice de pantallazos

| # | Pantallazo | Archivo |
| --- | --- | --- |
| 1 | Página de inicio | `img/01-inicio.png` |
| 2 | Catálogo de productos | `img/02-productos.png` |
| 3 | Vista de categorías | `img/03-categorias.png` |
| 4 | Detalle de producto | `img/04-detalle.png` |
| 5 | Inicio de sesión | `img/05-login.png` |
| 6 | Registro | `img/06-registro.png` |
| 7 | Contacto | `img/07-contacto.png` |
| 8 | Carrito | `img/08-carrito.png` |
| 9 | Panel — productos | `img/09-admin-productos.png` |
| 10 | Panel — usuarios | `img/10-admin-usuarios.png` |
| 11 | Panel — pedidos | `img/11-admin-pedidos.png` |
| 12 | Swagger UI | `img/12-swagger.png` |
| 13 | Panel — reportes | `img/13-admin-reportes.png` |
| 14 | Panel — alertas | `img/14-admin-alertas.png` |
