import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const TemaContext = createContext(null)
const CLAVE = 'sicen.tema'
const OPCIONES = ['auto', 'claro', 'oscuro']

function leerPreferencia() {
  try {
    const v = localStorage.getItem(CLAVE)
    return OPCIONES.includes(v) ? v : 'auto'
  } catch {
    return 'auto'
  }
}

// Tema claro/oscuro: "auto" sigue la preferencia del sistema (prefers-color-scheme)
export function TemaProvider({ children }) {
  const [preferencia, setPreferencia] = useState(leerPreferencia)
  const [sistemaOscuro, setSistemaOscuro] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const alCambiar = (e) => setSistemaOscuro(e.matches)
    mq.addEventListener('change', alCambiar)
    return () => mq.removeEventListener('change', alCambiar)
  }, [])

  const oscuro = preferencia === 'oscuro' || (preferencia === 'auto' && sistemaOscuro)
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', oscuro ? 'dark' : 'light')
  }, [oscuro])

  const valor = useMemo(
    () => ({
      preferencia,
      ciclar: () => {
        const siguiente = OPCIONES[(OPCIONES.indexOf(preferencia) + 1) % OPCIONES.length]
        try {
          localStorage.setItem(CLAVE, siguiente)
        } catch {
          /* sin almacenamiento disponible */
        }
        setPreferencia(siguiente)
      },
    }),
    [preferencia],
  )
  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTema() {
  return useContext(TemaContext)
}
