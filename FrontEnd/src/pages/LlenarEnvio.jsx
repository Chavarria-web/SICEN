import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { get, patch, put } from '../api.js'
import Cargando from '../components/Cargando.jsx'
import EstadoBadge from '../components/EstadoBadge.jsx'
import Historial from '../components/Historial.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { textoRespuesta, useCarga } from '../hooks.js'

const EDITABLES = ['Pendiente', 'EnProgreso', 'Devuelto']
const vacio = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)

export default function LlenarEnvio() {
  const { id } = useParams()
  const { datos: envio, error, cargando, recargar } = useCarga(() => get(`/envios-censo/${id}`), [id])
  if (cargando && !envio) return <Cargando />
  if (error) return <Mensaje>{error}</Mensaje>
  return <Formulario key={`${envio._id}-${envio.estado}-${envio.updatedAt}`} envio={envio} alCambiar={recargar} />
}

function Formulario({ envio, alCambiar }) {
  const editable = EDITABLES.includes(envio.estado)
  const preguntas = envio.formulario?.preguntas ?? []
  const [valores, setValores] = useState(() => {
    const m = {}
    for (const r of envio.respuestas ?? []) m[String(r.preguntaId)] = r.valor
    return m
  })
  const [faltantes, setFaltantes] = useState([])
  const [mensaje, setMensaje] = useState({ tipo: 'success', texto: '' })
  const [ocupado, setOcupado] = useState(false)
  const [version, setVersion] = useState(0)

  const poner = (pid, valor) => setValores((v) => ({ ...v, [pid]: valor }))

  const armarRespuestas = () =>
    preguntas
      .filter((p) => !vacio(valores[String(p._id)]))
      .map((p) => {
        const v = valores[String(p._id)]
        return { preguntaId: String(p._id), valor: p.tipo === 'Numero' ? Number(v) : v }
      })

  const guardar = async () => {
    await put(`/envios-censo/${envio._id}/respuestas`, { respuestas: armarRespuestas() })
  }

  const ejecutar = async (accion) => {
    if (ocupado) return
    setMensaje({ tipo: 'success', texto: '' })
    if (accion === 'enviar') {
      const f = preguntas.filter((p) => p.obligatoria && vacio(valores[String(p._id)])).map((p) => String(p._id))
      setFaltantes(f)
      if (f.length) {
        setMensaje({ tipo: 'danger', texto: `Faltan ${f.length} pregunta(s) obligatoria(s) por responder.` })
        return
      }
    }
    setOcupado(true)
    try {
      await guardar()
      if (accion === 'enviar') await patch(`/envios-censo/${envio._id}/enviar`, {})
      setMensaje({ tipo: 'success', texto: accion === 'enviar' ? 'Formulario enviado a revisión.' : 'Borrador guardado.' })
      setVersion((x) => x + 1)
      alCambiar()
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    } finally {
      setOcupado(false)
    }
  }

  const campo = (p) => {
    const pid = String(p._id)
    const val = valores[pid]
    const comunes = { id: `p-${pid}`, disabled: !editable, 'aria-invalid': faltantes.includes(pid) }
    const clase = `form-control${faltantes.includes(pid) ? ' is-invalid' : ''}`
    switch (p.tipo) {
      case 'Numero':
        return <input {...comunes} type="number" className={clase} value={val ?? ''} onChange={(e) => poner(pid, e.target.value)} />
      case 'Fecha':
        return <input {...comunes} type="date" className={clase} value={val ? String(val).slice(0, 10) : ''} onChange={(e) => poner(pid, e.target.value)} />
      case 'SiNo':
        return (
          <div role="radiogroup" aria-labelledby={`l-${pid}`}>
            {[[true, 'Sí'], [false, 'No']].map(([v, t]) => (
              <div className="form-check form-check-inline" key={t}>
                <input className="form-check-input" type="radio" name={`p-${pid}`} id={`p-${pid}-${t}`} disabled={!editable} checked={val === v} onChange={() => poner(pid, v)} />
                <label className="form-check-label" htmlFor={`p-${pid}-${t}`}>{t}</label>
              </div>
            ))}
          </div>
        )
      case 'SeleccionUnica':
        return (
          <select {...comunes} className={`form-select${faltantes.includes(pid) ? ' is-invalid' : ''}`} value={val ?? ''} onChange={(e) => poner(pid, e.target.value)}>
            <option value="">Seleccione…</option>
            {p.opciones?.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        )
      case 'SeleccionMultiple': {
        const marcadas = Array.isArray(val) ? val : []
        return (
          <div role="group" aria-labelledby={`l-${pid}`}>
            {p.opciones?.map((o) => (
              <div className="form-check" key={o}>
                <input className="form-check-input" type="checkbox" id={`p-${pid}-${o}`} disabled={!editable} checked={marcadas.includes(o)}
                  onChange={(e) => poner(pid, e.target.checked ? [...marcadas, o] : marcadas.filter((x) => x !== o))} />
                <label className="form-check-label" htmlFor={`p-${pid}-${o}`}>{o}</label>
              </div>
            ))}
          </div>
        )
      }
      default:
        return <input {...comunes} type="text" className={clase} value={val ?? ''} onChange={(e) => poner(pid, e.target.value)} />
    }
  }

  return (
    <section aria-labelledby="t-le">
      <p><Link to="/mis-censos">← Mis censos</Link></p>
      <h1 className="h3" id="t-le">{envio.formulario?.nombre}</h1>
      <p><EstadoBadge estado={envio.estado} /></p>
      {envio.estado === 'Devuelto' && <Mensaje tipo="warning">El formulario fue devuelto. Motivo: {envio.motivoDevolucion}</Mensaje>}
      {!editable && <Mensaje tipo="info">Este formulario ya no se puede modificar.</Mensaje>}
      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>

      <form onSubmit={(e) => e.preventDefault()} noValidate>
        {preguntas.map((p, i) => (
          <div className="mb-3" key={p._id}>
            <label id={`l-${p._id}`} htmlFor={`p-${p._id}`} className={`form-label fw-semibold${p.obligatoria ? ' pregunta-obligatoria' : ''}`}>
              {i + 1}. {p.texto}
            </label>
            {editable ? campo(p) : <div>{textoRespuesta(valores[String(p._id)], p.tipo)}</div>}
            {faltantes.includes(String(p._id)) && <div className="text-danger small">Esta pregunta es obligatoria.</div>}
          </div>
        ))}
        {editable && (
          <div className="d-flex flex-wrap gap-2 acciones-moviles">
            <button type="button" className="btn btn-outline-primary" disabled={ocupado} onClick={() => ejecutar('guardar')}>Guardar borrador</button>
            <button type="button" className="btn btn-primary" disabled={ocupado} onClick={() => ejecutar('enviar')}>{ocupado ? 'Procesando…' : 'Enviar a revisión'}</button>
          </div>
        )}
      </form>
      <Historial envioId={envio._id} version={version} />
    </section>
  )
}
