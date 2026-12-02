import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, guardarSesion } from '../api.js'

const resp = (estado, cuerpo) => Promise.resolve({ ok: estado < 400, status: estado, json: () => Promise.resolve(cuerpo) })

describe('cliente de la API', () => {
  beforeEach(() => vi.stubGlobal('fetch', vi.fn()))

  it('envía el token JWT en la cabecera Authorization', async () => {
    guardarSesion({ token: 'abc', usuario: {} })
    fetch.mockReturnValue(resp(200, []))
    await api('/censos')
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc')
  })

  it('une los mensajes de validación (400) en un solo texto', async () => {
    fetch.mockReturnValue(resp(400, { message: ['El nombre es obligatorio.', 'Año inválido.'] }))
    await expect(api('/censos', { metodo: 'POST', cuerpo: {} })).rejects.toThrow('El nombre es obligatorio. Año inválido.')
  })

  it('lanza ApiError con el código HTTP', async () => {
    fetch.mockReturnValue(resp(404, { message: 'Censo no encontrado.' }))
    await expect(api('/censos/1')).rejects.toMatchObject({ estado: 404, message: 'Censo no encontrado.' })
    await expect(api('/censos/1')).rejects.toBeInstanceOf(ApiError)
  })

  it('un 401 con sesión activa emite el evento de sesión expirada', async () => {
    guardarSesion({ token: 'abc', usuario: {} })
    const escucha = vi.fn()
    window.addEventListener('sicen:sesion-expirada', escucha)
    fetch.mockReturnValue(resp(401, { message: 'Unauthorized' }))
    await expect(api('/censos')).rejects.toThrow()
    expect(escucha).toHaveBeenCalled()
  })
})
