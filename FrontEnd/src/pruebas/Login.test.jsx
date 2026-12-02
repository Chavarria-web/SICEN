import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../AuthContext.jsx'
import { TemaProvider } from '../TemaContext.jsx'
import Login from '../pages/Login.jsx'

function montar() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <TemaProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<p>Pantalla de inicio</p>} />
          </Routes>
        </AuthProvider>
      </TemaProvider>
    </MemoryRouter>,
  )
}

const respuesta = (estado, cuerpo) => Promise.resolve({ ok: estado < 400, status: estado, json: () => Promise.resolve(cuerpo) })

describe('Pantalla de inicio de sesión', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    vi.spyOn(window, 'alert').mockImplementation(() => {})
  })
  afterEach(() => vi.restoreAllMocks())

  it('usa elementos semánticos y etiquetas asociadas', () => {
    montar()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument()
  })

  it('valida los campos del lado del cliente sin llamar a la API', async () => {
    montar()
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(screen.getByText('Ingrese su correo electrónico.')).toBeInTheDocument()
    expect(screen.getByText('Ingrese su contraseña.')).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rechaza un correo con formato inválido', async () => {
    montar()
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'no-es-correo')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'abc')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(screen.getByText(/formato válido/)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('muestra el error de la API en pantalla y no usa alert()', async () => {
    fetch.mockReturnValue(respuesta(401, { message: 'Correo o contraseña incorrectos.' }))
    montar()
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@sicen.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'incorrecta')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.')
    expect(window.alert).not.toHaveBeenCalled()
  })

  it('informa cuando no hay conexión con el servidor', async () => {
    fetch.mockRejectedValue(new TypeError('fallo de red'))
    montar()
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@sicen.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Clave12345')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor');
  })

  it('evita envíos duplicados mientras se procesa el inicio de sesión', async () => {
    let resolver
    fetch.mockReturnValue(new Promise((r) => { resolver = r }))
    montar()
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@sicen.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Clave12345')
    const boton = screen.getByRole('button', { name: 'Ingresar' })
    await userEvent.dblClick(boton)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Ingresando…' })).toBeDisabled()
    resolver({ ok: false, status: 401, json: () => Promise.resolve({ message: 'x' }) })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Ingresar' })).toBeEnabled())
  })

  it('con credenciales válidas guarda el token y entra al sistema', async () => {
    fetch.mockReturnValue(respuesta(200, { access_token: 'tk', usuario: { id: '1', nombre: 'Ana', rol: 'Director' } }))
    montar()
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@sicen.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Clave12345')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByText('Pantalla de inicio')).toBeInTheDocument()
    expect(JSON.parse(sessionStorage.getItem('sicen.sesion')).token).toBe('tk')
  })
})
