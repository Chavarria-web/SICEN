import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { get, patch } from '../api.js'
import Cargando from '../components/Cargando.jsx'
import EstadoBadge from '../components/EstadoBadge.jsx'
import Historial from '../components/Historial.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { formatoFecha, textoRespuesta, useCarga } from '../hooks.js'

export default function RevisionDetalle() {
  const { id } = useParams()
  const { datos: envio, error, cargando, recargar } = useCarga(() => get(`/envios-censo/${id}`), [id])
  const [motivo, setMotivo] = useState('')
  const [mostrarDevolver, setMostrarDevolver] = useState(false)
  const [mensaje, setMensaje] = useState({ tipo: 'success', texto: '' })
  const [errorMotivo, setErrorMotivo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [version, setVersion] = useState(0)

  const ejecutar = async (ruta, cuerpo, texto) => {
    if (enviando) return
    setEnviando(true)
    try {
      await patch(`/envios-censo/${id}/${ruta}`, cuerpo)
      setMensaje({ tipo: 'success', texto })
      setMostrarDevolver(false)
      setMotivo('')
      setVersion((v) => v + 1)
      recargar()
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    } finally {
      setEnviando(false)
    }
  }

  const devolver = () => {
    if (!motivo.trim()) {
      setErrorMotivo('Debe indicar el motivo de la devolución.')
      return
    }
    setErrorMotivo('')
    ejecutar('devolver', { motivoDevolucion: motivo.trim() }, 'El formulario fue devuelto al centro.')
  }

  if (cargando && !envio) return <Cargando />
  if (error) return <Mensaje>{error}</Mensaje>
  const respuestas = new Map((envio.respuestas ?? []).map((r) => [String(r.preguntaId), r.valor]))

  return (
    <section aria-labelledby="t-rd">
      <p><Link to="/revision">← Volver a la lista</Link></p>
      <h1 className="h3" id="t-rd">{envio.formulario?.nombre}</h1>
      <p className="text-body-secondary">
        {envio.centroEducativo?.codigo} · {envio.centroEducativo?.nombre} · <EstadoBadge estado={envio.estado} /> · Enviado: {formatoFecha(envio.fechaEnvio, true)}
      </p>
      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
      {envio.motivoDevolucion && envio.estado === 'Devuelto' && <Mensaje tipo="warning">Motivo de devolución: {envio.motivoDevolucion}</Mensaje>}

      <dl className="row">
        {envio.formulario?.preguntas?.map((p, i) => (
          <div className="col-12 border-bottom py-2" key={p._id}>
            <dt className="fw-semibold">{i + 1}. {p.texto}</dt>
            <dd className="mb-0">{textoRespuesta(respuestas.get(String(p._id)), p.tipo)}</dd>
          </div>
        ))}
      </dl>

      {envio.estado === 'Enviado' && (
        <div className="mt-3">
          <div className="d-flex flex-wrap gap-2 acciones-moviles">
            <button type="button" className="btn btn-success" disabled={enviando} onClick={() => ejecutar('aceptar', {}, 'Formulario aceptado.')}>Aceptar</button>
            <button type="button" className="btn btn-outline-warning" disabled={enviando} onClick={() => setMostrarDevolver(!mostrarDevolver)} aria-expanded={mostrarDevolver}>Devolver para corrección</button>
          </div>
          {mostrarDevolver && (
            <div className="mt-3">
              <label htmlFor="motivo" className="form-label">Motivo de la devolución</label>
              <textarea id="motivo" rows="3" className={`form-control${errorMotivo ? ' is-invalid' : ''}`} value={motivo} onChange={(e) => setMotivo(e.target.value)} aria-describedby="e-motivo" />
              <div id="e-motivo" className="invalid-feedback">{errorMotivo}</div>
              <button type="button" className="btn btn-warning mt-2" disabled={enviando} onClick={devolver}>{enviando ? 'Enviando…' : 'Confirmar devolución'}</button>
            </div>
          )}
        </div>
      )}
      <Historial envioId={id} version={version} />
    </section>
  )
}
