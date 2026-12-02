// Mensaje de estado en pantalla (reemplaza a alert()). tipo: success | danger | warning | info
export default function Mensaje({ tipo = 'danger', children }) {
  if (!children) return null
  return (
    <div className={`alert alert-${tipo}`} role={tipo === 'danger' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
