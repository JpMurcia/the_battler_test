import { useEffect } from 'react'
import { useMetaStore } from '../state/useMetaStore'
import type { Screen } from '../types/screen'
import { audio, type AudioEngine } from './audioEngine'
import { startBattleSounds } from './battleSounds'
import type { TrackId } from './music'
import { SFX, type SfxId } from './sfx'

/** specs/055-sonido (FR-005): pista de cada vista base. `Result` entra tras la fanfarria. */
export function musicForScreen(screen: Screen | null): { track: TrackId | null; delayMs: number } {
  switch (screen) {
    case 'Battle':
      return { track: 'battle', delayMs: 0 }
    case 'Result':
      return { track: 'lobby', delayMs: 1200 }
    case null:
      return { track: null, delayMs: 0 }
    default:
      return { track: 'lobby', delayMs: 0 }
  }
}

const TAPPABLE = 'button, a[href], [role="button"], [role="tab"], [role="option"], summary'

/**
 * Efecto de un toque (FR-008): `data-sfx` en el control o en un ancestro elige el efecto (`none` = ninguno);
 * sin él, un botón habilitado suena `tap`.
 */
export function sfxForTarget(target: EventTarget | null): SfxId | null {
  if (!(target instanceof Element)) return null
  const tappable = target.closest(TAPPABLE)
  if (!tappable || tappable.matches(':disabled, [aria-disabled="true"]')) return null
  const chosen = tappable.closest<HTMLElement>('[data-sfx]')?.dataset.sfx
  if (chosen === 'none') return null
  return chosen && chosen in SFX ? (chosen as SfxId) : 'tap'
}

/** Deja el motor enganchado al documento: desbloqueo con el primer gesto, segundo plano y toques. */
export function attachAudioToDocument(engine: AudioEngine = audio): () => void {
  const unlock = () => engine.unlock()
  const onVisibility = () => engine.setHidden(document.hidden)
  const onClick = (event: MouseEvent) => {
    const id = sfxForTarget(event.target)
    if (id) engine.play(id)
  }
  window.addEventListener('pointerdown', unlock, true)
  window.addEventListener('keydown', unlock, true)
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('click', onClick, true)
  return () => {
    window.removeEventListener('pointerdown', unlock, true)
    window.removeEventListener('keydown', unlock, true)
    document.removeEventListener('visibilitychange', onVisibility)
    document.removeEventListener('click', onClick, true)
  }
}

/**
 * specs/055-sonido: une el motor de audio con la app. Los volúmenes se leen con una suscripción y no con un
 * selector, para que mover un control de volumen no vuelva a renderizar `App` (Constitución § VI).
 * `screen = null` es una pantalla de carga o de error: sin música.
 */
export function useAudioSync(screen: Screen | null): void {
  useEffect(() => attachAudioToDocument(), [])

  useEffect(() => {
    const apply = ({ musicVolume, sfxVolume }: { musicVolume: number; sfxVolume: number }) => audio.setVolumes({ music: musicVolume, sfx: sfxVolume })
    apply(useMetaStore.getState().settings)
    return useMetaStore.subscribe((next, prev) => {
      if (next.settings !== prev.settings) apply(next.settings)
    })
  }, [])

  useEffect(() => {
    const { track, delayMs } = musicForScreen(screen)
    audio.setMusic(track, delayMs)
  }, [screen])

  useEffect(() => (screen === 'Battle' ? startBattleSounds() : undefined), [screen])
}
