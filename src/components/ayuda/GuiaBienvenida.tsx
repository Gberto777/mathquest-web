import { useEffect, useState } from 'react'
import type { Rol } from '../../supabase/tipos'
import { GUIAS, ayudaCerrada, idGuia, marcarAyuda } from '../../utils/ayudas'

interface GuiaBienvenidaProps {
  usuarioId: string
  rol: Rol
  /** Abrirla aunque ya se haya visto (botón "Ver la guía de nuevo"). */
  forzar?: boolean
  alCerrar?: () => void
}

/** Guía de bienvenida en pasos, según el rol. Sale la primera vez que la cuenta entra en este navegador. */
function GuiaBienvenida({ usuarioId, rol, forzar = false, alCerrar }: GuiaBienvenidaProps) {
  const clave = idGuia(usuarioId)
  const [visible, setVisible] = useState(() => forzar || !ayudaCerrada(clave))
  const [paso, setPaso] = useState(0)
  const pasos = GUIAS[rol]

  const cerrar = () => {
    marcarAyuda(clave, true)
    setVisible(false)
    alCerrar?.()
  }

  useEffect(() => {
    if (!visible) return
    const alPulsar = (e: KeyboardEvent) => e.key === 'Escape' && cerrar()
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  })

  if (!visible) return null
  const actual = pasos[paso]
  const ultimo = paso === pasos.length - 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-guia"
        className="flex w-full max-w-md animate-pop flex-col items-center gap-4 rounded-3xl bg-white p-7 text-center text-indigo-900 shadow-2xl"
      >
        <p className="text-sm font-semibold tracking-widest text-indigo-400 uppercase">
          Paso {paso + 1} de {pasos.length}
        </p>
        <div className="text-6xl" aria-hidden="true">
          {actual.icono}
        </div>
        <h2 id="titulo-guia" className="text-2xl font-bold">
          {actual.titulo}
        </h2>
        <p className="text-lg text-indigo-700">{actual.texto}</p>
        <div className="flex gap-2" aria-hidden="true">
          {pasos.map((_, i) => (
            <span key={i} className={`h-2 w-8 rounded-full ${i === paso ? 'bg-indigo-600' : 'bg-indigo-100'}`} />
          ))}
        </div>
        <div className="flex w-full items-center justify-between gap-3 pt-2">
          <button type="button" onClick={cerrar} className="rounded-full px-4 py-2 font-semibold text-indigo-500 hover:bg-indigo-50">
            Saltar guía
          </button>
          <div className="flex gap-2">
            {paso > 0 && (
              <button
                type="button"
                onClick={() => setPaso(paso - 1)}
                className="rounded-full px-4 py-2 font-semibold text-indigo-700 ring-2 ring-indigo-200 hover:bg-indigo-50"
              >
                Atrás
              </button>
            )}
            <button
              type="button"
              onClick={() => (ultimo ? cerrar() : setPaso(paso + 1))}
              className="rounded-full bg-amber-400 px-5 py-2 font-bold text-indigo-950 shadow-[0_4px_0_0_#d97706] hover:bg-amber-300"
            >
              {ultimo ? '¡Empezar!' : 'Siguiente'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GuiaBienvenida
