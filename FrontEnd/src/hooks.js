import { useCallback, useEffect, useState } from 'react'

// Carga datos de la API. Devuelve { datos, error, cargando, recargar }.
// "deps" son valores que, al cambiar, repiten la consulta (por ejemplo, un filtro).
export function useCarga(consulta, deps = []) {
  const [version, setVersion] = useState(0)
  const [resultado, setResultado] = useState({ clave: null, datos: null, error: '' })
  const clave = JSON.stringify([deps, version])

  useEffect(() => {
    let vigente = true
    consulta()
      .then((datos) => vigente && setResultado({ clave, datos, error: '' }))
      .catch((e) => vigente && setResultado({ clave, datos: null, error: e.message }))
    return () => {
      vigente = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave])

  const recargar = useCallback(() => setVersion((v) => v + 1), [])
  return {
    datos: resultado.datos,
    error: resultado.clave === clave ? resultado.error : '',
    cargando: resultado.clave !== clave,
    recargar,
  }
}

// Formatea fechas ISO para mostrarlas al usuario (es-CR)
export function formatoFecha(valor, conHora = false) {
  if (!valor) return '—'
  const f = new Date(valor)
  if (Number.isNaN(f.getTime())) return '—'
  return conHora ? f.toLocaleString('es-CR') : f.toLocaleDateString('es-CR', { timeZone: 'UTC' })
}

// Texto legible de una respuesta según el tipo de pregunta
export function textoRespuesta(valor, tipo) {
  if (valor === undefined || valor === null || valor === '') return 'Sin respuesta'
  if (tipo === 'SiNo') return valor === true || valor === 'Sí' || valor === 'true' ? 'Sí' : 'No'
  if (Array.isArray(valor)) return valor.join(', ')
  return String(valor)
}
