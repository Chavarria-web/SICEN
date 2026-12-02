import { get } from '../api.js'
import { formatoFecha, useCarga } from '../hooks.js'
import Cargando from './Cargando.jsx'
import EstadoBadge from './EstadoBadge.jsx'
import Mensaje from './Mensaje.jsx'

// Historial de gestiones de un envío (RF-18 / RF-20). "version" fuerza la recarga.
export default function Historial({ envioId, version = 0 }) {
  const { datos, error, cargando } = useCarga(() => get(`/gestiones/envio/${envioId}`), [envioId, version])
  return (
    <section aria-labelledby="t-hist" className="mt-4">
      <h2 className="h5" id="t-hist">Historial de gestiones</h2>
      <Mensaje>{error}</Mensaje>
      {cargando && !datos ? <Cargando /> : (
        <div className="tabla-contenedor">
          <table className="table table-sm">
            <caption className="visually-hidden">Historial de gestiones del envío</caption>
            <thead><tr><th scope="col">Fecha</th><th scope="col">Acción</th><th scope="col">Estado resultante</th><th scope="col">Usuario</th><th scope="col">Observación</th></tr></thead>
            <tbody>
              {datos?.length === 0 && <tr><td colSpan="5" className="text-body-secondary">Sin gestiones registradas.</td></tr>}
              {datos?.map((g) => (
                <tr key={g._id}>
                  <td>{formatoFecha(g.fecha, true)}</td><td>{g.accion}</td>
                  <td><EstadoBadge estado={g.estadoResultante} /></td>
                  <td>{g.usuario?.nombre ?? '—'}</td><td>{g.observacion ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
