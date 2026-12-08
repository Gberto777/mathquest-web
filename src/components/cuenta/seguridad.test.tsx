// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type ContextoAuth } from '../../auth/contexto'
import VigilanteInactividad from '../../auth/VigilanteInactividad'
import type { Usuario } from '../../supabase/tipos'
import { MAX_INTENTOS } from '../../utils/seguridad'
import MedidorPassword from './MedidorPassword'
import PantallaEntrar from './PantallaEntrar'

const usuario: Usuario = {
  id: 'u1',
  email: 'ana@prueba.test',
  nombre: 'Ana',
  rol: 'alumno',
  avatar: 'zorro',
  activo: true,
  creado_en: '2026-12-01T10:00:00Z',
  actualizado_en: '2026-12-01T10:00:00Z',
}

function contexto(cambios: Partial<ContextoAuth> = {}): ContextoAuth {
  return {
    auth: { estado: 'anonimo' },
    iniciarSesion: vi.fn(async () => {}),
    registrarse: vi.fn(async () => ({ necesitaConfirmar: false })),
    enviarRecuperacion: vi.fn(async () => {}),
    cambiarPassword: vi.fn(async () => {}),
    cerrarSesion: vi.fn(async () => {}),
    refrescarPerfil: vi.fn(async () => {}),
    ...cambios,
  }
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  window.location.hash = ''
})

describe('bloqueo por intentos fallidos', () => {
  it(`tras ${MAX_INTENTOS} fallos bloquea el formulario y avisa antes de bloquear`, async () => {
    const iniciarSesion = vi.fn(async () => {
      throw { code: 'invalid_credentials', message: 'Invalid login credentials' }
    })
    render(
      <AuthContext.Provider value={contexto({ iniciarSesion })}>
        <PantallaEntrar />
      </AuthContext.Provider>,
    )
    fireEvent.change(screen.getByLabelText(/correo/i), { target: { value: 'ana@prueba.test' } })
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'mala' } })
    const boton = screen.getByRole('button', { name: /entrar/i })

    for (let i = 1; i < MAX_INTENTOS; i++) {
      await act(async () => fireEvent.click(boton))
    }
    expect(screen.getByRole('alert').textContent).toMatch(/te queda 1 intento/i)

    await act(async () => fireEvent.click(boton))
    expect(screen.getByRole('alert').textContent).toMatch(/demasiados intentos fallidos/i)
    expect((screen.getByRole('button', { name: /entrar/i }) as HTMLButtonElement).disabled).toBe(true)
    expect(iniciarSesion).toHaveBeenCalledTimes(MAX_INTENTOS)
    // El bloqueo sobrevive a recargar la página: queda guardado en el navegador.
    expect(localStorage.getItem('mathquest.intentosEntrar')).toMatch(/bloqueadoHasta/)
  })

  it('un error de red no cuenta como intento fallido', async () => {
    const iniciarSesion = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })
    render(
      <AuthContext.Provider value={contexto({ iniciarSesion })}>
        <PantallaEntrar />
      </AuthContext.Provider>,
    )
    fireEvent.change(screen.getByLabelText(/correo/i), { target: { value: 'ana@prueba.test' } })
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'x' } })
    for (let i = 0; i < MAX_INTENTOS + 1; i++) await act(async () => fireEvent.click(screen.getByRole('button', { name: /entrar/i })))
    expect(screen.getByRole('alert').textContent).toMatch(/no hay conexión/i)
  })
})

describe('cierre de sesión por inactividad', () => {
  it('avisa antes, permite seguir conectado y luego cierra la sesión', async () => {
    vi.useFakeTimers()
    const cerrarSesion = vi.fn(async () => {})
    render(
      <AuthContext.Provider value={contexto({ auth: { estado: 'sesion', usuario }, cerrarSesion })}>
        <VigilanteInactividad inactividadMs={10_000} avisoMs={4_000} />
      </AuthContext.Provider>,
    )
    await act(async () => vi.advanceTimersByTime(7_000))
    expect(screen.getByRole('alertdialog').textContent).toMatch(/se cerrará en 3 s/)

    fireEvent.click(screen.getByRole('button', { name: /seguir conectado/i }))
    expect(screen.queryByRole('alertdialog')).toBeNull()

    await act(async () => vi.advanceTimersByTime(10_500))
    expect(cerrarSesion).toHaveBeenCalledTimes(1)
    expect(sessionStorage.getItem('mathquest.cierrePorInactividad')).toBe('1')
  })

  it('sin sesión no vigila nada', async () => {
    vi.useFakeTimers()
    const cerrarSesion = vi.fn(async () => {})
    render(
      <AuthContext.Provider value={contexto({ cerrarSesion })}>
        <VigilanteInactividad inactividadMs={1_000} avisoMs={500} />
      </AuthContext.Provider>,
    )
    await act(async () => vi.advanceTimersByTime(5_000))
    expect(cerrarSesion).not.toHaveBeenCalled()
  })

  it('al volver a entrar se explica por qué se cerró la sesión', () => {
    sessionStorage.setItem('mathquest.cierrePorInactividad', '1')
    render(
      <AuthContext.Provider value={contexto()}>
        <PantallaEntrar />
      </AuthContext.Provider>,
    )
    expect(screen.getByText(/30 minutos sin actividad/)).toBeTruthy()
    expect(sessionStorage.getItem('mathquest.cierrePorInactividad')).toBeNull()
  })
})

describe('medidor de contraseña', () => {
  it('muestra la seguridad y qué falta', () => {
    const { rerender } = render(<MedidorPassword password="abcdefgh" />)
    expect(screen.getByText(/seguridad/i).textContent).toMatch(/Muy débil.*una mayúscula y un número/)
    rerender(<MedidorPassword password="Matemáticas#2026" />)
    expect(screen.getByText(/seguridad/i).textContent).toMatch(/Fuerte/)
  })
})
