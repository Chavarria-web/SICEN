import { useTema } from '../TemaContext.jsx'

const ETIQUETAS = { auto: 'Tema: automático', claro: 'Tema: claro', oscuro: 'Tema: oscuro' }

export default function SelectorTema() {
  const { preferencia, ciclar } = useTema()
  return (
    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={ciclar} aria-label={`${ETIQUETAS[preferencia]}. Pulse para cambiar`}>
      {ETIQUETAS[preferencia]}
    </button>
  )
}
