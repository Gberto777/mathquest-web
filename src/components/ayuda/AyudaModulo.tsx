import { useState } from 'react'
import { ayudaCerrada, marcarAyuda, type Ayuda } from '../../utils/ayudas'

/**
 * Recuadro "Cómo funciona" de un módulo. Aparece abierto la primera vez; al pulsar Entendido se
 * recuerda en el navegador y queda solo el botón "¿Cómo funciona?" para volver a abrirlo.
 */
function AyudaModulo({ id, titulo, resumen, pasos }: Ayuda) {
  const [abierta, setAbierta] = useState(() => !ayudaCerrada(id))

  if (!abierta) {
    return (
      <div className="flex w-full justify-start">
        <button
          type="button"
          onClick={() => {
            marcarAyuda(id, false)
            setAbierta(true)
          }}
          className="rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
        >
          💡 ¿Cómo funciona?
        </button>
      </div>
    )
  }

  return (
    <aside
      aria-label={`Ayuda: ${titulo}`}
      className="w-full animate-pop rounded-3xl bg-white/15 p-5 text-left text-white ring-1 ring-white/25 backdrop-blur"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-widest text-amber-200 uppercase">💡 Cómo funciona</p>
          <p className="mt-1 text-lg font-semibold">{resumen}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            marcarAyuda(id, true)
            setAbierta(false)
          }}
          className="shrink-0 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-indigo-800 hover:bg-amber-100"
        >
          Entendido
        </button>
      </div>
      <ol className="mt-3 flex flex-col gap-1.5 text-indigo-50">
        {pasos.map((paso, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-300 text-sm font-bold text-amber-950">
              {i + 1}
            </span>
            <span>{paso}</span>
          </li>
        ))}
      </ol>
    </aside>
  )
}

export default AyudaModulo
