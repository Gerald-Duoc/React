import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import {
  errorApellido,
  errorComuna,
  errorConfirmacion,
  errorCorreoRegistro,
  errorDireccion,
  errorFechaNacimiento,
  errorNombre,
  errorPassword,
  errorRegion,
  errorRun,
  formatearRun,
  limpiarRun,
  obtenerComunas,
  obtenerRegiones,
} from '../datos/usuarios.js';

const VACIO = {
  run: '',
  fechaNacimiento: '',
  nombre: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  correo: '',
  region: '',
  comuna: '',
  direccion: '',
  password: '',
  confirmar: '',
};

export function Registro() {
  const { registrarUsuario } = useTienda();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');

  const regiones = useMemo(() => obtenerRegiones(), []);
  const comunas = useMemo(() => obtenerComunas(datos.region), [datos.region]);

  const fechaMaxima = useMemo(() => {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return hoy.getFullYear() + '-' + mes + '-' + dia;
  }, []);

  const validadores = {
    run: () => errorRun(datos.run),
    fechaNacimiento: () => errorFechaNacimiento(datos.fechaNacimiento),
    nombre: () => errorNombre(datos.nombre),
    apellidoPaterno: () => errorApellido(datos.apellidoPaterno, 'El apellido paterno'),
    apellidoMaterno: () => errorApellido(datos.apellidoMaterno, 'El apellido materno'),
    correo: () => errorCorreoRegistro(datos.correo),
    region: () => errorRegion(datos.region),
    comuna: () => errorComuna(datos.comuna, datos.region),
    direccion: () => errorDireccion(datos.direccion),
    password: () => errorPassword(datos.password),
    confirmar: () => errorConfirmacion(datos.password, datos.confirmar),
  };

  const cambiar = (campo, valor) => {
    if (mensaje) setMensaje('');
    setDatos((previos) => {
      const siguientes = { ...previos, [campo]: valor };
      if (campo === 'region') siguientes.comuna = '';
      return siguientes;
    });
    if (errores[campo]) {
      setErrores((previos) => ({ ...previos, [campo]: '' }));
    }
    if (campo === 'password' && errores.confirmar) {
      setErrores((previos) => ({ ...previos, confirmar: '' }));
    }
  };

  const validarCampo = (campo) => {
    const mensaje = validadores[campo]();
    setErrores((previos) => ({ ...previos, [campo]: mensaje }));
    return mensaje === '';
  };

  const enviar = async (event) => {
    event.preventDefault();
    setMensaje('');

    let valido = true;
    const nuevosErrores = {};
    Object.keys(validadores).forEach((campo) => {
      const mensajeCampo = validadores[campo]();
      if (mensajeCampo !== '') {
        nuevosErrores[campo] = mensajeCampo;
        valido = false;
      }
    });
    setErrores(nuevosErrores);

    if (!valido) {
      const primero = formRef.current?.querySelector('.is-invalid');
      if (primero) primero.focus();
      return;
    }

    try {
      await registrarUsuario(datos);
      window.alert('Cuenta creada correctamente. Ahora puedes iniciar sesión.');
      navigate('/login?correo=' + encodeURIComponent(datos.correo.trim().toLowerCase()));
    } catch (error) {
      setMensaje(error.message);
    }
  };

  const clase = (campo) => 'form-control' + (errores[campo] ? ' is-invalid' : '');
  const claseSelect = (campo) => 'form-select' + (errores[campo] ? ' is-invalid' : '');

  return (
    <div className="row justify-content-center">
      <div className="col-md-8 col-lg-7">
        <h1 className="mb-2 text-center">Crear cuenta</h1>
        <p className="text-muted text-center mb-4">
          Completa tus datos para comprar en Chascone Café.
        </p>

        {mensaje && (
          <div className="alert alert-danger" role="alert">
            {mensaje}
          </div>
        )}

        <form id="formRegistro" noValidate ref={formRef} onSubmit={enviar}>
          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="run" className="form-label">
                RUN
              </label>
              <input
                type="text"
                className={clase('run')}
                id="run"
                placeholder="12.345.678-9"
                maxLength="12"
                autoComplete="off"
                required
                aria-describedby="ayudaRun"
                value={datos.run}
                onChange={(event) => cambiar('run', event.target.value)}
                onBlur={() => {
                  if (limpiarRun(datos.run).length >= 2) {
                    cambiar('run', formatearRun(datos.run));
                  }
                  validarCampo('run');
                }}
              />
              {errores.run && <div className="invalid-feedback">{errores.run}</div>}
              <div className="form-text" id="ayudaRun">Puedes escribirlo sin puntos ni guion.</div>
            </div>
            <div className="col-md-6">
              <label htmlFor="fechaNacimiento" className="form-label">
                Fecha de nacimiento
              </label>
              <input
                type="date"
                className={clase('fechaNacimiento')}
                id="fechaNacimiento"
                max={fechaMaxima}
                autoComplete="bday"
                required
                aria-describedby="ayudaFechaNacimiento"
                value={datos.fechaNacimiento}
                onChange={(event) => cambiar('fechaNacimiento', event.target.value)}
                onBlur={() => validarCampo('fechaNacimiento')}
              />
              {errores.fechaNacimiento && (
                <div className="invalid-feedback">{errores.fechaNacimiento}</div>
              )}
              <div className="form-text" id="ayudaFechaNacimiento">Debes tener al menos 18 años.</div>
            </div>

            <div className="col-12">
              <label htmlFor="nombre" className="form-label">
                Nombre
              </label>
              <input
                type="text"
                className={clase('nombre')}
                id="nombre"
                autoComplete="given-name"
                required
                maxLength="50"
                value={datos.nombre}
                onChange={(event) => cambiar('nombre', event.target.value)}
                onBlur={() => validarCampo('nombre')}
              />
              {errores.nombre && <div className="invalid-feedback">{errores.nombre}</div>}
            </div>

            <div className="col-md-6">
              <label htmlFor="apellidoPaterno" className="form-label">
                Apellido paterno
              </label>
              <input
                type="text"
                className={clase('apellidoPaterno')}
                id="apellidoPaterno"
                autoComplete="family-name"
                required
                maxLength="100"
                value={datos.apellidoPaterno}
                onChange={(event) => cambiar('apellidoPaterno', event.target.value)}
                onBlur={() => validarCampo('apellidoPaterno')}
              />
              {errores.apellidoPaterno && (
                <div className="invalid-feedback">{errores.apellidoPaterno}</div>
              )}
            </div>
            <div className="col-md-6">
              <label htmlFor="apellidoMaterno" className="form-label">
                Apellido materno
              </label>
              <input
                type="text"
                className={clase('apellidoMaterno')}
                id="apellidoMaterno"
                autoComplete="family-name"
                required
                maxLength="100"
                value={datos.apellidoMaterno}
                onChange={(event) => cambiar('apellidoMaterno', event.target.value)}
                onBlur={() => validarCampo('apellidoMaterno')}
              />
              {errores.apellidoMaterno && (
                <div className="invalid-feedback">{errores.apellidoMaterno}</div>
              )}
            </div>

            <div className="col-12">
              <label htmlFor="correo" className="form-label">
                Correo electrónico
              </label>
              <input
                type="email"
                className={clase('correo')}
                id="correo"
                placeholder="nombre@duoc.cl"
                autoComplete="email"
                required
                maxLength="100"
                aria-describedby="ayudaCorreo"
                value={datos.correo}
                onChange={(event) => cambiar('correo', event.target.value)}
                onBlur={() => validarCampo('correo')}
              />
              {errores.correo && <div className="invalid-feedback">{errores.correo}</div>}
              <div className="form-text" id="ayudaCorreo">
                Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com.
              </div>
            </div>

            <div className="col-md-6">
              <label htmlFor="region" className="form-label">
                Región
              </label>
              <select
                className={claseSelect('region')}
                id="region"
                autoComplete="address-level1"
                required
                value={datos.region}
                onChange={(event) => {
                  cambiar('region', event.target.value);
                  if (errores.comuna) setErrores((previos) => ({ ...previos, comuna: '' }));
                }}
                onBlur={() => validarCampo('region')}
              >
                <option value="">Selecciona una región</option>
                {regiones.map((nombre) => (
                  <option value={nombre} key={nombre}>
                    {nombre}
                  </option>
                ))}
              </select>
              {errores.region && <div className="invalid-feedback">{errores.region}</div>}
            </div>
            <div className="col-md-6">
              <label htmlFor="comuna" className="form-label">
                Comuna
              </label>
              <select
                className={claseSelect('comuna')}
                id="comuna"
                autoComplete="address-level2"
                required
                disabled={comunas.length === 0}
                value={datos.comuna}
                onChange={(event) => {
                  cambiar('comuna', event.target.value);
                  validarCampo('comuna');
                }}
              >
                <option value="">
                  {comunas.length === 0 ? 'Selecciona una región primero' : 'Selecciona una comuna'}
                </option>
                {comunas.map((nombre) => (
                  <option value={nombre} key={nombre}>
                    {nombre}
                  </option>
                ))}
              </select>
              {errores.comuna && <div className="invalid-feedback">{errores.comuna}</div>}
            </div>

            <div className="col-12">
              <label htmlFor="direccion" className="form-label">
                Dirección
              </label>
              <input
                type="text"
                className={clase('direccion')}
                id="direccion"
                maxLength="100"
                placeholder="Calle, número, departamento"
                autoComplete="street-address"
                required
                value={datos.direccion}
                onChange={(event) => cambiar('direccion', event.target.value)}
                onBlur={() => validarCampo('direccion')}
              />
              {errores.direccion && <div className="invalid-feedback">{errores.direccion}</div>}
            </div>

            <div className="col-md-6">
              <label htmlFor="password" className="form-label">
                Contraseña
              </label>
              <input
                type="password"
                className={clase('password')}
                id="password"
                autoComplete="new-password"
                required
                minLength="6"
                maxLength="20"
                value={datos.password}
                onChange={(event) => cambiar('password', event.target.value)}
                onBlur={() => validarCampo('password')}
              />
              {errores.password && <div className="invalid-feedback">{errores.password}</div>}
              <div className="form-text">Entre 6 y 20 caracteres, sin espacios.</div>
            </div>
            <div className="col-md-6">
              <label htmlFor="confirmar" className="form-label">
                Confirmar contraseña
              </label>
              <input
                type="password"
                className={clase('confirmar')}
                id="confirmar"
                autoComplete="new-password"
                required
                minLength="6"
                maxLength="20"
                value={datos.confirmar}
                onChange={(event) => cambiar('confirmar', event.target.value)}
                onBlur={() => validarCampo('confirmar')}
              />
              {errores.confirmar && <div className="invalid-feedback">{errores.confirmar}</div>}
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 mt-4">
            Registrarse
          </button>
          <p className="text-muted mt-3 mb-0 text-center">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
