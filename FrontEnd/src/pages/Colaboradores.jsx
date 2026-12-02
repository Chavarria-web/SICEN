import { useState } from 'react'
import { del, get, post } from '../api.js'
import Cargando from '../components/Cargando.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { useCarga } from '../hooks.js'

const VACIO = { nombre: '', correo: '', contrasenna: '', rol: 'TecnicoDAE', centroEducativo: '', ambitoTipo: 'DireccionRegional', ambitoNombre: '' }
const NOMBRE_ROL = { JefaturaDAE: 'Jefatura DAE', TecnicoDAE: 'Técnico DAE', Director: 'Director' }

export default function Colaboradores() {
  const usuarios = useCarga(() => get('/usuarios?limite=100'))
  const centros = useCarga(() => get('/centros-educativos?limite=100'))
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState([])
  const [mensaje, setMensaje] = useState({ tipo: 'success', texto: '' })
  const [enviando, setEnviando] = useState(false)
  const [confirmarId, setConfirmarId] = useState('')

  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }))

  const validar = () => {
    const e = []
    if (!form.nombre.trim()) e.push('Ingrese el nombre.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) e.push('Ingrese un correo electrónico válido.')
    if (form.contrasenna.length < 8) e.push('La contraseña debe tener al menos 8 caracteres.')
    if (form.rol === 'Director' && !form.centroEducativo) e.push('El Director debe tener un centro educativo.')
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
      const cuerpo = { nombre: form.nombre.trim(), correo: form.correo.trim(), contrasenna: form.contrasenna, rol: form.rol }
      if (form.rol === 'Director') cuerpo.centroEducativo = form.centroEducativo
      if (form.rol === 'TecnicoDAE' && form.ambitoNombre.trim()) cuerpo.ambito = { tipo: form.ambitoTipo, nombre: form.ambitoNombre.trim() }
      await post('/usuarios', cuerpo)
      setMensaje({ tipo: 'success', texto: 'Colaborador creado.' })
      setForm(VACIO)
      usuarios.recargar()
    } catch (err) {
      setErrores([err.message])
    } finally {
      setEnviando(false)
    }
  }

  const desactivar = async (id) => {
    try {
      await del(`/usuarios/${id}`)
      setMensaje({ tipo: 'success', texto: 'Usuario desactivado.' })
      usuarios.recargar()
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    } finally {
      setConfirmarId('')
    }
  }

  return (
    <section aria-labelledby="t-col">
      <h1 className="h3" id="t-col">Colaboradores</h1>
      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
      <Mensaje>{usuarios.error}</Mensaje>

      <form className="card card-body mb-4" onSubmit={crear} noValidate>
        <h2 className="h5">Nuevo colaborador</h2>
        <Mensaje>{errores.length ? errores.map((e) => <div key={e}>{e}</div>) : null}</Mensaje>
        <div className="row g-3">
          <div className="col-md-4"><label htmlFor="u-n" className="form-label">Nombre</label>
            <input id="u-n" className="form-control" value={form.nombre} onChange={(e) => cambiar('nombre', e.target.value)} /></div>
          <div className="col-md-4"><label htmlFor="u-c" className="form-label">Correo</label>
            <input id="u-c" type="email" className="form-control" value={form.correo} onChange={(e) => cambiar('correo', e.target.value)} /></div>
          <div className="col-md-4"><label htmlFor="u-p" className="form-label">Contraseña (mín. 8)</label>
            <input id="u-p" type="password" autoComplete="new-password" className="form-control" value={form.contrasenna} onChange={(e) => cambiar('contrasenna', e.target.value)} /></div>
          <div className="col-md-4"><label htmlFor="u-r" className="form-label">Rol</label>
            <select id="u-r" className="form-select" value={form.rol} onChange={(e) => cambiar('rol', e.target.value)}>
              {Object.entries(NOMBRE_ROL).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select></div>
          {form.rol === 'Director' && (
            <div className="col-md-8"><label htmlFor="u-ce" className="form-label">Centro educativo</label>
              <select id="u-ce" className="form-select" value={form.centroEducativo} onChange={(e) => cambiar('centroEducativo', e.target.value)}>
                <option value="">Seleccione…</option>
                {centros.datos?.datos?.map((c) => <option key={c._id} value={c._id}>{c.codigo} · {c.nombre}</option>)}
              </select></div>
          )}
          {form.rol === 'TecnicoDAE' && (
            <>
              <div className="col-md-4"><label htmlFor="u-at" className="form-label">Tipo de ámbito</label>
                <select id="u-at" className="form-select" value={form.ambitoTipo} onChange={(e) => cambiar('ambitoTipo', e.target.value)}>
                  <option value="DireccionRegional">Dirección regional</option><option value="Circuito">Circuito</option>
                </select></div>
              <div className="col-md-4"><label htmlFor="u-an" className="form-label">Nombre del ámbito</label>
                <input id="u-an" className="form-control" value={form.ambitoNombre} onChange={(e) => cambiar('ambitoNombre', e.target.value)} /></div>
            </>
          )}
        </div>
        <div className="mt-3"><button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Guardando…' : 'Crear colaborador'}</button></div>
      </form>

      {usuarios.cargando && !usuarios.datos ? <Cargando /> : (
        <div className="tabla-contenedor">
          <table className="table table-hover align-middle">
            <caption className="visually-hidden">Lista de colaboradores</caption>
            <thead><tr><th scope="col">Nombre</th><th scope="col">Correo</th><th scope="col">Rol</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>
            <tbody>
              {usuarios.datos?.datos?.map((u) => (
                <tr key={u._id}>
                  <td>{u.nombre}</td><td>{u.correo}</td><td>{NOMBRE_ROL[u.rol]}</td>
                  <td>{u.activo ? <span className="badge text-bg-success">Activo</span> : <span className="badge text-bg-secondary">Inactivo</span>}</td>
                  <td>{u.activo && (confirmarId === u._id
                    ? <button type="button" className="btn btn-danger btn-sm" onClick={() => desactivar(u._id)}>Confirmar</button>
                    : <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setConfirmarId(u._id)}>Desactivar</button>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
