import { useState } from 'react'
import { del, get, post } from '../api.js'
import Cargando from '../components/Cargando.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { useCarga } from '../hooks.js'

const NIVELES = ['Preescolar', 'Primaria', 'Secundaria', 'Educacion Especial']
const OFERTA_VACIA = { nombre: '', codigo: '', nivel: 'Primaria', descripcion: '' }
const CENTRO_VACIO = {
  nombre: '', codigo: '', tipo: 'Publico', cantidadEstudiantes: '', provincia: '', canton: '', distrito: '', senas: '',
  telefono: '', direccionRegional: '', circuito: '', ofertasAutorizadas: [],
}

export default function Catalogos() {
  const ofertas = useCarga(() => get('/ofertas-educativas'))
  const centros = useCarga(() => get('/centros-educativos?limite=100'))
  const [oferta, setOferta] = useState(OFERTA_VACIA)
  const [centro, setCentro] = useState(CENTRO_VACIO)
  const [erroresO, setErroresO] = useState([])
  const [erroresC, setErroresC] = useState([])
  const [mensaje, setMensaje] = useState({ tipo: 'success', texto: '' })
  const [enviando, setEnviando] = useState('')
  const [confirmar, setConfirmar] = useState('')

  const crearOferta = async (ev) => {
    ev.preventDefault()
    if (enviando) return
    const e = []
    if (!oferta.nombre.trim()) e.push('Ingrese el nombre de la oferta.')
    if (!oferta.codigo.trim()) e.push('Ingrese el código de la oferta.')
    setErroresO(e)
    if (e.length) return
    setEnviando('oferta')
    try {
      await post('/ofertas-educativas', { nombre: oferta.nombre.trim(), codigo: oferta.codigo.trim(), nivel: oferta.nivel, ...(oferta.descripcion.trim() ? { descripcion: oferta.descripcion.trim() } : {}) })
      setMensaje({ tipo: 'success', texto: 'Oferta educativa creada.' })
      setOferta(OFERTA_VACIA)
      ofertas.recargar()
    } catch (err) {
      setErroresO([err.message])
    } finally {
      setEnviando('')
    }
  }

  const crearCentro = async (ev) => {
    ev.preventDefault()
    if (enviando) return
    const e = []
    if (!centro.nombre.trim()) e.push('Ingrese el nombre del centro.')
    if (!/^\d{4,5}$/.test(centro.codigo)) e.push('El código debe tener 4 o 5 dígitos.')
    const n = Number(centro.cantidadEstudiantes)
    if (!Number.isInteger(n) || n < 1 || n > 5000) e.push('La cantidad de estudiantes debe estar entre 1 y 5000.')
    if (!centro.provincia.trim() || !centro.canton.trim() || !centro.distrito.trim()) e.push('Indique provincia, cantón y distrito.')
    if (!centro.telefono.trim()) e.push('Indique un teléfono.')
    if (centro.ofertasAutorizadas.length === 0) e.push('Autorice al menos una oferta educativa.')
    setErroresC(e)
    if (e.length) return
    setEnviando('centro')
    try {
      await post('/centros-educativos', {
        nombre: centro.nombre.trim(), codigo: centro.codigo, tipo: centro.tipo, cantidadEstudiantes: n,
        direccion: { provincia: centro.provincia.trim(), canton: centro.canton.trim(), distrito: centro.distrito.trim(), ...(centro.senas.trim() ? { senas: centro.senas.trim() } : {}) },
        telefonos: [centro.telefono.trim()],
        ...(centro.direccionRegional.trim() ? { direccionRegional: centro.direccionRegional.trim() } : {}),
        ...(centro.circuito.trim() ? { circuito: centro.circuito.trim() } : {}),
        ofertasAutorizadas: centro.ofertasAutorizadas,
      })
      setMensaje({ tipo: 'success', texto: 'Centro educativo creado.' })
      setCentro(CENTRO_VACIO)
      centros.recargar()
    } catch (err) {
      setErroresC([err.message])
    } finally {
      setEnviando('')
    }
  }

  const eliminar = async (ruta, recargar, texto) => {
    try {
      await del(ruta)
      setMensaje({ tipo: 'success', texto })
      recargar()
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    } finally {
      setConfirmar('')
    }
  }

  const campoC = (campo, valor) => setCentro((c) => ({ ...c, [campo]: valor }))
  const marcar = (id, activo) =>
    setCentro((c) => ({ ...c, ofertasAutorizadas: activo ? [...c.ofertasAutorizadas, id] : c.ofertasAutorizadas.filter((x) => x !== id) }))

  return (
    <section aria-labelledby="t-cat">
      <h1 className="h3" id="t-cat">Centros educativos y ofertas</h1>
      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
      <Mensaje>{ofertas.error || centros.error}</Mensaje>

      <h2 className="h5 mt-3">Ofertas educativas</h2>
      <form className="card card-body mb-3" onSubmit={crearOferta} noValidate>
        <Mensaje>{erroresO.length ? erroresO.map((e) => <div key={e}>{e}</div>) : null}</Mensaje>
        <div className="row g-2 align-items-end">
          <div className="col-md-4"><label htmlFor="o-n" className="form-label">Nombre</label><input id="o-n" className="form-control" value={oferta.nombre} onChange={(e) => setOferta({ ...oferta, nombre: e.target.value })} /></div>
          <div className="col-md-2"><label htmlFor="o-c" className="form-label">Código</label><input id="o-c" className="form-control" value={oferta.codigo} onChange={(e) => setOferta({ ...oferta, codigo: e.target.value })} /></div>
          <div className="col-md-3"><label htmlFor="o-ni" className="form-label">Nivel</label>
            <select id="o-ni" className="form-select" value={oferta.nivel} onChange={(e) => setOferta({ ...oferta, nivel: e.target.value })}>{NIVELES.map((n) => <option key={n}>{n}</option>)}</select></div>
          <div className="col-md-3"><button type="submit" className="btn btn-primary w-100" disabled={Boolean(enviando)}>{enviando === 'oferta' ? 'Guardando…' : 'Agregar oferta'}</button></div>
        </div>
      </form>
      {ofertas.cargando && !ofertas.datos ? <Cargando /> : (
        <div className="tabla-contenedor mb-4">
          <table className="table table-sm align-middle">
            <caption className="visually-hidden">Ofertas educativas</caption>
            <thead><tr><th scope="col">Código</th><th scope="col">Nombre</th><th scope="col">Nivel</th><th scope="col">Acciones</th></tr></thead>
            <tbody>
              {ofertas.datos?.map((o) => (
                <tr key={o._id}><td>{o.codigo}</td><td>{o.nombre}</td><td>{o.nivel}</td>
                  <td>{confirmar === o._id
                    ? <button type="button" className="btn btn-danger btn-sm" onClick={() => eliminar(`/ofertas-educativas/${o._id}`, ofertas.recargar, 'Oferta eliminada.')}>Confirmar</button>
                    : <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setConfirmar(o._id)}>Eliminar</button>}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="h5">Centros educativos</h2>
      <form className="card card-body mb-3" onSubmit={crearCentro} noValidate>
        <Mensaje>{erroresC.length ? erroresC.map((e) => <div key={e}>{e}</div>) : null}</Mensaje>
        <div className="row g-2">
          <div className="col-md-5"><label htmlFor="c-n" className="form-label">Nombre</label><input id="c-n" className="form-control" value={centro.nombre} onChange={(e) => campoC('nombre', e.target.value)} /></div>
          <div className="col-md-2 col-6"><label htmlFor="c-c" className="form-label">Código (4-5 dígitos)</label><input id="c-c" inputMode="numeric" className="form-control" value={centro.codigo} onChange={(e) => campoC('codigo', e.target.value)} /></div>
          <div className="col-md-2 col-6"><label htmlFor="c-t" className="form-label">Tipo</label>
            <select id="c-t" className="form-select" value={centro.tipo} onChange={(e) => campoC('tipo', e.target.value)}><option>Publico</option><option>Privado</option></select></div>
          <div className="col-md-3"><label htmlFor="c-e" className="form-label">Estudiantes</label><input id="c-e" type="number" className="form-control" value={centro.cantidadEstudiantes} onChange={(e) => campoC('cantidadEstudiantes', e.target.value)} /></div>
          <div className="col-md-4"><label htmlFor="c-p" className="form-label">Provincia</label><input id="c-p" className="form-control" value={centro.provincia} onChange={(e) => campoC('provincia', e.target.value)} /></div>
          <div className="col-md-4"><label htmlFor="c-ca" className="form-label">Cantón</label><input id="c-ca" className="form-control" value={centro.canton} onChange={(e) => campoC('canton', e.target.value)} /></div>
          <div className="col-md-4"><label htmlFor="c-d" className="form-label">Distrito</label><input id="c-d" className="form-control" value={centro.distrito} onChange={(e) => campoC('distrito', e.target.value)} /></div>
          <div className="col-md-6"><label htmlFor="c-s" className="form-label">Otras señas (opcional)</label><input id="c-s" className="form-control" value={centro.senas} onChange={(e) => campoC('senas', e.target.value)} /></div>
          <div className="col-md-2"><label htmlFor="c-tel" className="form-label">Teléfono</label><input id="c-tel" inputMode="tel" className="form-control" value={centro.telefono} onChange={(e) => campoC('telefono', e.target.value)} /></div>
          <div className="col-md-2 col-6"><label htmlFor="c-r" className="form-label">Dir. regional</label><input id="c-r" className="form-control" value={centro.direccionRegional} onChange={(e) => campoC('direccionRegional', e.target.value)} /></div>
          <div className="col-md-2 col-6"><label htmlFor="c-ci" className="form-label">Circuito</label><input id="c-ci" className="form-control" value={centro.circuito} onChange={(e) => campoC('circuito', e.target.value)} /></div>
        </div>
        <fieldset className="mt-3">
          <legend className="h6">Ofertas autorizadas</legend>
          {ofertas.datos?.length === 0 && <p className="text-body-secondary small">Cree primero una oferta educativa.</p>}
          {ofertas.datos?.map((o) => (
            <div className="form-check form-check-inline" key={o._id}>
              <input className="form-check-input" type="checkbox" id={`oa-${o._id}`} checked={centro.ofertasAutorizadas.includes(o._id)} onChange={(e) => marcar(o._id, e.target.checked)} />
              <label className="form-check-label" htmlFor={`oa-${o._id}`}>{o.nombre}</label>
            </div>
          ))}
        </fieldset>
        <div className="mt-3"><button type="submit" className="btn btn-primary" disabled={Boolean(enviando)}>{enviando === 'centro' ? 'Guardando…' : 'Agregar centro'}</button></div>
      </form>
      {centros.cargando && !centros.datos ? <Cargando /> : (
        <div className="tabla-contenedor">
          <table className="table table-sm align-middle">
            <caption className="visually-hidden">Centros educativos</caption>
            <thead><tr><th scope="col">Código</th><th scope="col">Nombre</th><th scope="col">Tipo</th><th scope="col">Regional</th><th scope="col">Acciones</th></tr></thead>
            <tbody>
              {centros.datos?.datos?.map((c) => (
                <tr key={c._id}><td>{c.codigo}</td><td>{c.nombre}</td><td>{c.tipo}</td><td>{c.direccionRegional ?? '—'}</td>
                  <td>{confirmar === c._id
                    ? <button type="button" className="btn btn-danger btn-sm" onClick={() => eliminar(`/centros-educativos/${c._id}`, centros.recargar, 'Centro eliminado.')}>Confirmar</button>
                    : <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setConfirmar(c._id)}>Eliminar</button>}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
