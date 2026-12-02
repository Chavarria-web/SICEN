export default function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="d-flex align-items-center gap-2 text-body-secondary py-3" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
      <span>{texto}</span>
    </div>
  )
}
