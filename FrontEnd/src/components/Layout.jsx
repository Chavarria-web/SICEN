import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { get } from '../api.js'
import { useCarga } from '../hooks.js'
import SelectorTema from './SelectorTema.jsx'

const ENLACES = {
  JefaturaDAE: [
    { a: '/censos', t: 'Censos' },
    { a: '/formularios', t: 'Formularios' },
    { a: '/colaboradores', t: 'Colaboradores' },
    { a: '/catalogos', t: 'Centros y ofertas' },
    { a: '/revision', t: 'Revisión' },
    { a: '/informes', t: 'Informes' },
  ],
  TecnicoDAE: [
    { a: '/revision', t: 'Revisión' },
    { a: '/informes', t: 'Informes' },
  ],
  Director: [{ a: '/mis-censos', t: 'Mis censos' }],
}
const NOMBRE_ROL = { JefaturaDAE: 'Jefatura DAE', TecnicoDAE: 'Técnico DAE', Director: 'Director' }

export default function Layout() {
  const { usuario, salir } = useAuth()
  const navegar = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const { datos: pendientes } = useCarga(
    () => get(`/notificaciones/destinatario/${usuario.id}/no-leidas`).catch(() => ({ noLeidas: 0 })),
    [usuario.id],
  )

  const cerrarSesion = () => {
    salir()
    navegar('/login')
  }

  return (
    <>
      <a className="enlace-saltar" href="#contenido">Saltar al contenido</a>
      <header>
        <nav className="navbar navbar-expand-md bg-body-tertiary border-bottom" aria-label="Navegación principal">
          <div className="container">
            <NavLink className="navbar-brand fw-bold" to="/">SICEN</NavLink>
            <button
              className="navbar-toggler"
              type="button"
              aria-controls="menu-principal"
              aria-expanded={abierto}
              aria-label="Mostrar u ocultar el menú"
              onClick={() => setAbierto(!abierto)}
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className={`collapse navbar-collapse${abierto ? ' show' : ''}`} id="menu-principal">
              <ul className="navbar-nav me-auto">
                {(ENLACES[usuario.rol] ?? []).map((e) => (
                  <li className="nav-item" key={e.a}>
                    <NavLink className="nav-link" to={e.a} onClick={() => setAbierto(false)}>{e.t}</NavLink>
                  </li>
                ))}
                <li className="nav-item">
                  <NavLink className="nav-link" to="/notificaciones" onClick={() => setAbierto(false)}>
                    Notificaciones
                    {pendientes?.noLeidas > 0 && <span className="badge text-bg-danger ms-1">{pendientes.noLeidas}</span>}
                  </NavLink>
                </li>
              </ul>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="small text-body-secondary">{usuario.nombre} · {NOMBRE_ROL[usuario.rol]}</span>
                <SelectorTema />
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={cerrarSesion}>Cerrar sesión</button>
              </div>
            </div>
          </div>
        </nav>
      </header>
      <main id="contenido" className="contenido-principal container py-4" tabIndex="-1">
        <Outlet />
      </main>
      <footer className="border-top py-3 text-center small text-body-secondary">
        <div className="container">SICEN · Ministerio de Educación Pública · Universidad CENFOTEC, Proyecto Integrador 1</div>
      </footer>
    </>
  )
}
