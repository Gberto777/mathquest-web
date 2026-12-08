import { fuerzaPassword } from '../../utils/seguridad'

const COLORES = ['bg-rose-500', 'bg-rose-400', 'bg-amber-400', 'bg-lime-400', 'bg-emerald-400']

interface MedidorPasswordProps {
  password: string
  /** Estilo sobre fondo claro (diálogos blancos) en lugar del degradado morado. */
  claro?: boolean
}

/** Barra que muestra qué tan segura es una contraseña nueva y qué le falta. */
function MedidorPassword({ password, claro = false }: MedidorPasswordProps) {
  if (!password) return null
  const { nivel, etiqueta, faltan } = fuerzaPassword(password)
  const texto = claro ? 'text-indigo-700' : 'text-indigo-100'
  return (
    <div className="w-full px-2 text-left" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-2 flex-1 rounded-full ${i < Math.max(nivel, 1) ? COLORES[nivel] : claro ? 'bg-indigo-100' : 'bg-white/25'}`} />
        ))}
      </div>
      <p className={`mt-1.5 text-sm ${texto}`}>
        Seguridad: <strong>{etiqueta}</strong>
        {faltan.length > 0 && <> · Agrega {faltan.slice(0, 2).join(' y ')}</>}
      </p>
    </div>
  )
}

export default MedidorPassword
