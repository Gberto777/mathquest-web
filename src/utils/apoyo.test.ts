import { describe, expect, it } from 'vitest'
import type { ErroresOperacion, EstadisticaAlumno } from '../supabase/tipos'
import { agruparPorOperacion, alertasDeApoyo, puntoDebil, retoDeApoyo } from './apoyo'
import { validarReto } from './retos'

const alumno = (usuario_id: string, aciertos: number, respuestas: number): EstadisticaAlumno => ({
  usuario_id,
  nombre: usuario_id.charAt(0).toUpperCase() + usuario_id.slice(1),
  avatar: 'zorro',
  partidas: 3,
  aciertos,
  respuestas,
  porcentaje_aciertos: respuestas ? Math.round((100 * aciertos) / respuestas) : null,
  mejor_puntos: 100,
  nivel_max: 2,
  ultima_partida: null,
})

const err = (operacion: ErroresOperacion['operacion'], respuestas: number, fallos: number): ErroresOperacion => ({
  operacion,
  respuestas,
  fallos,
  porcentaje_fallo: Math.round((100 * fallos) / respuestas),
})

describe('punto débil', () => {
  it('es la operación con más fallos, si llega al umbral y tiene respuestas suficientes', () => {
    expect(puntoDebil([err('suma', 20, 2), err('multiplicacion', 10, 6)])?.operacion).toBe('multiplicacion')
    expect(puntoDebil([err('suma', 20, 2), err('resta', 10, 3)])).toBeNull()
    expect(puntoDebil([err('resta', 3, 3)])).toBeNull()
  })
})

describe('alertas de apoyo', () => {
  const alumnos = [alumno('ana', 18, 20), alumno('beto', 5, 20), alumno('caro', 17, 20), alumno('dani', 1, 4)]
  const errores = {
    ana: [err('suma', 10, 0), err('resta', 10, 2)],
    beto: [err('suma', 10, 5), err('multiplicacion', 10, 10)],
    caro: [err('suma', 12, 0), err('multiplicacion', 8, 4)],
    dani: [err('suma', 4, 3)],
  }

  it('marca a quien acierta poco o falla mucho una operación, y explica por qué', () => {
    const alertas = alertasDeApoyo(alumnos, errores)
    expect(alertas.map((a) => a.usuario_id)).toEqual(['beto', 'caro'])
    expect(alertas[0].motivo).toBe('Acierta solo el 25 % y falla el 100 % de las multiplicaciones.')
    expect(alertas[1].motivo).toBe('Falla el 50 % de las multiplicaciones.')
  })

  it('no juzga a quien tiene muy pocas respuestas', () => {
    expect(alertasDeApoyo([alumno('dani', 1, 4)], errores)).toEqual([])
  })

  it('agrupa por operación y arma un reto de repaso válido', () => {
    const grupos = agruparPorOperacion(alertasDeApoyo(alumnos, errores))
    expect(grupos).toEqual([{ operacion: 'multiplicacion', nombres: ['Beto', 'Caro'] }])
    const reto = retoDeApoyo(grupos[0], new Date('2026-12-08T10:00:00'))
    expect(reto).toMatchObject({ titulo: 'Repaso de multiplicaciones', tema: 'multiplicacion', dificultad: 'facil', meta_aciertos: 10 })
    expect(reto.descripcion).toMatch(/Beto, Caro/)
    expect(new Date(reto.fecha_limite!).getDate()).toBe(15)
    expect(validarReto(reto)).toBeNull()
  })
})
