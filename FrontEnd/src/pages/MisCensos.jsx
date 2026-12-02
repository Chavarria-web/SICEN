import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { get, post } from '../api.js'
import { useAuth } from '../AuthContext.jsx'
import Cargando from '../components/Cargando.jsx'
import EstadoBadge from '../components/EstadoBadge.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { formatoFecha, useCarga } from '../hooks.js'

export default function MisCensos() {
  const { usuario } = useAuth()
  const navegar = useNavigate()
  const [error, setError] = useState('')
  const [iniciando, setIniciando] = useState('')

  const { datos, error: errorCarga, cargando } = useCarga(async () => {
    const [centro, abiertos, envios] = await Promise.all([
      get(`/centros-educativos/${usuario.centroEducativo}`),
      get('/censos?estado=Abierto'),
      get('/envios-censo?limite=100'),
    ])
    const detalles = await Promise.all(abiertos.map((c) => get(`/censos/${c._id}`)))
    const autorizadas = new Set(centro.ofertasAutorizadas.map((o) => String(o._id ?? o)))
    const disponibles = []
    for (const censo of detalles) {
      for (const a of censo.asignaciones) {
        if (!autorizadas.has(String(a.ofertaEducativa?._id ?? a.ofertaEducativa))) continue
        const fid = String(a.formulario?._id ?? a.formulario)
        const envio = envios.datos.find((e) => String(e.censo) === String(censo._id) && String(e.formulario?._id ?? e.formulario) === fid)
        disponibles.push({ censo, formulario: a.formulario, formularioId: fid, envio })
      }
    }
    return { centro, disponibles, envios: envios.datos }
  }, [usuario.centroEducativo])

  const iniciar = async (d) => {
    if (iniciando) return
    setIniciando(d.censo._id + d.formularioId)
    setError('')
    try {
      const envio = await post('/envios-censo', { censo: d.censo._id, formulario: d.formularioId, centroEducativo: usuario.centroEducativo })
      navegar(`/envios/${envio._id}`)
    } catch (e) {
      setError(e.message)
      setIniciando('')
    }
  }

  if (cargando && !datos) return <Cargando />
  return (
    <section aria-labelledby="t-mc">
      <h1 className="h3" id="t-mc">Mis censos</h1>
      {datos && <p className="text-body-secondary">{datos.centro.codigo} · {datos.centro.nombre}</p>}
      <Mensaje>{errorCarga || error}</Mensaje>

      <h2 className="h5">Censos abiertos para mi centro</h2>
      <div className="tabla-contenedor mb-4">
        <table className="table align-middle">
          <caption className="visually-hidden">Censos abiertos disponibles</caption>
          <thead><tr><th scope="col">Censo</th><th scope="col">Formulario</th><th scope="col">Cierre</th><th scope="col">Mi envío</th><th scope="col"><span className="visually-hidden">Acción</span></th></tr></thead>
          <tbody>
            {datos?.disponibles.length === 0 && <tr><td colSpan="5" className="text-center text-body-secondary">No hay censos abiertos para su centro.</td></tr>}
            {datos?.disponibles.map((d) => (
              <tr key={d.censo._id + d.formularioId}>
                <td>{d.censo.nombre}</td>
                <td>{d.formulario?.nombre}</td>
                <td>{formatoFecha(d.censo.fechaCierre)}</td>
                <td>{d.envio ? <EstadoBadge estado={d.envio.estado} /> : <span className="text-body-secondary">Sin iniciar</span>}</td>
                <td>
                  {d.envio
                    ? <Link className="btn btn-outline-primary btn-sm" to={`/envios/${d.envio._id}`}>{['Aceptado', 'Enviado'].includes(d.envio.estado) ? 'Ver' : 'Continuar'}</Link>
                    : <button type="button" className="btn btn-primary btn-sm" disabled={Boolean(iniciando)} onClick={() => iniciar(d)}>{iniciando === d.censo._id + d.formularioId ? 'Iniciando…' : 'Iniciar'}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="h5">Historial de mis envíos</h2>
      <div className="tabla-contenedor">
        <table className="table table-sm">
          <caption className="visually-hidden">Todos mis envíos</caption>
          <thead><tr><th scope="col">Formulario</th><th scope="col">Estado</th><th scope="col">Enviado</th><th scope="col"><span className="visually-hidden">Acción</span></th></tr></thead>
          <tbody>
            {datos?.envios.length === 0 && <tr><td colSpan="4" className="text-body-secondary">Aún no ha iniciado envíos.</td></tr>}
            {datos?.envios.map((e) => (
              <tr key={e._id}><td>{e.formulario?.nombre}</td><td><EstadoBadge estado={e.estado} /></td><td>{formatoFecha(e.fechaEnvio, true)}</td>
                <td><Link to={`/envios/${e._id}`}>Abrir</Link></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
