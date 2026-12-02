import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import Mensaje from '../components/Mensaje.jsx'
import SelectorTema from '../components/SelectorTema.jsx'

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { usuario, ingresar } = useAuth()
  const navegar = useNavigate()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [errores, setErrores] = useState({})
  const [errorApi, setErrorApi] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (usuario) return <Navigate to="/" replace />

  const validar = () => {
    const e = {}
    if (!correo.trim()) e.correo = 'Ingrese su correo electrónico.'
    else if (!REGEX_CORREO.test(correo.trim())) e.correo = 'El correo electrónico no tiene un formato válido.'
    if (!clave) e.clave = 'Ingrese su contraseña.'
    return e
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    if (enviando) return // evita envíos duplicados
    const e = validar()
    setErrores(e)
    setErrorApi('')
    if (Object.keys(e).length) return
    setEnviando(true)
    try {
      await ingresar(correo.trim(), clave)
      navegar('/', { replace: true })
    } catch (err) {
      setErrorApi(err.message)
      setEnviando(false)
    }
  }

  return (
    <div className="login-fondo min-vh-100 d-flex flex-column">
      <header className="container py-3 d-flex justify-content-between align-items-center">
        <span className="fw-bold fs-5">SICEN</span>
        <SelectorTema />
      </header>
      <main className="container flex-grow-1 d-flex align-items-center justify-content-center py-4">
        <section className="card shadow-sm login-tarjeta" aria-labelledby="titulo-login">
          <div className="card-body p-4">
            <h1 className="h4 mb-1" id="titulo-login">Iniciar sesión</h1>
            <p className="text-body-secondary small">Sistema de gestión de censos escolares</p>
            <Mensaje>{errorApi}</Mensaje>
            <form onSubmit={enviar} noValidate>
              <div className="mb-3">
                <label htmlFor="correo" className="form-label">Correo electrónico</label>
                <input
                  id="correo" type="email" autoComplete="username"
                  className={`form-control${errores.correo ? ' is-invalid' : ''}`}
                  value={correo} onChange={(e) => setCorreo(e.target.value)}
                  aria-describedby="error-correo" aria-invalid={Boolean(errores.correo)}
                />
                <div id="error-correo" className="invalid-feedback">{errores.correo}</div>
              </div>
              <div className="mb-3">
                <label htmlFor="clave" className="form-label">Contraseña</label>
                <input
                  id="clave" type="password" autoComplete="current-password"
                  className={`form-control${errores.clave ? ' is-invalid' : ''}`}
                  value={clave} onChange={(e) => setClave(e.target.value)}
                  aria-describedby="error-clave" aria-invalid={Boolean(errores.clave)}
                />
                <div id="error-clave" className="invalid-feedback">{errores.clave}</div>
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
                {enviando ? 'Ingresando…' : 'Ingresar'}
              </button>
            </form>
          </div>
        </section>
      </main>
      <footer className="container py-3 text-center small text-body-secondary">
        Ministerio de Educación Pública · Universidad CENFOTEC
      </footer>
    </div>
  )
}
