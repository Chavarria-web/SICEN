import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { post } from '../api.js'
import Mensaje from '../components/Mensaje.jsx'

const TIPOS = ['Texto', 'Numero', 'Fecha', 'SiNo', 'SeleccionUnica', 'SeleccionMultiple']
const CON_OPCIONES = ['SeleccionUnica', 'SeleccionMultiple']
const pregunta = () => ({ texto: '', tipo: 'Texto', obligatoria: false, opciones: '' })

export default function FormularioNuevo() {
  const navegar = useNavigate()
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [esPlantilla, setEsPlantilla] = useState(false)
  const [preguntas, setPreguntas] = useState(() => Array.from({ length: 10 }, pregunta))
  const [errores, setErrores] = useState([])
  const [enviando, setEnviando] = useState(false)

  const cambiar = (i, campo, valor) => setPreguntas((p) => p.map((q, j) => (j === i ? { ...q, [campo]: valor } : q)))

  const validar = () => {
    const e = []
    if (!nombre.trim()) e.push('Ingrese el nombre del formulario.')
    if (preguntas.length < 10) e.push('El formulario necesita al menos 10 preguntas.')
    preguntas.forEach((q, i) => {
      if (!q.texto.trim()) e.push(`La pregunta ${i + 1} no tiene texto.`)
      if (CON_OPCIONES.includes(q.tipo) && q.opciones.split(',').filter((o) => o.trim()).length < 2) {
        e.push(`La pregunta ${i + 1} necesita al menos dos opciones separadas por coma.`)
      }
    })
    return e
  }

  const guardar = async (ev) => {
    ev.preventDefault()
    if (enviando) return
    const e = validar()
    setErrores(e)
    if (e.length) return
    setEnviando(true)
    try {
      await post('/formularios', {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || undefined,
        esPlantilla,
        preguntas: preguntas.map((q) => ({
          texto: q.texto.trim(),
          tipo: q.tipo,
          obligatoria: q.obligatoria,
          ...(CON_OPCIONES.includes(q.tipo) ? { opciones: q.opciones.split(',').map((o) => o.trim()).filter(Boolean) } : {}),
        })),
      })
      navegar('/formularios')
    } catch (err) {
      setErrores([err.message])
      setEnviando(false)
    }
  }

  return (
    <section aria-labelledby="t-nf">
      <h1 className="h3" id="t-nf">Nuevo formulario</h1>
      <form onSubmit={guardar} noValidate>
        <Mensaje>{errores.length ? errores.map((e) => <div key={e}>{e}</div>) : null}</Mensaje>
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label htmlFor="f-nombre" className="form-label">Nombre</label>
            <input id="f-nombre" className="form-control" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="col-md-6">
            <label htmlFor="f-desc" className="form-label">Descripción (opcional)</label>
            <input id="f-desc" className="form-control" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
          </div>
          <div className="col-12 form-check ms-2">
            <input id="f-plantilla" type="checkbox" className="form-check-input" checked={esPlantilla} onChange={(e) => setEsPlantilla(e.target.checked)} />
            <label htmlFor="f-plantilla" className="form-check-label">Guardar como plantilla reutilizable</label>
          </div>
        </div>

        <h2 className="h5">Preguntas ({preguntas.length}; mínimo 10, máximo 100)</h2>
        {preguntas.map((q, i) => (
          <div className="card card-body mb-2" key={i}>
            <div className="row g-2 align-items-end">
              <div className="col-md-6">
                <label htmlFor={`q-t-${i}`} className="form-label">Pregunta {i + 1}</label>
                <input id={`q-t-${i}`} className="form-control" value={q.texto} onChange={(e) => cambiar(i, 'texto', e.target.value)} />
              </div>
              <div className="col-md-3 col-8">
                <label htmlFor={`q-tipo-${i}`} className="form-label">Tipo</label>
                <select id={`q-tipo-${i}`} className="form-select" value={q.tipo} onChange={(e) => cambiar(i, 'tipo', e.target.value)}>
                  {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="col-md-2 col-4 form-check ms-2 ms-md-0 ps-md-5">
                <input id={`q-o-${i}`} type="checkbox" className="form-check-input" checked={q.obligatoria} onChange={(e) => cambiar(i, 'obligatoria', e.target.checked)} />
                <label htmlFor={`q-o-${i}`} className="form-check-label">Obligatoria</label>
              </div>
              <div className="col-md-1 col-12">
                <button type="button" className="btn btn-outline-danger btn-sm w-100" disabled={preguntas.length <= 10}
                  onClick={() => setPreguntas((p) => p.filter((_, j) => j !== i))} aria-label={`Quitar la pregunta ${i + 1}`}>Quitar</button>
              </div>
              {CON_OPCIONES.includes(q.tipo) && (
                <div className="col-12">
                  <label htmlFor={`q-op-${i}`} className="form-label">Opciones (separadas por coma)</label>
                  <input id={`q-op-${i}`} className="form-control" value={q.opciones} onChange={(e) => cambiar(i, 'opciones', e.target.value)} />
                </div>
              )}
            </div>
          </div>
        ))}
        <div className="d-flex flex-wrap gap-2 mt-3 acciones-moviles">
          <button type="button" className="btn btn-outline-secondary" disabled={preguntas.length >= 100} onClick={() => setPreguntas((p) => [...p, pregunta()])}>Agregar pregunta</button>
          <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar formulario'}</button>
          <Link to="/formularios" className="btn btn-link">Cancelar</Link>
        </div>
      </form>
    </section>
  )
}
