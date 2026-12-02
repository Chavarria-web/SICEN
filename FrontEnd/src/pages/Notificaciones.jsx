import { useState } from 'react'
import { get, patch } from '../api.js'
import { useAuth } from '../AuthContext.jsx'
import Cargando from '../components/Cargando.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { formatoFecha, useCarga } from '../hooks.js'

export default function Notificaciones() {
  const { usuario } = useAuth()
  const { datos, error, cargando, recargar } = useCarga(() => get(`/notificaciones/destinatario/${usuario.id}?limite=50`), [usuario.id])
  const [mensaje, setMensaje] = useState('')

  const marcar = async (ruta, texto) => {
    try {
      await patch(ruta, {})
      setMensaje(texto)
      recargar()
    } catch (e) {
      setMensaje(e.message)
    }
  }

  return (
    <section aria-labelledby="t-not">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0" id="t-not">Notificaciones</h1>
        <button type="button" className="btn btn-outline-secondary btn-sm" disabled={!datos?.some((n) => !n.leida)}
          onClick={() => marcar(`/notificaciones/destinatario/${usuario.id}/leer-todas`, 'Todas las notificaciones fueron marcadas como leídas.')}>Marcar todas como leídas</button>
      </div>
      <Mensaje tipo="info">{mensaje}</Mensaje>
      <Mensaje>{error}</Mensaje>
      {cargando && !datos ? <Cargando /> : (
        <ul className="list-group">
          {datos?.length === 0 && <li className="list-group-item text-body-secondary">No tiene notificaciones.</li>}
          {datos?.map((n) => (
            <li key={n._id} className="list-group-item d-flex flex-wrap justify-content-between align-items-start gap-2">
              <div>
                <span className={`badge me-2 text-bg-${n.tipo === 'Alerta' ? 'warning' : 'info'}`}>{n.tipo}</span>
                <span className={n.leida ? '' : 'fw-bold'}>{n.mensaje}</span>
                <div className="small text-body-secondary">{n.censo?.nombre ? `${n.censo.nombre} · ` : ''}{formatoFecha(n.fecha, true)}</div>
              </div>
              {!n.leida && <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => marcar(`/notificaciones/${n._id}/leer`, 'Notificación marcada como leída.')}>Marcar como leída</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
