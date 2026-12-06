import { useEffect, useRef, useState } from 'react';
import { useTienda } from '../contexto/TiendaContexto.jsx';
import { correoPermitido, errorCorreoFormato } from '../datos/usuarios.js';
import { rutaImagen } from '../datos/almacen.js';

const LIMITE_NOMBRE = 100;
const LIMITE_MENSAJE = 500;
const MINIMO_MENSAJE = 10;
const MINIMO_NOMBRE = 3;

function errorNombreContacto(valor) {
  const v = String(valor || '').trim();
  if (v === '') return 'El nombre es obligatorio.';
  if (v.length < MINIMO_NOMBRE) return 'El nombre debe tener al menos ' + MINIMO_NOMBRE + ' caracteres.';
  if (v.length > LIMITE_NOMBRE) return 'El nombre no puede superar los ' + LIMITE_NOMBRE + ' caracteres.';
  if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'-]+$/.test(v)) return 'El nombre solo puede contener letras.';
  return '';
}

function errorCorreoContacto(valor) {
  const formato = errorCorreoFormato(valor);
  if (formato !== '') return formato;
  if (!correoPermitido(valor)) {
    return 'Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com.';
  }
  return '';
}

function errorMensajeContacto(valor) {
  const v = String(valor || '').trim();
  if (v === '') return 'El mensaje es obligatorio.';
  if (v.length < MINIMO_MENSAJE) return 'El mensaje debe tener al menos ' + MINIMO_MENSAJE + ' caracteres.';
  if (v.length > LIMITE_MENSAJE) return 'El mensaje no puede superar los ' + LIMITE_MENSAJE + ' caracteres.';
  return '';
}

export function Contacto() {
  const { sesion, enviarMensaje } = useTienda();
  const formRef = useRef(null);
  const alertaRef = useRef(null);

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [errorEnvio, setErrorEnvio] = useState('');

  useEffect(() => {
    if (sesion) {
      setNombre(sesion.nombre || '');
      setEmail(sesion.correo || '');
    }
  }, [sesion]);

  const validarNombre = () => {
    const error = errorNombreContacto(nombre);
    setErrores((previos) => ({ ...previos, nombre: error }));
    return error === '';
  };

  const validarCorreo = () => {
    const error = errorCorreoContacto(email);
    setErrores((previos) => ({ ...previos, email: error }));
    return error === '';
  };

  const validarMensaje = () => {
    const error = errorMensajeContacto(mensaje);
    setErrores((previos) => ({ ...previos, mensaje: error }));
    return error === '';
  };

  const enviar = async (event) => {
    event.preventDefault();
    setAviso('');
    setErrorEnvio('');

    const okNombre = validarNombre();
    const okCorreo = validarCorreo();
    const okMensaje = validarMensaje();

    if (!okNombre || !okCorreo || !okMensaje) {
      const primero = formRef.current?.querySelector('.is-invalid');
      if (primero) primero.focus();
      return;
    }

    const correoRespuesta = email.trim().toLowerCase();

    try {
      await enviarMensaje({
        nombre,
        correo: correoRespuesta,
        mensaje,
        usuario: sesion ? sesion.correo : '',
      });

      setNombre(sesion ? sesion.nombre || '' : '');
      setEmail(sesion ? sesion.correo || '' : '');
      setMensaje('');
      setErrores({});
      setAviso('¡Gracias! Tu mensaje fue guardado. Te responderemos a ' + correoRespuesta + '.');
      setTimeout(() => {
        alertaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 0);
    } catch (error) {
      setErrorEnvio(error.message);
    }
  };

  return (
    <>
      <h1 className="mb-4">Contacto</h1>
      <div className="row g-5">
        <div className="col-lg-7">
          <div id="alertaContacto" aria-live="polite" ref={alertaRef}>
            {errorEnvio && (
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                {errorEnvio}
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar"
                  onClick={() => setErrorEnvio('')}
                ></button>
              </div>
            )}
            {aviso && (
              <div className="alert alert-success alert-dismissible fade show" role="alert">
                {aviso}
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar"
                  onClick={() => setAviso('')}
                ></button>
              </div>
            )}
          </div>
          <form id="formContacto" noValidate ref={formRef} onSubmit={enviar}>
            <div className="mb-3">
              <label htmlFor="nombre" className="form-label">
                Nombre
              </label>
              <input
                type="text"
                className={'form-control' + (errores.nombre ? ' is-invalid' : '')}
                id="nombre"
                maxLength="100"
                autoComplete="name"
                required
                value={nombre}
                onChange={(event) => {
                  setNombre(event.target.value);
                  if (errores.nombre) setErrores((previos) => ({ ...previos, nombre: '' }));
                }}
                onBlur={validarNombre}
              />
              {errores.nombre && <div className="invalid-feedback">{errores.nombre}</div>}
              <div className="form-text">Entre 3 y 100 caracteres.</div>
            </div>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Correo electrónico
              </label>
              <input
                type="email"
                className={'form-control' + (errores.email ? ' is-invalid' : '')}
                id="email"
                autoComplete="email"
                required
                maxLength="100"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (errores.email) setErrores((previos) => ({ ...previos, email: '' }));
                }}
                onBlur={validarCorreo}
              />
              {errores.email && <div className="invalid-feedback">{errores.email}</div>}
              <div className="form-text">Solo @duoc.cl, @profesor.duoc.cl o @gmail.com.</div>
            </div>
            <div className="mb-3">
              <label htmlFor="mensaje" className="form-label">
                Mensaje
              </label>
              <textarea
                className={'form-control' + (errores.mensaje ? ' is-invalid' : '')}
                id="mensaje"
                rows="5"
                maxLength="500"
                required
                value={mensaje}
                onChange={(event) => {
                  setMensaje(event.target.value);
                  if (errores.mensaje) setErrores((previos) => ({ ...previos, mensaje: '' }));
                }}
                onBlur={validarMensaje}
              ></textarea>
              {errores.mensaje && <div className="invalid-feedback">{errores.mensaje}</div>}
              <div className="d-flex justify-content-between flex-wrap">
                <div className="form-text">Entre 10 y 500 caracteres.</div>
                <div
                  className={'form-text' + (mensaje.length >= LIMITE_MENSAJE ? ' text-danger' : '')}
                  id="contadorMensaje"
                >
                  {mensaje.length} / {LIMITE_MENSAJE} caracteres
                </div>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              Enviar mensaje
            </button>
          </form>
        </div>
        <div className="col-lg-5">
          <h5>Otros medios</h5>
          <p className="mb-1">Correo: contacto@chasonnecafe.cl</p>
          <p className="mb-1">Teléfono: +56 9 8765 4321</p>
          <p className="mb-4">Dirección: Concepción, Región del Biobío</p>
          <div className="img-placeholder" style={{ minHeight: 200 }}>
            <img
              src={rutaImagen('imagenes/Captura de pantalla 2026-09-22 172445.png')}
              alt="mapa"
              className="img-fluid"
            />
          </div>
        </div>
      </div>
    </>
  );
}
