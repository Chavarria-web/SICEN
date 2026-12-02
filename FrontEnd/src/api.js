// Comunicación con la API REST de SICEN (fetch + token JWT)
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
const CLAVE_SESION = 'sicen.sesion'

export function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_SESION))
  } catch {
    return null
  }
}

export function guardarSesion(sesion) {
  try {
    if (sesion) sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
    else sessionStorage.removeItem(CLAVE_SESION)
  } catch {
    /* el almacenamiento puede no estar disponible; la sesión vive solo en memoria */
  }
}

export class ApiError extends Error {
  constructor(mensaje, estado) {
    super(mensaje)
    this.estado = estado
  }
}

// Convierte el cuerpo de error de NestJS ({ message: string | string[] }) en texto legible
function mensajeDeError(cuerpo, estado) {
  const m = cuerpo?.message
  if (Array.isArray(m)) return m.join(' ')
  if (typeof m === 'string') return m
  return `Ocurrió un error inesperado (código ${estado}).`
}

export async function api(ruta, { metodo = 'GET', cuerpo } = {}) {
  const sesion = leerSesion()
  const cabeceras = { 'Content-Type': 'application/json' }
  if (sesion?.token) cabeceras.Authorization = `Bearer ${sesion.token}`

  let respuesta
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    })
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Verifique que esté en ejecución.', 0)
  }

  let datos = null
  try {
    datos = await respuesta.json()
  } catch {
    /* respuesta sin cuerpo JSON */
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401 && sesion?.token) {
      window.dispatchEvent(new Event('sicen:sesion-expirada'))
    }
    throw new ApiError(mensajeDeError(datos, respuesta.status), respuesta.status)
  }
  return datos
}

export const get = (ruta) => api(ruta)
export const post = (ruta, cuerpo) => api(ruta, { metodo: 'POST', cuerpo })
export const put = (ruta, cuerpo) => api(ruta, { metodo: 'PUT', cuerpo })
export const patch = (ruta, cuerpo) => api(ruta, { metodo: 'PATCH', cuerpo })
export const del = (ruta) => api(ruta, { metodo: 'DELETE' })
