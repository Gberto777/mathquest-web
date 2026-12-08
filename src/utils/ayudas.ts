/*
 * Textos de ayuda de cada módulo de la web: qué es la pantalla y cómo se usa, en pasos cortos.
 * Los muestra <AyudaModulo>; se pueden cerrar y volver a abrir con "¿Cómo funciona?".
 */

export interface Ayuda {
  /** Identificador estable: se usa para recordar si el usuario ya la cerró. */
  id: string
  titulo: string
  /** Una frase: para qué sirve esta pantalla. */
  resumen: string
  pasos: string[]
}

export const AYUDAS = {
  practica: {
    id: 'practica',
    titulo: 'Práctica rápida',
    resumen: 'Resuelve operaciones para sumar puntos y subir de nivel.',
    pasos: [
      'Pulsa Comenzar juego, escribe el resultado y pulsa Responder (o Enter).',
      'Cada acierto suma 10 puntos × el nivel; con 5 aciertos subes de nivel.',
      'Cada error quita una de tus 3 vidas. Si entras con tu cuenta, la partida se guarda en tu perfil.',
    ],
  },
  misSalas: {
    id: 'mis-salas',
    titulo: 'Mis salas',
    resumen: 'Aquí entras a las salas de tu clase con el código que te da tu docente.',
    pasos: [
      'Escribe el código (3 letras y 4 números, como MUL-4821) y pulsa Entrar a la sala.',
      'Las salas en las que ya estás aparecen abajo: tócalas para volver a entrar.',
    ],
  },
  salaAlumno: {
    id: 'sala-alumno',
    titulo: 'Jugar en la sala',
    resumen: 'Tu docente ve tu partida en vivo mientras juegas aquí.',
    pasos: [
      'Comenzar juego inicia una partida con el tema de la sala.',
      'En Retos de tu docente ves cada meta y tu mejor marca; pulsa Jugar para intentarlo.',
      'El ranking de la sala muestra las mejores puntuaciones de tus compañeros.',
    ],
  },
  perfil: {
    id: 'perfil',
    titulo: 'Mi perfil y logros',
    resumen: 'Tus resultados de la web, la app y el juego 3D, todos juntos.',
    pasos: [
      'Arriba están tus cifras: partidas, mejor puntuación, aciertos y minutos jugados.',
      'Dónde fallo más te dice qué operación practicar; el reto del día cambia cada día.',
      'Con Editar perfil cambias tu nombre y tu avatar.',
    ],
  },
  ranking: {
    id: 'ranking',
    titulo: 'Ranking',
    resumen: 'La mejor puntuación de cada jugador, sumando web, app y juego 3D.',
    pasos: ['Cambia entre Esta semana y Siempre.', 'Tu fila aparece resaltada con (tú).'],
  },
  panelDocente: {
    id: 'panel-docente',
    titulo: 'Panel docente',
    resumen: 'Crea salas para tu clase y sigue a tus alumnos.',
    pasos: [
      'Pulsa Nueva sala, elige el tema, la dificultad y el límite de jugadores.',
      'Comparte el código de la sala con tus alumnos: entran desde la web, la app o el juego 3D.',
      'Ver sala abre el panel en vivo; Cerrar impide que entren más alumnos.',
    ],
  },
  salaDocente: {
    id: 'sala-docente',
    titulo: 'Panel de la sala',
    resumen: 'Proyecta el código y sigue a tu clase en tiempo real.',
    pasos: [
      'En vivo: quién está conectado y, si juega, su nivel, puntos y vidas.',
      'Progreso: aciertos por alumno, quién necesita apoyo y el botón Exportar a Excel.',
      'Retos: crea metas de aciertos y mira quién las cumplió. Ranking: las mejores marcas de la sala.',
    ],
  },
  admin: {
    id: 'admin',
    titulo: 'Panel de administración',
    resumen: 'Gestiona las cuentas de toda la plataforma.',
    pasos: [
      'El resumen muestra usuarios, salas y partidas de hoy y de la semana.',
      'Busca por nombre o correo y filtra por rol o estado.',
      'Nuevo usuario crea una cuenta; Editar cambia el nombre o el rol; Desactivar bloquea el acceso.',
    ],
  },
} satisfies Record<string, Ayuda>

export type IdGuia = 'alumno' | 'docente' | 'admin'

export interface PasoGuia {
  icono: string
  titulo: string
  texto: string
}

/** Guía de bienvenida que aparece la primera vez que alguien entra, según su rol. */
export const GUIAS: Record<IdGuia, PasoGuia[]> = {
  alumno: [
    { icono: '👋', titulo: '¡Bienvenido a MathQuest!', texto: 'Tu cuenta sirve en la web, la app móvil y el juego 3D: todo lo que juegues se suma aquí.' },
    { icono: '🎮', titulo: 'Practica cuando quieras', texto: 'Práctica rápida para jugar al momento y el Reto del día, que cambia cada día.' },
    { icono: '🏫', titulo: 'Únete a tu clase', texto: 'En Mis salas escribe el código que te dé tu docente. Él verá tu partida en vivo.' },
    { icono: '📊', titulo: 'Mira cómo vas', texto: 'En Mi perfil ves tus logros y dónde fallas más; en Ranking, tu lugar.' },
  ],
  docente: [
    { icono: '👋', titulo: '¡Bienvenido, docente!', texto: 'Desde aquí creas salas y sigues el avance de tus alumnos en la web, la app y el juego 3D.' },
    { icono: '🏫', titulo: 'Crea una sala', texto: 'En Panel docente pulsa Nueva sala y proyecta el código para que tus alumnos entren.' },
    { icono: '📈', titulo: 'Sigue a tu clase', texto: 'En la sala ves quién juega en vivo, y en Progreso quién necesita apoyo y en qué operación.' },
    { icono: '🎯', titulo: 'Retos y reportes', texto: 'Crea retos con meta de aciertos y exporta el progreso a Excel.' },
  ],
  admin: [
    { icono: '👋', titulo: '¡Bienvenido, administrador!', texto: 'Tienes acceso a toda la plataforma.' },
    { icono: '🛠️', titulo: 'Gestiona usuarios', texto: 'En Panel de administración creas cuentas, cambias roles y desactivas usuarios.' },
    { icono: '📊', titulo: 'Resumen del sistema', texto: 'Ves usuarios, salas y partidas de hoy y de la semana en cada plataforma.' },
    { icono: '👩‍🏫', titulo: 'También eres docente', texto: 'Puedes crear salas y ver todas las salas de la plataforma desde el Panel docente.' },
  ],
}

/* ---------- Recordar lo que el usuario ya cerró ---------- */

const PREFIJO = 'mathquest.ayuda.'

export function ayudaCerrada(id: string): boolean {
  try {
    return localStorage.getItem(PREFIJO + id) === 'cerrada'
  } catch {
    return false
  }
}

export function marcarAyuda(id: string, cerrada: boolean): void {
  try {
    if (cerrada) localStorage.setItem(PREFIJO + id, 'cerrada')
    else localStorage.removeItem(PREFIJO + id)
  } catch {
    // Sin almacenamiento: la ayuda volverá a salir la próxima vez.
  }
}

/** Clave de la guía de bienvenida de un usuario concreto (cada cuenta la ve una vez por navegador). */
export const idGuia = (usuarioId: string) => `guia-${usuarioId}`
