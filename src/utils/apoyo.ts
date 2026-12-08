/*
 * Alertas para el docente: qué alumnos de la sala necesitan apoyo y en qué operación.
 * Usa los mismos datos que la pestaña Progreso (aciertos por alumno y fallos por operación).
 */
import type { DatosReto } from '../supabase/servicioSalas'
import type { ErroresOperacion, EstadisticaAlumno, Operacion } from '../supabase/tipos'
import { NOMBRE_OPERACION } from './excel'

/** Respuestas mínimas para juzgar a un alumno (con menos, un mal día lo marcaría sin motivo). */
export const MIN_RESPUESTAS = 10
/** Por debajo de este porcentaje de aciertos se marca al alumno. */
export const UMBRAL_ACIERTOS = 60
/** Respuestas mínimas de una operación para tenerla en cuenta. */
export const MIN_RESPUESTAS_OPERACION = 5
/** A partir de este porcentaje de fallos, una operación es su punto débil. */
export const UMBRAL_FALLO_OPERACION = 40

export interface AlertaApoyo {
  usuario_id: string
  nombre: string
  avatar: string
  porcentaje_aciertos: number | null
  /** La operación que más falla, si llega al umbral. */
  operacion: Operacion | null
  porcentaje_fallo: number | null
  /** Explicación corta para el docente. */
  motivo: string
}

/** Alumnos con datos suficientes para revisarlos. */
export const tieneDatosSuficientes = (a: Pick<EstadisticaAlumno, 'respuestas'>) => a.respuestas >= MIN_RESPUESTAS

const nombreOperacion = (o: Operacion) => NOMBRE_OPERACION[o].toLowerCase()

/** Peor operación de un alumno (la de más fallos con respuestas suficientes), o null. */
export function puntoDebil(errores: ErroresOperacion[]): ErroresOperacion | null {
  const validas = errores.filter((e) => e.respuestas >= MIN_RESPUESTAS_OPERACION)
  if (validas.length === 0) return null
  const peor = validas.reduce((a, b) => (b.porcentaje_fallo > a.porcentaje_fallo ? b : a))
  return peor.porcentaje_fallo >= UMBRAL_FALLO_OPERACION ? peor : null
}

/**
 * Lista de alumnos que necesitan apoyo, del que más al que menos: los que aciertan menos del
 * UMBRAL_ACIERTOS o fallan mucho una operación concreta.
 */
export function alertasDeApoyo(alumnos: EstadisticaAlumno[], erroresPorAlumno: Record<string, ErroresOperacion[]>): AlertaApoyo[] {
  const alertas: AlertaApoyo[] = []
  for (const a of alumnos) {
    if (!tieneDatosSuficientes(a)) continue
    const bajo = a.porcentaje_aciertos !== null && a.porcentaje_aciertos < UMBRAL_ACIERTOS
    const debil = puntoDebil(erroresPorAlumno[a.usuario_id] ?? [])
    if (!bajo && !debil) continue
    const partes: string[] = []
    if (bajo) partes.push(`Acierta solo el ${a.porcentaje_aciertos} %`)
    if (debil) partes.push(`falla el ${debil.porcentaje_fallo} % de las ${nombreOperacion(debil.operacion)}`)
    const motivo = partes.join(' y ')
    alertas.push({
      usuario_id: a.usuario_id,
      nombre: a.nombre,
      avatar: a.avatar,
      porcentaje_aciertos: a.porcentaje_aciertos,
      operacion: debil?.operacion ?? null,
      porcentaje_fallo: debil?.porcentaje_fallo ?? null,
      motivo: motivo.charAt(0).toUpperCase() + motivo.slice(1) + '.',
    })
  }
  return alertas.sort((x, y) => (x.porcentaje_aciertos ?? 100) - (y.porcentaje_aciertos ?? 100) || (y.porcentaje_fallo ?? 0) - (x.porcentaje_fallo ?? 0))
}

export interface GrupoApoyo {
  operacion: Operacion
  nombres: string[]
}

/** Alumnos agrupados por su punto débil, de la operación con más alumnos a la de menos. */
export function agruparPorOperacion(alertas: AlertaApoyo[]): GrupoApoyo[] {
  const grupos = new Map<Operacion, string[]>()
  for (const a of alertas) {
    if (!a.operacion) continue
    grupos.set(a.operacion, [...(grupos.get(a.operacion) ?? []), a.nombre])
  }
  return [...grupos].map(([operacion, nombres]) => ({ operacion, nombres })).sort((a, b) => b.nombres.length - a.nombres.length)
}

/** Reto de repaso para un grupo: fácil, 10 aciertos y una semana de plazo. */
export function retoDeApoyo(grupo: GrupoApoyo, ahora = new Date()): DatosReto {
  const plazo = new Date(ahora)
  plazo.setDate(plazo.getDate() + 7)
  plazo.setHours(23, 59, 59, 0)
  const descripcion = `Reto de apoyo para practicar ${nombreOperacion(grupo.operacion)}: ${grupo.nombres.join(', ')}.`
  return {
    titulo: `Repaso de ${nombreOperacion(grupo.operacion)}`,
    descripcion: descripcion.length > 500 ? `${descripcion.slice(0, 497)}...` : descripcion,
    tema: grupo.operacion,
    dificultad: 'facil',
    meta_aciertos: 10,
    fecha_limite: plazo.toISOString(),
  }
}
