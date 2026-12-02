import { act, renderHook } from '@testing-library/react';
import { TiendaProveedor, useTienda } from '../../src/contexto/TiendaContexto.jsx';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';
import { instalarApiFalsa } from '../ayudas/apiFalsa.js';
import { esperarHasta } from '../ayudas/esperar.js';

describe('Contexto de la tienda (TiendaContexto)', () => {
  let almacen;
  let apiFalsa;

  beforeEach(() => {
    spyOn(window, 'alert');
    spyOn(window, 'confirm').and.returnValue(true);
  });

  afterEach(() => {
    if (apiFalsa) apiFalsa.restaurar();
    if (almacen) almacen.restaurar();
  });

  function usarTienda(inicial = {}, opcionesApi = {}) {
    almacen = instalarAlmacenFalso(inicial);
    apiFalsa = instalarApiFalsa(opcionesApi);
    return renderHook(() => useTienda(), {
      wrapper: ({ children }) => <TiendaProveedor>{children}</TiendaProveedor>,
    });
  }

  async function iniciarComoAdmin(result) {
    await act(async () => {
      await result.current.iniciarSesion('admin@duoc.cl', 'admin123');
    });
  }

  it('carga el catálogo desde la API y mapea urlImagen a img', async () => {
    const { result } = usarTienda();

    await esperarHasta(() => expect(result.current.productos.length).toBe(15));

    const espresso = result.current.productos.find((p) => p.nombre === 'Espresso');
    expect(espresso.id).toBe('1');
    expect(espresso.codigo).toBe('BEB-001');
    expect(espresso.img).toBe('fotos/Espresso.webp');
    expect(result.current.cargando).toBeFalse();
  });

  it('finaliza el pedido, descuenta el stock y vacía el carrito', async () => {
    const { result } = usarTienda();
    await esperarHasta(() => expect(result.current.productos.length).toBe(15));

    const id = apiFalsa.idProducto('Espresso');

    act(() => {
      result.current.agregarAlCarrito(id);
    });
    await act(async () => {
      await result.current.finalizarPedido();
    });

    const espresso = apiFalsa.estado.productos.find((p) => p.nombre === 'Espresso');
    expect(espresso.stock).toBe(99);

    expect(apiFalsa.estado.pedidos.length).toBe(1);
    expect(apiFalsa.estado.pedidos[0].total).toBe(1500);
    expect(apiFalsa.estado.pedidos[0].cliente).toBe('Invitado');
    expect(apiFalsa.estado.pedidos[0].items).toEqual([
      { productoId: 1, nombre: 'Espresso', precio: 1500, cantidad: 1, subtotal: 1500 },
    ]);

    expect(result.current.carrito).toEqual([]);
    expect(window.alert).toHaveBeenCalledWith('Pedido PED-0001 registrado. Total: $1.500');
  });

  it('no permite agregar más unidades que el stock disponible', async () => {
    const producto = {
      nombre: 'Espresso',
      categoria: 'Bebidas',
      descripcion: 'Café corto',
      precio: 1500,
      stock: 2,
      stockCritico: 1,
      img: 'fotos/Espresso.webp',
    };
    const { result } = usarTienda({}, { productos: [producto] });

    await esperarHasta(() => expect(result.current.productos.length).toBe(1));

    act(() => {
      result.current.agregarAlCarrito('1');
    });
    act(() => {
      result.current.agregarAlCarrito('1');
    });
    act(() => {
      result.current.agregarAlCarrito('1');
    });

    expect(result.current.carrito).toEqual([{ id: '1', cantidad: 2 }]);
    expect(window.alert).toHaveBeenCalledWith(
      'Solo quedan 2 unidades de Espresso y ya están en tu carrito.',
    );
  });

  it('inicia sesión con el administrador, guarda el JWT y cierra sesión', async () => {
    const { result } = usarTienda();

    await esperarHasta(() => expect(result.current.productos.length).toBe(15));
    await iniciarComoAdmin(result);

    expect(result.current.sesion).not.toBeNull();
    expect(result.current.sesion.rol).toBe('Administrador');
    expect(result.current.sesion.nombre).toBe('Administrador Chascone Café');
    expect(almacen.getItem('chasonneToken')).toBe('token-1');
    await esperarHasta(() => expect(result.current.usuarios.length).toBe(3));

    act(() => {
      result.current.cerrarSesion();
    });

    expect(result.current.sesion).toBeNull();
    expect(almacen.getItem('chasonneToken')).toBeNull();
    expect(result.current.usuarios).toEqual([]);
  });

  it('restaura la sesión guardada usando /auth/me al montar', async () => {
    const { result } = usarTienda({ chasonneToken: 'token-1' });

    await esperarHasta(() => expect(result.current.sesion).not.toBeNull());

    expect(result.current.sesion.correo).toBe('admin@duoc.cl');
    expect(result.current.sesion.rol).toBe('Administrador');
    await esperarHasta(() => expect(result.current.usuarios.length).toBe(3));
  });

  it('descarta el token inválido y continúa como invitado', async () => {
    const { result } = usarTienda({ chasonneToken: 'token-invalido' });

    await esperarHasta(() => expect(result.current.cargando).toBeFalse());

    expect(result.current.sesion).toBeNull();
    expect(almacen.getItem('chasonneToken')).toBeNull();
  });

  it('crea, actualiza y elimina productos desde el panel', async () => {
    const { result } = usarTienda();
    await esperarHasta(() => expect(result.current.productos.length).toBe(15));
    await iniciarComoAdmin(result);

    await act(async () => {
      await result.current.guardarProducto({
        nombre: 'Cold Brew',
        categoria: 'Bebidas',
        descripcion: 'Café frío',
        precio: 3200,
        stock: 10,
        stockCritico: 2,
        img: 'fotos/Espresso.webp',
      });
    });
    expect(result.current.productos.length).toBe(16);

    const nuevo = result.current.productos.find((p) => p.nombre === 'Cold Brew');
    await act(async () => {
      await result.current.guardarProducto({ ...nuevo, precio: 3500 });
    });
    expect(result.current.productos.find((p) => p.id === nuevo.id).precio).toBe(3500);

    await act(async () => {
      await result.current.eliminarProducto(nuevo.id);
    });
    expect(result.current.productos.length).toBe(15);
  });

  it('envía y marca como revisada una alerta de stock bajo', async () => {
    const producto = {
      nombre: 'Espresso',
      categoria: 'Bebidas',
      descripcion: 'Café corto',
      precio: 1500,
      stock: 5,
      stockCritico: 10,
      img: 'fotos/Espresso.webp',
    };
    const { result } = usarTienda({}, { productos: [producto] });
    await esperarHasta(() => expect(result.current.productos.length).toBe(1));
    await iniciarComoAdmin(result);

    await act(async () => {
      await result.current.avisarFaltaStock('1');
    });

    expect(result.current.alertas.length).toBe(1);
    expect(result.current.alertasPendientes).toBe(1);
    expect(result.current.alertas[0].estado).toBe('pendiente');

    await act(async () => {
      await result.current.marcarAlertaRevisada(result.current.alertas[0].id);
    });

    expect(result.current.alertasPendientes).toBe(0);
    expect(result.current.alertas[0].estado).toBe('revisada');
  });

  it('registra, marca como leído y elimina mensajes de contacto', async () => {
    const { result } = usarTienda();
    await esperarHasta(() => expect(result.current.productos.length).toBe(15));
    await iniciarComoAdmin(result);

    await act(async () => {
      await result.current.enviarMensaje({
        nombre: 'Ana',
        correo: 'ana@gmail.com',
        mensaje: 'Consulta de prueba',
      });
    });

    expect(result.current.mensajes.length).toBe(1);
    expect(result.current.mensajesNuevos).toBe(1);

    const id = result.current.mensajes[0].id;
    await act(async () => {
      await result.current.marcarMensaje(id, 'Leído');
    });
    expect(result.current.mensajesNuevos).toBe(0);

    await act(async () => {
      await result.current.borrarMensaje(id);
    });
    expect(result.current.mensajes.length).toBe(0);
  });

  it('registra usuarios, cambia su rol y los elimina', async () => {
    const { result } = usarTienda();
    await esperarHasta(() => expect(result.current.productos.length).toBe(15));
    await iniciarComoAdmin(result);
    await esperarHasta(() => expect(result.current.usuarios.length).toBe(3));

    await act(async () => {
      await result.current.registrarUsuario({
        run: '12.345.678-5',
        nombre: 'Ana',
        apellidoPaterno: 'Pérez',
        apellidoMaterno: 'Soto',
        fechaNacimiento: '1995-04-10',
        correo: 'ana@gmail.com',
        password: 'cafe123',
        region: 'Metropolitana de Santiago',
        comuna: 'Santiago',
        direccion: 'Av. Siempre Viva 742',
      });
      await result.current.recargarUsuarios();
    });

    expect(result.current.usuarios.length).toBe(4);
    const nueva = result.current.usuarios.find((u) => u.correo === 'ana@gmail.com');
    expect(nueva.rol).toBe('Cliente');
    expect(nueva.run).toBe('12.345.678-5');

    await act(async () => {
      await result.current.cambiarRol(nueva.id, 'Vendedor');
    });
    expect(result.current.usuarios.find((u) => u.id === nueva.id).rol).toBe('Vendedor');

    await act(async () => {
      await result.current.eliminarUsuario(nueva.id);
    });
    expect(result.current.usuarios.length).toBe(3);
  });

  it('impide que un vendedor elimine productos', async () => {
    const { result } = usarTienda();
    await esperarHasta(() => expect(result.current.productos.length).toBe(15));

    await act(async () => {
      await result.current.iniciarSesion('vendedor@duoc.cl', 'vendedor123');
    });

    let mensaje = '';
    try {
      await act(async () => {
        await result.current.eliminarProducto('1');
      });
    } catch (error) {
      mensaje = error.message;
    }

    expect(mensaje).toContain('No autorizado');
    expect(result.current.productos.length).toBe(15);
  });
});
