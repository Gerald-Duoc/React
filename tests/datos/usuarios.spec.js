import {
  calcularDv,
  cerrarSesion,
  errorApellido,
  errorComuna,
  errorConfirmacion,
  errorCorreoRegistro,
  errorDireccion,
  errorFechaNacimiento,
  errorNombre,
  errorPassword,
  errorRegion,
  esAdministrador,
  formatearRun,
  iniciarSesion,
  puedeAdministrar,
  registrarUsuario,
  runValido,
  sesionActual,
} from '../../src/datos/usuarios.js';
import { instalarAlmacenFalso } from '../ayudas/almacenFalso.js';

describe('Validaciones de registro', () => {
  let falso;

  beforeEach(() => {
    falso = instalarAlmacenFalso();
  });

  afterEach(() => {
    falso.restaurar();
  });

  it('calcula el dígito verificador del RUN con módulo 11', () => {
    expect(calcularDv('11111111')).toBe('1');
    expect(calcularDv('12345678')).toBe('5');
    expect(calcularDv('1')).toBe('9');
  });

  it('acepta RUN válidos, rechaza el dígito incorrecto y los formatea', () => {
    expect(runValido('11.111.111-1')).toBeTrue();
    expect(runValido('12345678-5')).toBeTrue();
    expect(runValido('111111111')).toBeTrue();

    expect(runValido('11.111.111-2')).toBeFalse();
    expect(runValido('12345678-9')).toBeFalse();
    expect(runValido('sin-digito')).toBeFalse();

    expect(formatearRun('123456785')).toBe('12.345.678-5');
    expect(formatearRun('111111111')).toBe('11.111.111-1');
  });

  it('solo permite correos de los dominios institucionales o Gmail', () => {
    expect(errorCorreoRegistro('alumno@duoc.cl')).toBe('');
    expect(errorCorreoRegistro('docente@profesor.duoc.cl')).toBe('');
    expect(errorCorreoRegistro('persona@gmail.com')).toBe('');

    expect(errorCorreoRegistro('persona@hotmail.com')).toContain('Solo se aceptan');
    expect(errorCorreoRegistro('persona@outlook.cl')).toContain('Solo se aceptan');
    expect(errorCorreoRegistro('sin-arroba')).toContain('correo válido');
    expect(errorCorreoRegistro('')).toContain('obligatorio');
  });

  it('valida la contraseña y la dirección con sus límites', () => {
    expect(errorPassword('cafe123')).toBe('');
    expect(errorPassword('12345')).toContain('al menos 6');
    expect(errorPassword('a'.repeat(21))).toContain('20');
    expect(errorPassword('cafe 123')).toContain('espacios');
    expect(errorPassword('')).toContain('obligatoria');

    expect(errorDireccion('Av. Siempre Viva 742')).toBe('');
    expect(errorDireccion('Av.1')).toContain('al menos 5');
    expect(errorDireccion('x'.repeat(101))).toContain('100');
    expect(errorDireccion('')).toContain('obligatoria');
  });

  it('exige mayoría de edad y rechaza fechas futuras', () => {
    const menor = new Date();
    menor.setFullYear(menor.getFullYear() - 10);
    const fechaMenor = menor.toISOString().slice(0, 10);

    expect(errorFechaNacimiento('2000-01-01')).toBe('');
    expect(errorFechaNacimiento(fechaMenor)).toContain('18 años');
    expect(errorFechaNacimiento('2999-01-01')).toContain('futura');
    expect(errorFechaNacimiento('2000-02-31')).toContain('fecha válida');
    expect(errorFechaNacimiento('')).toContain('obligatoria');
  });

  it('distingue los permisos de Administrador, Vendedor y Cliente', () => {
    expect(esAdministrador({ rol: 'Administrador' })).toBeTrue();
    expect(esAdministrador({ rol: 'Vendedor' })).toBeFalse();
    expect(esAdministrador(null)).toBeFalse();

    expect(puedeAdministrar({ rol: 'Administrador' })).toBeTrue();
    expect(puedeAdministrar({ rol: 'Vendedor' })).toBeTrue();
    expect(puedeAdministrar({ rol: 'Cliente' })).toBeFalse();
    expect(puedeAdministrar(null)).toBeFalse();
  });

  it('valida nombres, apellidos, ubicación y confirmación de contraseña', () => {
    expect(errorNombre('Ana')).toBe('');
    expect(errorNombre('A')).toContain('al menos 2');
    expect(errorNombre('Ana123')).toContain('solo puede contener letras');

    expect(errorApellido('Pérez')).toBe('');
    expect(errorApellido('', 'El apellido paterno')).toContain(
      'El apellido paterno es obligatorio',
    );

    expect(errorRegion('Metropolitana de Santiago')).toBe('');
    expect(errorRegion('Región inventada')).toContain('válida');
    expect(errorComuna('Santiago', 'Metropolitana de Santiago')).toBe('');
    expect(errorComuna('Arica', 'Metropolitana de Santiago')).toContain('región elegida');
    expect(errorComuna('', 'Metropolitana de Santiago')).toContain('Selecciona una comuna');

    expect(errorConfirmacion('cafe123', 'cafe123')).toBe('');
    expect(errorConfirmacion('cafe123', 'otra123')).toContain('no coinciden');
    expect(errorConfirmacion('cafe123', '')).toContain('confirmar');
  });

  it('registra un Cliente y permite iniciar y cerrar sesión', () => {
    const nuevo = registrarUsuario({
      run: '123456785',
      nombre: 'Ana',
      apellidoPaterno: 'Pérez',
      apellidoMaterno: 'Soto',
      fechaNacimiento: '1995-04-10',
      correo: 'Ana@Gmail.com',
      password: 'cafe123',
      region: 'Metropolitana de Santiago',
      comuna: 'Santiago',
      direccion: 'Av. Siempre Viva 742',
    });

    expect(nuevo.rol).toBe('Cliente');
    expect(nuevo.run).toBe('12.345.678-5');
    expect(nuevo.correo).toBe('ana@gmail.com');

    expect(iniciarSesion('ana@gmail.com', 'incorrecta')).toBeNull();
    expect(sesionActual()).toBeNull();

    const sesion = iniciarSesion('ana@gmail.com', 'cafe123');
    expect(sesion).not.toBeNull();
    expect(sesionActual().nombre).toBe('Ana Pérez Soto');
    expect(sesionActual().rol).toBe('Cliente');

    cerrarSesion();
    expect(sesionActual()).toBeNull();
  });
});
