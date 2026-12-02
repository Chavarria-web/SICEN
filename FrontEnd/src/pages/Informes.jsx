import { useState } from 'react'
import { get } from '../api.js'
import Cargando from '../components/Cargando.jsx'
import EstadoBadge from '../components/EstadoBadge.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { formatoFecha, useCarga } from '../hooks.js'

const celda = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`

export default function Informes() {
  const censos = useCarga(() => get('/censos'))
  const [censoId, setCensoId] = useState('')
  const informe = useCarga(() => (censoId ? get(`/censos/${censoId}/informe`) : Promise.resolve(null)), [censoId])

  const descargar = () => {
    const filas = [['Código', 'Centro', 'Dirección regional', 'Formulario', 'Estado', 'Fecha de envío']]
    for (const e of informe.datos.envios) filas.push([e.codigo, e.centro, e.direccionRegional, e.formulario, e.estado, formatoFecha(e.fechaEnvio, true)])
    const csv = '\uFEFF' + filas.map((f) => f.map(celda).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `informe-${informe.datos.censo.nombre.replaceAll(' ', '-').toLowerCase()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section aria-labelledby="t-inf">
      <h1 className="h3" id="t-inf">Informes de seguimiento</h1>
      <div className="row g-2 mb-3">
        <div className="col-md-6">
          <label htmlFor="i-censo" className="form-label">Censo</label>
          <select id="i-censo" className="form-select" value={censoId} onChange={(e) => setCensoId(e.target.value)}>
            <option value="">Seleccione un censo…</option>
            {censos.datos?.map((c) => <option key={c._id} value={c._id}>{c.nombre} ({c.anio})</option>)}
          </select>
        </div>
      </div>
      <Mensaje>{censos.error || informe.error}</Mensaje>
      {censoId && informe.cargando && !informe.datos && <Cargando />}
      {censoId && informe.datos && (
        <>
          <div className="d-flex flex-wrap gap-2 align-items-center mb-3" role="status">
            <strong>{informe.datos.total} envío(s):</strong>
            {Object.entries(informe.datos.resumen).map(([estado, n]) => <span key={estado}><EstadoBadge estado={estado} /> {n}</span>)}
            <button type="button" className="btn btn-outline-primary btn-sm ms-auto" onClick={descargar} disabled={informe.datos.total === 0}>Descargar CSV</button>
          </div>
          <div className="tabla-contenedor">
            <table className="table table-hover">
              <caption className="visually-hidden">Detalle del informe por centro educativo</caption>
              <thead><tr><th scope="col">Código</th><th scope="col">Centro</th><th scope="col">Regional</th><th scope="col">Formulario</th><th scope="col">Estado</th><th scope="col">Enviado</th></tr></thead>
              <tbody>
                {informe.datos.envios.length === 0 && <tr><td colSpan="6" className="text-center text-body-secondary">Sin envíos para este censo.</td></tr>}
                {informe.datos.envios.map((e) => (
                  <tr key={e._id}><td>{e.codigo}</td><td>{e.centro}</td><td>{e.direccionRegional}</td><td>{e.formulario}</td><td><EstadoBadge estado={e.estado} /></td><td>{formatoFecha(e.fechaEnvio, true)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
