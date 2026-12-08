import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/contexto'
import {
  SIN_INTENTOS,
  guardarIntentos,
  intentosRestantes,
  leerIntentos,
  registrarFallo,
  segundosDeBloqueo,
  tomarAvisoDeInactividad,
} from '../../utils/seguridad'
import { errorEmail, primerError } from '../../utils/validacionCuenta'
import { CampoTexto, EnlaceTexto, FormularioCuenta } from './Formulario'

interface PantallaEntrarProps {
  /** Aviso sobre el formulario, p. ej. cuando se intenta abrir una página protegida. */
  aviso?: string
}

/** Códigos de Supabase Auth que cuentan como un intento fallido (datos incorrectos). */
const ES_FALLO = new Set(['invalid_credentials', 'invalid_grant'])

function PantallaEntrar({ aviso }: PantallaEntrarProps) {
  const { iniciarSesion } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [intentos, setIntentos] = useState(leerIntentos)
  const [ahora, setAhora] = useState(() => Date.now())
  // Si la sesión se cerró por inactividad, se avisa una sola vez.
  const [porInactividad] = useState(tomarAvisoDeInactividad)

  const segundos = segundosDeBloqueo(intentos, ahora)

  // Mientras dure el bloqueo, la cuenta atrás avanza cada segundo.
  useEffect(() => {
    if (segundos <= 0) return
    const id = window.setInterval(() => setAhora(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [segundos])

  const actualizar = (estado: typeof intentos) => {
    setIntentos(estado)
    setAhora(Date.now())
    guardarIntentos(estado)
  }

  const quedan = intentosRestantes(intentos)
  const bloqueo = segundos > 0 ? `Demasiados intentos fallidos. Por seguridad, espera ${segundos} s para volver a intentarlo.` : null

  return (
    <FormularioCuenta
      icono="🔑"
      titulo="Entrar"
      subtitulo={
        porInactividad
          ? 'Cerramos tu sesión tras 30 minutos sin actividad, para proteger tu cuenta. Vuelve a entrar.'
          : (aviso ?? 'Usa tu cuenta de MathQuest: la misma en la web, la app y el juego.')
      }
      textoBoton="🚪 Entrar"
      textoEnviando="Entrando…"
      validar={() => primerError(errorEmail(email), password ? null : 'Escribe tu contraseña.')}
      // Al entrar, el contexto de sesión cambia y la pantalla se sustituye sola.
      enviar={async () => {
        try {
          await iniciarSesion(email, password)
          actualizar(SIN_INTENTOS)
        } catch (error) {
          const codigo = (error as { code?: unknown } | null)?.code
          if (typeof codigo === 'string' && ES_FALLO.has(codigo)) {
            const nuevo = registrarFallo(intentos, Date.now())
            actualizar(nuevo)
            const restantes = intentosRestantes(nuevo)
            if (nuevo.fallos > 0 && restantes <= 2) {
              throw Object.assign(new Error('fallo'), {
                code: codigo,
                aviso: `Correo o contraseña incorrectos. ${restantes === 1 ? 'Te queda 1 intento' : `Te quedan ${restantes} intentos`} antes de un bloqueo de 1 minuto.`,
              })
            }
          }
          throw error
        }
      }}
      errorPorDefecto="No se pudo entrar. Inténtalo de nuevo."
      bloqueo={bloqueo}
      pie={
        <>
          {quedan < 5 && !bloqueo && <p className="text-sm text-indigo-100">Intentos antes del bloqueo: {quedan}</p>}
          <EnlaceTexto href="#/recuperar">¿Olvidaste tu contraseña?</EnlaceTexto>
          <p>
            ¿No tienes cuenta? <EnlaceTexto href="#/registro">Créala aquí</EnlaceTexto>
          </p>
          <EnlaceTexto href="#/">⬅ Volver al juego</EnlaceTexto>
        </>
      }
    >
      <CampoTexto
        etiqueta="Correo"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        placeholder="ana@colegio.edu"
        autoFocus
      />
      <CampoTexto
        etiqueta="Contraseña"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
      />
    </FormularioCuenta>
  )
}

export default PantallaEntrar
