import { act, renderHook, waitFor } from '@testing-library/react';
import { TiendaProveedor, useTienda } from '../../src/contexto/TiendaContexto.jsx';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';

describe('Contexto de la tienda (TiendaContexto)', () => {
  let falso;

  beforeEach(() => {
    spyOn(window, 'alert');
    spyOn(window, 'confirm').and.returnValue(true);
  });

  afterEach(() => {
    falso.restaurar();
  });

  function usarTienda(inicial = {}) {
    falso = instalarAlmacenFalso(inicial);
    return renderHook(() => useTienda(), {
      wrapper: ({ children }) => <TiendaProveedor>{children}</TiendaProveedor>,
    });
  }

  it('finaliza el pedido, descuenta el stock y vacía el carrito', async () => {
    const { result } = usarTienda();

    await waitFor(() => expect(result.current.productos.length).toBe(15));

    act(() => {
      result.current.agregarAlCarrito('espresso');
    });
    act(() => {
      result.current.finalizarPedido();
    });

    const productos = JSON.parse(falso.getItem('chasonneProductos'));
    expect(productos.find((p) => p.id === 'espresso').stock).toBe(99);

    const pedidos = JSON.parse(falso.getItem('chasonnePedidos'));
    expect(pedidos.length).toBe(1);
    expect(pedidos[0].total).toBe(1500);
    expect(pedidos[0].cliente).toBe('Invitado');
    expect(pedidos[0].items).toEqual([
      { id: 'espresso', nombre: 'Espresso', precio: 1500, cantidad: 1 },
    ]);

    expect(result.current.carrito).toEqual([]);
    expect(window.alert).toHaveBeenCalledWith('Pedido ' + pedidos[0].id + ' registrado. Total: $1.500');
  });

  it('no permite agregar más unidades que el stock disponible', async () => {
    const producto = {
      id: 'espresso',
      nombre: 'Espresso',
      categoria: 'Bebidas',
      descripcion: 'Café corto',
      precio: 1500,
      stock: 2,
      stockCritico: 1,
      img: 'fotos/Espresso.webp',
    };
    const { result } = usarTienda({ chasonneProductos: [producto] });

    await waitFor(() => expect(result.current.productos.length).toBe(1));

    act(() => {
      result.current.agregarAlCarrito('espresso');
    });
    act(() => {
      result.current.agregarAlCarrito('espresso');
    });
    act(() => {
      result.current.agregarAlCarrito('espresso');
    });

    expect(result.current.carrito).toEqual([{ id: 'espresso', cantidad: 2 }]);
    expect(window.alert).toHaveBeenCalledWith(
      'Solo quedan 2 unidades de Espresso y ya están en tu carrito.',
    );
  });

  it('inicia y cierra sesión con el administrador sembrado', async () => {
    const { result } = usarTienda();

    await waitFor(() => expect(result.current.usuarios.length).toBe(1));

    act(() => {
      result.current.iniciarSesion('admin@duoc.cl', 'admin123');
    });

    expect(result.current.sesion).not.toBeNull();
    expect(result.current.sesion.rol).toBe('Administrador');
    expect(result.current.sesion.nombre).toBe('Administrador Chascone Café');
    expect(falso.getItem('chasonneSesion')).not.toBeNull();

    act(() => {
      result.current.cerrarSesion();
    });

    expect(result.current.sesion).toBeNull();
    expect(falso.getItem('chasonneSesion')).toBeNull();
  });

  it('crea, actualiza y elimina productos desde el panel', async () => {
    const { result } = usarTienda();
    await waitFor(() => expect(result.current.productos.length).toBe(15));

    const nuevo = {
      id: 'nuevo',
      nombre: 'Cold Brew',
      categoria: 'Bebidas',
      descripcion: 'Café frío',
      precio: 3200,
      stock: 10,
      stockCritico: 2,
      img: 'fotos/Espresso.webp',
    };

    act(() => {
      result.current.guardarProducto(nuevo);
    });
    expect(result.current.productos.length).toBe(16);

    act(() => {
      result.current.guardarProducto({ ...nuevo, precio: 3500 });
    });
    expect(result.current.productos.find((p) => p.id === 'nuevo').precio).toBe(3500);

    act(() => {
      result.current.eliminarProducto('nuevo');
    });
    expect(result.current.productos.length).toBe(15);
  });

  it('envía y marca como revisada una alerta de stock bajo', async () => {
    const producto = {
      id: 'espresso',
      nombre: 'Espresso',
      categoria: 'Bebidas',
      descripcion: 'Café corto',
      precio: 1500,
      stock: 5,
      stockCritico: 10,
      img: 'fotos/Espresso.webp',
    };
    const { result } = usarTienda({ chasonneProductos: [producto] });

    await waitFor(() => expect(result.current.productos.length).toBe(1));

    act(() => {
      result.current.avisarFaltaStock('espresso');
    });

    expect(result.current.alertas.length).toBe(1);
    expect(result.current.alertasPendientes).toBe(1);
    expect(result.current.alertas[0].estado).toBe('pendiente');

    act(() => {
      result.current.marcarAlertaRevisada(result.current.alertas[0].id);
    });

    expect(result.current.alertasPendientes).toBe(0);
    expect(result.current.alertas[0].estado).toBe('revisada');
  });

  it('registra, marca como leído y elimina mensajes de contacto', async () => {
    const { result } = usarTienda();
    await waitFor(() => expect(result.current.productos.length).toBe(15));

    act(() => {
      result.current.enviarMensaje({
        nombre: 'Ana',
        correo: 'ana@gmail.com',
        mensaje: 'Consulta de prueba',
      });
    });

    expect(result.current.mensajes.length).toBe(1);
    expect(result.current.mensajesNuevos).toBe(1);

    const id = result.current.mensajes[0].id;
    act(() => {
      result.current.marcarMensaje(id, 'Leído');
    });
    expect(result.current.mensajesNuevos).toBe(0);

    act(() => {
      result.current.borrarMensaje(id);
    });
    expect(result.current.mensajes.length).toBe(0);
  });

  it('registra usuarios, cambia su rol y los elimina', async () => {
    const { result } = usarTienda();
    await waitFor(() => expect(result.current.usuarios.length).toBe(1));

    act(() => {
      result.current.registrarUsuario({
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
    });

    expect(result.current.usuarios.length).toBe(2);
    const nueva = result.current.usuarios.find((u) => u.correo === 'ana@gmail.com');
    expect(nueva.rol).toBe('Cliente');
    expect(nueva.run).toBe('12.345.678-5');

    act(() => {
      result.current.cambiarRol(nueva.id, 'Vendedor');
    });
    expect(result.current.usuarios.find((u) => u.id === nueva.id).rol).toBe('Vendedor');

    act(() => {
      result.current.eliminarUsuario(nueva.id);
    });
    expect(result.current.usuarios.length).toBe(1);
  });
});
