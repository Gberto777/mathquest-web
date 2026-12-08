import { useEffect, useRef, useState } from 'react'
import { AVISO_INACTIVIDAD_MS, INACTIVIDAD_MS, marcarCierrePorInactividad } from '../utils/seguridad'
import { useAuth } from './contexto'

const EVENTOS = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const

interface VigilanteInactividadProps {
  /** Para los tests: tiempos más cortos. */
  inactividadMs?: number
  avisoMs?: number
}

/**
 * Cierra la sesión tras INACTIVIDAD_MS sin tocar la página (pensado para las computadoras compartidas
 * del aula). Un minuto antes muestra un aviso con cuenta atrás y el botón "Seguir conectado".
 */
function VigilanteInactividad({ inactividadMs = INACTIVIDAD_MS, avisoMs = AVISO_INACTIVIDAD_MS }: VigilanteInactividadProps) {
  const { auth, cerrarSesion } = useAuth()
  const conSesion = auth.estado === 'sesion'
  const ultimaActividad = useRef(0)
  const [restante, setRestante] = useState<number | null>(null)

  useEffect(() => {
    if (!conSesion) return
    ultimaActividad.current = Date.now()
    const marcar = () => {
      ultimaActividad.current = Date.now()
    }
    for (const evento of EVENTOS) window.addEventListener(evento, marcar, { passive: true })

    const id = window.setInterval(() => {
      const quieto = Date.now() - ultimaActividad.current
      if (quieto >= inactividadMs) {
        window.clearInterval(id)
        setRestante(null)
        marcarCierrePorInactividad()
        // Primero se cierra la sesión y después se lleva a "Entrar", donde aparece el aviso.
        void cerrarSesion()
          .then(() => window.setTimeout(() => (window.location.hash = '#/entrar'), 0))
          .catch((e: unknown) => console.error(e))
      } else if (quieto >= inactividadMs - avisoMs) {
        setRestante(Math.ceil((inactividadMs - quieto) / 1000))
      } else {
        setRestante(null)
      }
    }, 250)

    return () => {
      window.clearInterval(id)
      for (const evento of EVENTOS) window.removeEventListener(evento, marcar)
    }
  }, [conSesion, cerrarSesion, inactividadMs, avisoMs])

  if (!conSesion || restante === null) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-indigo-950/70 p-4 font-game backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="titulo-inactividad"
        className="flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl bg-white p-7 text-center text-indigo-900 shadow-2xl"
      >
        <div className="text-5xl" aria-hidden="true">
          ⏰
        </div>
        <h2 id="titulo-inactividad" className="text-2xl font-bold">
          ¿Sigues ahí?
        </h2>
        <p>
          Por seguridad, tu sesión se cerrará en <strong className="tabular-nums">{restante} s</strong> porque no has usado la
          página en un rato.
        </p>
        <button
          type="button"
          onClick={() => {
            ultimaActividad.current = Date.now()
            setRestante(null)
          }}
          className="rounded-full bg-amber-400 px-6 py-3 text-lg font-bold text-indigo-950 shadow-[0_5px_0_0_#d97706] hover:bg-amber-300"
        >
          Seguir conectado
        </button>
      </div>
    </div>
  )
}

export default VigilanteInactividad
