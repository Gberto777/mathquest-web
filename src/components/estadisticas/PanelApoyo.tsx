import { useEffect, useMemo, useState } from 'react'
import { mensajeDeError } from '../../supabase/errores'
import type { DatosReto } from '../../supabase/servicioSalas'
import type { ServicioEstadisticas } from '../../supabase/servicioEstadisticas'
import type { ErroresOperacion, EstadisticaAlumno, Operacion, Sala } from '../../supabase/tipos'
import {
  MIN_RESPUESTAS,
  UMBRAL_ACIERTOS,
  UMBRAL_FALLO_OPERACION,
  agruparPorOperacion,
  alertasDeApoyo,
  retoDeApoyo,
  tieneDatosSuficientes,
} from '../../utils/apoyo'
import { emojiAvatar } from '../../utils/avatares'
import { NOMBRE_OPERACION } from '../../utils/excel'
import { Panel } from './Comunes'

interface PanelApoyoProps {
  servicio: ServicioEstadisticas
  sala: Sala
  alumnos: EstadisticaAlumno[]
  /** Crea un reto en la sala. Sin él no se ofrece el botón. */
  crearReto?: (datos: DatosReto) => Promise<void>
}

type Estado = { estado: 'cargando' } | { estado: 'listo'; errores: Record<string, ErroresOperacion[]> } | { estado: 'error'; mensaje: string }

/** "Necesitan apoyo": alumnos que van mal en general o en una operación, con un reto de repaso a un clic. */
function PanelApoyo({ servicio, sala, alumnos, crearReto }: PanelApoyoProps) {
  const candidatos = useMemo(() => alumnos.filter(tieneDatosSuficientes), [alumnos])
  const [carga, setCarga] = useState<Estado>({ estado: 'cargando' })
  const [creados, setCreados] = useState<Operacion[]>([])
  const [creando, setCreando] = useState<Operacion | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  useEffect(() => {
    let vigente = true
    // Los fallos por operación de cada alumno con datos suficientes, en paralelo.
    Promise.all(candidatos.map(async (a) => [a.usuario_id, await servicio.erroresPorOperacion({ salaId: sala.id, usuarioId: a.usuario_id })] as const))
      .then((pares) => vigente && setCarga({ estado: 'listo', errores: Object.fromEntries(pares) }))
      .catch((e: unknown) => vigente && setCarga({ estado: 'error', mensaje: mensajeDeError(e, 'No se pudieron revisar los fallos de los alumnos.') }))
    return () => {
      vigente = false
    }
  }, [servicio, sala.id, candidatos])

  const alertas = carga.estado === 'listo' ? alertasDeApoyo(alumnos, carga.errores) : []
  const grupos = agruparPorOperacion(alertas)

  const crear = async (grupo: (typeof grupos)[number]) => {
    if (!crearReto) return
    const datos = retoDeApoyo(grupo)
    setCreando(grupo.operacion)
    setAviso(null)
    try {
      await crearReto(datos)
      setCreados((c) => [...c, grupo.operacion])
      setAviso(`✅ Reto «${datos.titulo}» creado: tus alumnos ya lo ven en la sala, en la web, la app y el juego 3D.`)
    } catch (e) {
      console.error(e)
      setAviso(`⚠️ ${mensajeDeError(e, 'No se pudo crear el reto.')}`)
    } finally {
      setCreando(null)
    }
  }

  return (
    <Panel titulo="🚩 Necesitan apoyo">
      <p className="mb-3 text-sm text-indigo-500">
        Se marca a quien acierta menos del {UMBRAL_ACIERTOS} % o falla el {UMBRAL_FALLO_OPERACION} % o más de una operación (con al
        menos {MIN_RESPUESTAS} respuestas).
      </p>

      {carga.estado === 'cargando' && <p className="text-indigo-400">⏳ Revisando a la clase…</p>}
      {carga.estado === 'error' && (
        <p className="font-semibold text-rose-600" role="alert">
          ⚠️ {carga.mensaje}
        </p>
      )}
      {carga.estado === 'listo' &&
        (candidatos.length === 0 ? (
          <p className="text-indigo-500">Todavía no hay datos suficientes: cada alumno necesita al menos {MIN_RESPUESTAS} respuestas.</p>
        ) : alertas.length === 0 ? (
          <p className="font-semibold text-emerald-700">🎉 Nadie necesita apoyo por ahora: toda la clase va bien.</p>
        ) : (
          <div className="flex flex-col gap-4">
            <ul className="flex flex-col divide-y divide-rose-100 rounded-2xl bg-rose-50 px-4" aria-label="Alumnos que necesitan apoyo">
              {alertas.map((a) => (
                <li key={a.usuario_id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                  <span className="text-2xl" aria-hidden="true">
                    {emojiAvatar(a.avatar)}
                  </span>
                  <span className="font-bold">{a.nombre}</span>
                  <span className="text-rose-700">{a.motivo}</span>
                </li>
              ))}
            </ul>

            {crearReto && grupos.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {grupos.map((g) => (
                  <button
                    key={g.operacion}
                    type="button"
                    disabled={creando !== null || creados.includes(g.operacion)}
                    onClick={() => void crear(g)}
                    className="rounded-full bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {creados.includes(g.operacion)
                      ? `✔ Reto de ${NOMBRE_OPERACION[g.operacion].toLowerCase()} creado`
                      : creando === g.operacion
                        ? '⏳ Creando…'
                        : `🎯 Crear reto de repaso: ${NOMBRE_OPERACION[g.operacion].toLowerCase()} (${g.nombres.length} ${g.nombres.length === 1 ? 'alumno' : 'alumnos'})`}
                  </button>
                ))}
              </div>
            )}
            <p className={aviso ? 'text-sm font-semibold text-indigo-700' : 'sr-only'} role="status">
              {aviso}
            </p>
          </div>
        ))}
    </Panel>
  )
}

export default PanelApoyo
