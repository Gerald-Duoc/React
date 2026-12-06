import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import { nombreCompleto } from '../datos/usuarios.js';
import { errorCorreoLogin, errorPassword } from '../datos/usuarios.js';

export function Login() {
  const { iniciarSesion } = useTienda();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formRef = useRef(null);

  const [correo, setCorreo] = useState(searchParams.get('correo') || '');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({ correo: '', password: '' });
  const [mensaje, setMensaje] = useState('');
  const passwordRef = useRef(null);

  useEffect(() => {
    const precargado = searchParams.get('correo');
    if (precargado) {
      setCorreo(precargado);
      passwordRef.current?.focus();
    }
  }, [searchParams]);

  const validarCorreo = () => {
    const error = errorCorreoLogin(correo);
    setErrores((previos) => ({ ...previos, correo: error }));
    return error === '';
  };

  const validarPassword = () => {
    const error = errorPassword(password);
    setErrores((previos) => ({ ...previos, password: error }));
    return error === '';
  };

  const enviar = async (event) => {
    event.preventDefault();
    setMensaje('');

    const okCorreo = validarCorreo();
    const okPassword = validarPassword();
    if (!okCorreo || !okPassword) {
      const primero = formRef.current?.querySelector('.is-invalid');
      if (primero) primero.focus();
      return;
    }

    try {
      const usuario = await iniciarSesion(correo, password);
      window.alert('Bienvenido, ' + (usuario.nombre || nombreCompleto(usuario)) + '.');
      navigate('/');
    } catch (error) {
      setMensaje(error.message);
      setErrores((previos) => ({ ...previos, correo: error.message }));
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6 col-lg-5">
        <h1 className="mb-4 text-center">Iniciar sesión</h1>
        {mensaje && (
          <div className="alert alert-danger" role="alert">
            {mensaje}
          </div>
        )}
        <form id="formLogin" noValidate ref={formRef} onSubmit={enviar}>
          <div className="mb-3">
            <label htmlFor="correo" className="form-label">
              Correo electrónico
            </label>
            <input
              type="email"
              className={'form-control' + (errores.correo ? ' is-invalid' : '')}
              id="correo"
              autoComplete="username"
              required
              maxLength="100"
              value={correo}
              onChange={(event) => {
                setCorreo(event.target.value);
                setMensaje('');
                if (errores.correo) setErrores((previos) => ({ ...previos, correo: '' }));
              }}
              onBlur={validarCorreo}
            />
            {errores.correo && <div className="invalid-feedback">{errores.correo}</div>}
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Contraseña
            </label>
            <input
              type="password"
              className={'form-control' + (errores.password ? ' is-invalid' : '')}
              id="password"
              autoComplete="current-password"
              required
              minLength="6"
              maxLength="20"
              ref={passwordRef}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setMensaje('');
                if (errores.password) setErrores((previos) => ({ ...previos, password: '' }));
              }}
              onBlur={validarPassword}
            />
            {errores.password && <div className="invalid-feedback">{errores.password}</div>}
          </div>
          <button type="submit" className="btn btn-primary w-100">
            Ingresar
          </button>
          <p className="text-muted mt-3 mb-0 text-center">
            ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
