import { useState } from 'react'
import { Link } from 'react-router-dom'
import { del, get, post } from '../api.js'
import Cargando from '../components/Cargando.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { formatoFecha, useCarga } from '../hooks.js'

export default function Formularios() {
  const { datos, error, cargando, recargar } = useCarga(() => get('/formularios'))
  const [mensaje, setMensaje] = useState({ tipo: 'success', texto: '' })
  const [ocupado, setOcupado] = useState('')
  const [confirmarId, setConfirmarId] = useState('')

  const ejecutar = async (id, fn, texto) => {
    if (ocupado) return
    setOcupado(id)
    try {
      await fn()
      setMensaje({ tipo: 'success', texto })
      recargar()
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    } finally {
      setOcupado('')
      setConfirmarId('')
    }
  }

  return (
    <section aria-labelledby="t-form">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0" id="t-form">Formularios</h1>
        <Link className="btn btn-primary" to="/formularios/nuevo">Nuevo formulario</Link>
      </div>
      <Mensaje tipo={mensaje.tipo}>{mensaje.texto}</Mensaje>
      <Mensaje>{error}</Mensaje>
      {cargando && !datos ? <Cargando /> : (
        <div className="tabla-contenedor">
          <table className="table table-hover align-middle">
            <caption className="visually-hidden">Lista de formularios</caption>
            <thead><tr><th scope="col">Nombre</th><th scope="col">Tipo</th><th scope="col">Creado por</th><th scope="col">Fecha</th><th scope="col">Acciones</th></tr></thead>
            <tbody>
              {datos?.length === 0 && <tr><td colSpan="5" className="text-center text-body-secondary">Aún no hay formularios.</td></tr>}
              {datos?.map((f) => (
                <tr key={f._id}>
                  <td>{f.nombre}</td>
                  <td>{f.esPlantilla ? <span className="badge text-bg-info">Plantilla</span> : 'Formulario'}</td>
                  <td>{f.creadoPor?.nombre ?? '—'}</td>
                  <td>{formatoFecha(f.fechaCreacion)}</td>
                  <td className="acciones-moviles">
                    <div className="d-flex flex-wrap gap-1">
                      <button type="button" className="btn btn-outline-primary btn-sm" disabled={Boolean(ocupado)}
                        onClick={() => ejecutar(f._id, () => post(`/formularios/${f._id}/duplicar`, {}), 'Formulario duplicado.')}>Duplicar</button>
                      {confirmarId === f._id ? (
                        <button type="button" className="btn btn-danger btn-sm" disabled={Boolean(ocupado)}
                          onClick={() => ejecutar(f._id, () => del(`/formularios/${f._id}`), 'Formulario eliminado.')}>Confirmar eliminación</button>
                      ) : (
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setConfirmarId(f._id)}>Eliminar</button>
                      )}
                    </div>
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
