// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AYUDAS, GUIAS } from '../../utils/ayudas'
import AyudaModulo from './AyudaModulo'
import GuiaBienvenida from './GuiaBienvenida'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('ayuda de cada módulo', () => {
  it('sale abierta, se cierra con Entendido y se recuerda', () => {
    const { unmount } = render(<AyudaModulo {...AYUDAS.panelDocente} />)
    expect(screen.getByRole('complementary', { name: /panel docente/i }).textContent).toMatch(/Nueva sala/)
    fireEvent.click(screen.getByRole('button', { name: 'Entendido' }))
    expect(screen.queryByRole('complementary')).toBeNull()
    unmount()

    // Al volver a la pantalla sigue cerrada, pero se puede abrir.
    render(<AyudaModulo {...AYUDAS.panelDocente} />)
    expect(screen.queryByRole('complementary')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /cómo funciona/i }))
    expect(screen.getByRole('complementary')).toBeTruthy()
  })

  it('cada módulo tiene su propio recuerdo', () => {
    render(<AyudaModulo {...AYUDAS.ranking} />)
    fireEvent.click(screen.getByRole('button', { name: 'Entendido' }))
    cleanup()
    render(<AyudaModulo {...AYUDAS.perfil} />)
    expect(screen.getByRole('complementary', { name: /perfil/i })).toBeTruthy()
  })
})

describe('guía de bienvenida', () => {
  it('recorre los pasos del rol y no vuelve a salir', () => {
    const { unmount } = render(<GuiaBienvenida usuarioId="u1" rol="docente" />)
    expect(screen.getByRole('dialog').textContent).toMatch(`Paso 1 de ${GUIAS.docente.length}`)
    for (let i = 1; i < GUIAS.docente.length; i++) fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(screen.getByRole('heading').textContent).toBe(GUIAS.docente.at(-1)?.titulo)
    fireEvent.click(screen.getByRole('button', { name: '¡Empezar!' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    unmount()

    render(<GuiaBienvenida usuarioId="u1" rol="docente" />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('otra cuenta en el mismo navegador sí la ve; y se puede abrir a propósito', () => {
    render(<GuiaBienvenida usuarioId="u1" rol="alumno" />)
    fireEvent.click(screen.getByRole('button', { name: 'Saltar guía' }))
    cleanup()
    render(<GuiaBienvenida usuarioId="u2" rol="alumno" />)
    expect(screen.getByRole('dialog').textContent).toMatch(/Bienvenido a MathQuest/)
    cleanup()
    render(<GuiaBienvenida usuarioId="u1" rol="alumno" forzar />)
    expect(screen.getByRole('dialog')).toBeTruthy()
  })
})
