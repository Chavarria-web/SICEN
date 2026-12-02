import { useState } from 'react'
import { del, get, patch, post } from '../api.js'
import Cargando from '../components/Cargando.jsx'
import EstadoBadge from '../components/EstadoBadge.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { formatoFecha, useCarga } from '../hooks.js'

const TRANSICIONES = {
  Borrador: ['Abierto', 'Anulado'],
  Abierto: ['Pausado', 'Cerrado', 'Anulado'],
  Pausado: ['Abierto', 'Cerrado', 'Anulado'],
  Cerrado: [],
  Anulado: [],
}
const VACIO = { nombre: '', anio: new Date().getFullYear(), fechaApertura: '', fechaCierre: '', asignaciones: [{ formulario: '', ofertaEducativa: '' }] }

export default function Censos() {
  const censos = useCarga(() => get('/censos'))
  const catalogos = useCarga(async () => {
    const [formularios, ofertas] = await Promise.all([get('/formularios'), get('/ofertas-educativas')])
    return { formularios, ofertas }
  })
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState([])
  const [mensaje, setMensaje] = useState({ tipo: 'success', texto: '' })
  const [enviando, setEnviando] = useState(false)
  const [ocupado, setOcupado] = useState('')
  const [confirmarId, setConfirmarId] = useState('')
  const [avances, setAvances] = useState({})

  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }))
  const cambiarAsig = (i, campo, valor) =>
    setForm((f) => ({ ...f, asignaciones: f.asignaciones.map((a, j) => (j === i ? { ...a, [campo]: valor } : a)) }))

  const validar = () => {
    const e = []
    if (!form.nombre.trim()) e.push('Ingrese el nombre del censo.')
    if (!form.anio || form.anio < 2000) e.push('Ingrese un año válido.')
    if (form.fechaApertura && form.fechaCierre && form.fechaCierre < form.fechaApertura) e.push('La fecha de cierre no puede ser anterior a la de apertura.')
    if (form.asignaciones.some((a) => !a.formulario || !a.ofertaEducativa)) e.push('Cada asignación debe tener formulario y oferta educativa.')
    return e
  }

  const crear = async (ev) => {
    ev.preventDefault()
    if (enviando) return
    const e = validar()
    setErrores(e)
    if (e.length) return
    setEnviando(true)
    try {
      const cuerpo = { nombre: form.nombre.trim(), anio: Number(form.anio), asignaciones: form.asignaciones }
      if (form.fechaApertura) cuerpo.fechaApertura = form.fechaApertura
      if (form.fechaCierre) cuerpo.fechaCierre = form.fechaCierre
      await post('/censos', cuerpo)
      setMensaje({ tipo: 'success', texto: 'Censo creado en estado Borrador.' })
      setForm(VACIO)
      setMostrarForm(false)
      censos.recargar()
    } catch (err) {
      setErrores([err.message])
    } finally {
      setEnviando(false)
    }
  }

  const accion = async (id, fn, texto) => {
    setOcupado(id)
    setMensaje({ tipo: 'success', texto: '' })
    try {
      await fn()
      setMensaje({ tipo: 'success', texto })
      censos.recargar()
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    } finally {
      setOcupado('')
      setConfirmarId('')
    }
  }

  const verAvance = async (id) => {
    try {
      const r = await get(`/censos/${id}/avance`)
      setAvances((a) => ({ ...a, [id]: r }))
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    }
  }

  return (
    <section aria-labelledby="t-censos">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0" id="t-censos">Censos</h1>
        <button type="button" className="btn btn-primary" onClick={() => setMostrarForm(!mostrarForm)} aria-expanded={mostrarForm}>
          {mostrarForm ? 'Cancelar' : 'Nuevo censo'}
        </button>
      </div>
      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
      <Mensaje>{censos.error || catalogos.error}</Mensaje>

      {mostrarForm && (
        <form className="card card-body mb-4" onSubmit={crear} noValidate>
          <h2 className="h5">Nuevo censo</h2>
          <Mensaje>{errores.length ? errores.map((e) => <div key={e}>{e}</div>) : null}</Mensaje>
          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="c-nombre" className="form-label">Nombre</label>
              <input id="c-nombre" className="form-control" value={form.nombre} onChange={(e) => cambiar('nombre', e.target.value)} />
            </div>
            <div className="col-md-2">
              <label htmlFor="c-anio" className="form-label">Año</label>
              <input id="c-anio" type="number" className="form-control" value={form.anio} onChange={(e) => cambiar('anio', e.target.value)} />
            </div>
            <div className="col-md-2 col-6">
              <label htmlFor="c-ap" className="form-label">Apertura</label>
              <input id="c-ap" type="date" className="form-control" value={form.fechaApertura} onChange={(e) => cambiar('fechaApertura', e.target.value)} />
            </div>
            <div className="col-md-2 col-6">
              <label htmlFor="c-ci" className="form-label">Cierre</label>
              <input id="c-ci" type="date" className="form-control" value={form.fechaCierre} onChange={(e) => cambiar('fechaCierre', e.target.value)} />
            </div>
          </div>
          <fieldset className="mt-3">
            <legend className="h6">Formularios y ofertas educativas</legend>
            {form.asignaciones.map((a, i) => (
              <div className="row g-2 mb-2" key={i}>
                <div className="col-md-5">
                  <label htmlFor={`a-f-${i}`} className="visually-hidden">Formulario {i + 1}</label>
                  <select id={`a-f-${i}`} className="form-select" value={a.formulario} onChange={(e) => cambiarAsig(i, 'formulario', e.target.value)}>
                    <option value="">Formulario…</option>
                    {catalogos.datos?.formularios.map((f) => <option key={f._id} value={f._id}>{f.nombre}</option>)}
                  </select>
                </div>
                <div className="col-md-5">
                  <label htmlFor={`a-o-${i}`} className="visually-hidden">Oferta educativa {i + 1}</label>
                  <select id={`a-o-${i}`} className="form-select" value={a.ofertaEducativa} onChange={(e) => cambiarAsig(i, 'ofertaEducativa', e.target.value)}>
                    <option value="">Oferta educativa…</option>
                    {catalogos.datos?.ofertas.map((o) => <option key={o._id} value={o._id}>{o.nombre}</option>)}
                  </select>
                </div>
                <div className="col-md-2">
                  <button type="button" className="btn btn-outline-danger w-100" disabled={form.asignaciones.length === 1}
                    onClick={() => setForm((f) => ({ ...f, asignaciones: f.asignaciones.filter((_, j) => j !== i) }))}>Quitar</button>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={form.asignaciones.length >= 10}
              onClick={() => setForm((f) => ({ ...f, asignaciones: [...f.asignaciones, { formulario: '', ofertaEducativa: '' }] }))}>Agregar asignación</button>
          </fieldset>
          <div className="mt-3">
            <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar censo'}</button>
          </div>
        </form>
      )}

      {censos.cargando && !censos.datos ? <Cargando /> : (
        <div className="tabla-contenedor">
          <table className="table table-hover align-middle">
            <caption className="visually-hidden">Lista de censos</caption>
            <thead>
              <tr><th scope="col">Nombre</th><th scope="col">Año</th><th scope="col">Estado</th><th scope="col">Apertura</th><th scope="col">Cierre</th><th scope="col">Acciones</th></tr>
            </thead>
            <tbody>
              {censos.datos?.length === 0 && <tr><td colSpan="6" className="text-center text-body-secondary">Aún no hay censos.</td></tr>}
              {censos.datos?.map((c) => (
                <tr key={c._id}>
                  <td>{c.nombre}</td>
                  <td>{c.anio}</td>
                  <td><EstadoBadge estado={c.estado} /></td>
                  <td>{formatoFecha(c.fechaApertura)}</td>
                  <td>{formatoFecha(c.fechaCierre)}</td>
                  <td className="acciones-moviles">
                    <div className="d-flex flex-wrap gap-1">
                      {TRANSICIONES[c.estado].map((e) => (
                        <button key={e} type="button" className="btn btn-outline-primary btn-sm" disabled={ocupado === c._id}
                          onClick={() => accion(c._id, () => patch(`/censos/${c._id}/estado`, { estado: e }), `El censo pasó a ${e}.`)}>{e}</button>
                      ))}
                      <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => verAvance(c._id)}>Avance</button>
                      {c.estado === 'Borrador' && (confirmarId === c._id ? (
                        <button type="button" className="btn btn-danger btn-sm" disabled={ocupado === c._id}
                          onClick={() => accion(c._id, () => del(`/censos/${c._id}`), 'Censo eliminado.')}>Confirmar eliminación</button>
                      ) : (
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setConfirmarId(c._id)}>Eliminar</button>
                      ))}
                    </div>
                    {avances[c._id] && (
                      <div className="small mt-1" role="status">
                        {avances[c._id].length === 0 ? 'Sin envíos todavía.' : avances[c._id].map((a) => `${a._id}: ${a.cantidad}`).join(' · ')}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
