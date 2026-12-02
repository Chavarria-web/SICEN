import { useState } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../api.js'
import Cargando from '../components/Cargando.jsx'
import EstadoBadge from '../components/EstadoBadge.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { formatoFecha, useCarga } from '../hooks.js'

const LIMITE = 20

export default function Revision() {
  const [estado, setEstado] = useState('Enviado')
  const [pagina, setPagina] = useState(1)
  const { datos, error, cargando } = useCarga(
    () => get(`/envios-censo?limite=${LIMITE}&pagina=${pagina}${estado ? `&estado=${estado}` : ''}`),
    [estado, pagina],
  )
  const paginas = datos ? Math.max(1, Math.ceil(datos.total / LIMITE)) : 1

  return (
    <section aria-labelledby="t-rev">
      <h1 className="h3" id="t-rev">Revisión de formularios</h1>
      <div className="row g-2 align-items-end mb-3">
        <div className="col-sm-4 col-md-3">
          <label htmlFor="r-estado" className="form-label">Estado</label>
          <select id="r-estado" className="form-select" value={estado} onChange={(e) => { setEstado(e.target.value); setPagina(1) }}>
            <option value="Enviado">Enviados (por revisar)</option>
            <option value="Devuelto">Devueltos</option>
            <option value="Aceptado">Aceptados</option>
            <option value="EnProgreso">En progreso</option>
            <option value="">Todos</option>
          </select>
        </div>
      </div>
      <Mensaje>{error}</Mensaje>
      {cargando && !datos ? <Cargando /> : (
        <>
          <div className="tabla-contenedor">
            <table className="table table-hover align-middle">
              <caption className="visually-hidden">Envíos de los centros educativos</caption>
              <thead><tr><th scope="col">Centro</th><th scope="col">Formulario</th><th scope="col">Estado</th><th scope="col">Enviado</th><th scope="col"><span className="visually-hidden">Acción</span></th></tr></thead>
              <tbody>
                {datos?.datos.length === 0 && <tr><td colSpan="5" className="text-center text-body-secondary">No hay envíos con ese estado.</td></tr>}
                {datos?.datos.map((e) => (
                  <tr key={e._id}>
                    <td>{e.centroEducativo?.codigo} · {e.centroEducativo?.nombre}</td>
                    <td>{e.formulario?.nombre}</td>
                    <td><EstadoBadge estado={e.estado} /></td>
                    <td>{formatoFecha(e.fechaEnvio, true)}</td>
                    <td><Link className="btn btn-outline-primary btn-sm" to={`/revision/${e._id}`}>Revisar</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav aria-label="Paginación" className="d-flex justify-content-between align-items-center">
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
            <span className="small">Página {pagina} de {paginas}</span>
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={pagina >= paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
          </nav>
        </>
      )}
    </section>
  )
}
