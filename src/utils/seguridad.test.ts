import { describe, expect, it } from 'vitest'
import {
  BLOQUEO_MS,
  MAX_INTENTOS,
  SIN_INTENTOS,
  fuerzaPassword,
  guardarIntentos,
  intentosRestantes,
  leerIntentos,
  registrarFallo,
  segundosDeBloqueo,
  type EstadoIntentos,
} from './seguridad'

describe('intentos de entrar', () => {
  it('bloquea al llegar al máximo de fallos y desbloquea al pasar el tiempo', () => {
    let estado: EstadoIntentos = SIN_INTENTOS
    for (let i = 1; i < MAX_INTENTOS; i++) {
      estado = registrarFallo(estado, 1000)
      expect(segundosDeBloqueo(estado, 1000)).toBe(0)
      expect(intentosRestantes(estado)).toBe(MAX_INTENTOS - i)
    }
    estado = registrarFallo(estado, 1000)
    expect(segundosDeBloqueo(estado, 1000)).toBe(BLOQUEO_MS / 1000)
    expect(segundosDeBloqueo(estado, 1000 + BLOQUEO_MS - 1500)).toBe(2)
    expect(segundosDeBloqueo(estado, 1000 + BLOQUEO_MS)).toBe(0)
    expect(estado.fallos).toBe(0)
  })

  it('guarda y lee el estado; un dato corrupto vale como sin intentos', () => {
    const datos = new Map<string, string>()
    const almacen = { getItem: (k: string) => datos.get(k) ?? null, setItem: (k: string, v: string) => void datos.set(k, v) }
    guardarIntentos({ fallos: 3, bloqueadoHasta: 99 }, almacen)
    expect(leerIntentos(almacen)).toEqual({ fallos: 3, bloqueadoHasta: 99 })
    datos.set('mathquest.intentosEntrar', '{roto')
    expect(leerIntentos(almacen)).toEqual(SIN_INTENTOS)
    expect(leerIntentos(null)).toEqual(SIN_INTENTOS)
  })
})

describe('fuerza de la contraseña', () => {
  it('va de muy débil a fuerte', () => {
    expect(fuerzaPassword('').nivel).toBe(0)
    expect(fuerzaPassword('abc').etiqueta).toBe('Muy débil')
    expect(fuerzaPassword('abcdefgh').etiqueta).toBe('Muy débil')
    expect(fuerzaPassword('abcdefg1').etiqueta).toBe('Débil')
    expect(fuerzaPassword('Abcdefg1').etiqueta).toBe('Regular')
    expect(fuerzaPassword('Abcdefg1!').etiqueta).toBe('Buena')
    expect(fuerzaPassword('Matemáticas#2026').etiqueta).toBe('Fuerte')
  })

  it('una contraseña corta nunca pasa de débil', () => {
    expect(fuerzaPassword('Ab1!').nivel).toBeLessThanOrEqual(1)
  })

  it('dice qué le falta', () => {
    expect(fuerzaPassword('abcdefgh').faltan).toEqual(['una mayúscula', 'un número', 'un símbolo (por ejemplo ! # $)'])
    expect(fuerzaPassword('Ñandú#2026').faltan).toEqual([])
  })
})
