const COLORES = {
  Borrador: 'secondary', Abierto: 'success', Pausado: 'warning', Cerrado: 'dark', Anulado: 'danger',
  Pendiente: 'secondary', EnProgreso: 'info', Enviado: 'primary', Devuelto: 'warning', Aceptado: 'success',
}
const ETIQUETAS = { EnProgreso: 'En progreso' }

export default function EstadoBadge({ estado }) {
  return <span className={`badge text-bg-${COLORES[estado] ?? 'secondary'}`}>{ETIQUETAS[estado] ?? estado}</span>
}
