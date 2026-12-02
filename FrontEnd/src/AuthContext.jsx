import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { guardarSesion, leerSesion, post } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(() => leerSesion())

  const salir = useCallback(() => {
    guardarSesion(null)
    setSesion(null)
  }, [])

  const ingresar = useCallback(async (correo, contrasenna) => {
    const r = await post('/auth/login', { correo, contrasenna })
    const nueva = { token: r.access_token, usuario: { ...r.usuario, id: r.usuario.id ?? r.usuario._id } }
    guardarSesion(nueva)
    setSesion(nueva)
    return nueva.usuario
  }, [])

  // Si la API responde 401 (token vencido), se cierra la sesión
  useEffect(() => {
    window.addEventListener('sicen:sesion-expirada', salir)
    return () => window.removeEventListener('sicen:sesion-expirada', salir)
  }, [salir])

  const valor = useMemo(() => ({ usuario: sesion?.usuario ?? null, ingresar, salir }), [sesion, ingresar, salir])
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
