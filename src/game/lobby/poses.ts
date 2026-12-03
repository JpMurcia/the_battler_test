/** specs/047 (data-model.md § Poses). Funciones puras de la escena del lobby y la portada. */
export interface Pointer {
  x: number
  y: number
}

export const PARALLAX_MAX_PX = 24
export const POKE_DURATION_SECONDS = 0.45

const clamp = (value: number) => Math.max(-1, Math.min(1, value))

export function getParallaxOffset(pointer: Pointer, depth: number, reduced: boolean): Pointer {
  if (reduced) return { x: 0, y: 0 }
  // El eje vertical se mueve menos: el suelo no debe separarse de los personajes. `0 -` evita el -0.
  return { x: 0 - clamp(pointer.x) * PARALLAX_MAX_PX * depth, y: 0 - clamp(pointer.y) * PARALLAX_MAX_PX * depth * 0.4 }
}

/** Puntero simulado para pantallas táctiles: deriva lenta y continua. */
export function getDriftPointer(seconds: number): Pointer {
  return { x: Math.sin(seconds * 0.35), y: Math.cos(seconds * 0.27) * 0.6 }
}

export interface LobbyPose {
  offsetY: number
  scaleX: number
  scaleY: number
}

const REST: LobbyPose = { offsetY: 0, scaleX: 1, scaleY: 1 }

export function getBreathPose(seconds: number, reduced: boolean): LobbyPose {
  if (reduced) return REST
  const wave = Math.sin(seconds * 2.2)
  return { offsetY: 0, scaleX: 1 - wave * 0.012, scaleY: 1 + wave * 0.022 }
}

/** Salto con estiramiento al tocar al héroe; fuera de su duración es reposo. `offsetY` va en fracción de su altura. */
export function getPokePose(elapsedSeconds: number, reduced: boolean): LobbyPose {
  if (reduced || elapsedSeconds < 0 || elapsedSeconds >= POKE_DURATION_SECONDS) return REST
  const arc = Math.sin((elapsedSeconds / POKE_DURATION_SECONDS) * Math.PI)
  return { offsetY: -arc * 0.18, scaleX: 1 - arc * 0.08, scaleY: 1 + arc * 0.1 }
}

/** Patrulla de la portada: posición horizontal 0–1 con vuelta, repartida entre los gatos. */
export function getPatrolX(seconds: number, index: number, count: number, reduced: boolean): number {
  const start = (index + 0.5) / count
  return reduced ? start : (start + seconds * 0.022) % 1
}

/** specs/048. Poses que se pueden probar en la ficha; desplazamientos en fracción de la altura de la unidad. */
export type ShowcasePoseName = 'idle' | 'attack' | 'hit' | 'spawn'

export interface PoseRequest {
  name: ShowcasePoseName
  /** Cambia en cada pulsación: repetir la misma pose la vuelve a lanzar. */
  count: number
}

export interface ShowcasePose {
  offsetX: number
  offsetY: number
  scaleX: number
  scaleY: number
  rotation: number
  alpha: number
}

export const SHOWCASE_POSE_SECONDS: Record<ShowcasePoseName, number> = { idle: 0, attack: 0.6, hit: 0.5, spawn: 0.7 }

const SHOWCASE_REST: ShowcasePose = { offsetX: 0, offsetY: 0, scaleX: 1, scaleY: 1, rotation: 0, alpha: 1 }
/** Momento representativo de cada pose: con movimiento reducido se muestra quieto durante su duración. */
const POSE_KEYFRAME: Record<ShowcasePoseName, number> = { idle: 0, attack: 0.45, hit: 0.2, spawn: 1 }

export function getShowcasePose(name: ShowcasePoseName, elapsedSeconds: number, reduced: boolean): ShowcasePose {
  const duration = SHOWCASE_POSE_SECONDS[name]
  if (name === 'idle' || elapsedSeconds < 0 || elapsedSeconds >= duration) return SHOWCASE_REST
  const t = reduced ? POSE_KEYFRAME[name] : elapsedSeconds / duration
  if (name === 'attack') {
    // Toma impulso, embiste y vuelve.
    const lunge = t < 0.25 ? -0.08 * (t / 0.25) : t < 0.5 ? -0.08 + 0.4 * ((t - 0.25) / 0.25) : 0.32 * (1 - (t - 0.5) / 0.5)
    const strike = Math.max(0, lunge) / 0.32
    return { ...SHOWCASE_REST, offsetX: lunge, rotation: 0.16 * strike, scaleX: 1 + 0.08 * strike, scaleY: 1 - 0.04 * strike }
  }
  if (name === 'hit') {
    const fade = 1 - t
    return { ...SHOWCASE_REST, offsetX: -0.16 * fade + Math.sin(t * 34) * 0.02 * fade, rotation: -0.22 * fade, scaleX: 1 - 0.08 * fade, alpha: reduced || Math.floor(t * 10) % 2 === 0 ? 0.7 + 0.3 * t : 1 }
  }
  const landed = Math.min(1, t / 0.6)
  const squash = t > 0.6 && t < 1 ? Math.sin(((t - 0.6) / 0.4) * Math.PI) : 0
  return { ...SHOWCASE_REST, offsetY: -0.9 * (1 - landed * landed), scaleX: 1 + squash * 0.14, scaleY: 1 - squash * 0.14, alpha: Math.min(1, t / 0.2) }
}
