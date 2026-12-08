/*
 * Seguridad de la cuenta en el navegador: bloqueo temporal tras varios intentos fallidos de entrar,
 * fuerza de la contraseña y tiempos del cierre de sesión por inactividad.
 * La protección real contra ataques la pone además Supabase Auth (límite de peticiones en el servidor);
 * esto evita que alguien pruebe contraseñas una tras otra desde la misma computadora del aula.
 */

/** Intentos fallidos seguidos antes de bloquear el formulario. */
export const MAX_INTENTOS = 5
/** Tiempo de bloqueo tras agotar los intentos. */
export const BLOQUEO_MS = 60_000
/** Minutos sin actividad tras los que se cierra la sesión. */
export const INACTIVIDAD_MS = 30 * 60_000
/** Antelación con la que se avisa antes de cerrar la sesión. */
export const AVISO_INACTIVIDAD_MS = 60_000

/* ---------- Intentos de entrar ---------- */

export interface EstadoIntentos {
  /** Fallos seguidos desde el último acierto o bloqueo. */
  fallos: number
  /** Momento (ms) hasta el que el formulario está bloqueado; 0 si no lo está. */
  bloqueadoHasta: number
}

export const SIN_INTENTOS: EstadoIntentos = { fallos: 0, bloqueadoHasta: 0 }
const CLAVE_INTENTOS = 'mathquest.intentosEntrar'

/** Suma un fallo; al llegar a MAX_INTENTOS bloquea durante BLOQUEO_MS y reinicia la cuenta. */
export function registrarFallo(estado: EstadoIntentos, ahora: number): EstadoIntentos {
  const fallos = estado.fallos + 1
  return fallos >= MAX_INTENTOS ? { fallos: 0, bloqueadoHasta: ahora + BLOQUEO_MS } : { fallos, bloqueadoHasta: estado.bloqueadoHasta }
}

/** Segundos que faltan de bloqueo (0 si se puede intentar). */
export function segundosDeBloqueo(estado: EstadoIntentos, ahora: number): number {
  return Math.max(0, Math.ceil((estado.bloqueadoHasta - ahora) / 1000))
}

/** Intentos que quedan antes del bloqueo. */
export function intentosRestantes(estado: EstadoIntentos): number {
  return MAX_INTENTOS - estado.fallos
}

export function leerIntentos(almacen: Pick<Storage, 'getItem'> | null = almacenLocal()): EstadoIntentos {
  try {
    const dato = JSON.parse(almacen?.getItem(CLAVE_INTENTOS) ?? 'null') as Partial<EstadoIntentos> | null
    if (dato && Number.isFinite(dato.fallos) && Number.isFinite(dato.bloqueadoHasta)) {
      return { fallos: Math.max(0, Number(dato.fallos)), bloqueadoHasta: Math.max(0, Number(dato.bloqueadoHasta)) }
    }
  } catch {
    // Dato corrupto o almacenamiento bloqueado: se empieza de cero.
  }
  return SIN_INTENTOS
}

export function guardarIntentos(estado: EstadoIntentos, almacen: Pick<Storage, 'setItem'> | null = almacenLocal()): void {
  try {
    almacen?.setItem(CLAVE_INTENTOS, JSON.stringify(estado))
  } catch {
    // Sin almacenamiento (modo privado): el bloqueo dura solo mientras la página siga abierta.
  }
}

function almacenLocal(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/* ---------- Fuerza de la contraseña ---------- */

export type NivelFuerza = 0 | 1 | 2 | 3 | 4

export interface FuerzaPassword {
  /** 0 = vacía o muy débil … 4 = fuerte. */
  nivel: NivelFuerza
  etiqueta: string
  /** Lo que le falta, en palabras sencillas. */
  faltan: string[]
}

const ETIQUETAS = ['Muy débil', 'Débil', 'Regular', 'Buena', 'Fuerte'] as const

/** Evalúa la contraseña con reglas sencillas que un alumno pueda entender. */
export function fuerzaPassword(password: string): FuerzaPassword {
  const reglas: [boolean, string][] = [
    [password.length >= 8, 'al menos 8 caracteres'],
    [/\p{Ll}/u.test(password), 'una minúscula'],
    [/\p{Lu}/u.test(password), 'una mayúscula'],
    [/\d/.test(password), 'un número'],
    [/[^\p{L}\d\s]/u.test(password), 'un símbolo (por ejemplo ! # $)'],
  ]
  const cumplidas = reglas.filter(([ok]) => ok).length
  let nivel = cumplidas - 2 + (password.length >= 12 ? 1 : 0)
  if (password.length < 8) nivel = Math.min(nivel, 1)
  const acotado = Math.max(0, Math.min(4, password ? nivel : 0)) as NivelFuerza
  return { nivel: acotado, etiqueta: ETIQUETAS[acotado], faltan: reglas.filter(([ok]) => !ok).map(([, texto]) => texto) }
}

/* ---------- Aviso de cierre por inactividad ---------- */

const CLAVE_AVISO = 'mathquest.cierrePorInactividad'

/** Deja una marca para que la pantalla "Entrar" explique por qué se cerró la sesión. */
export function marcarCierrePorInactividad(): void {
  try {
    sessionStorage.setItem(CLAVE_AVISO, '1')
  } catch {
    // Sin almacenamiento: se cierra igual, solo que sin el aviso al volver.
  }
}

/** true si la última sesión se cerró por inactividad (y borra la marca para avisar una sola vez). */
export function tomarAvisoDeInactividad(): boolean {
  try {
    const hubo = sessionStorage.getItem(CLAVE_AVISO) === '1'
    sessionStorage.removeItem(CLAVE_AVISO)
    return hubo
  } catch {
    return false
  }
}
