import { Brush } from 'lucide-react'
import { useRef, type PointerEvent, type ReactNode, type RefObject } from 'react'
import { useTranslation } from '../../i18n/useTranslation'

const SWIPE_MIN_PX = 48

interface StageControlsProps {
  zoneRef: RefObject<HTMLDivElement | null>
  mode: 'hero' | 'diorama'
  /** Nombre del héroe o de la saga; `undefined` si no hay ningún gato. */
  title: string | undefined
  onPoke: () => void
  onSwipe: (step: 1 | -1) => void
  onCustomize: () => void
  /** specs/058: guía de primeros pasos, sobre la parte baja del escenario. */
  children?: ReactNode
}

/** Zona central: los personajes los pinta la escena de detrás; aquí solo hay controles DOM. */
export function StageControls({ zoneRef, mode, title, onPoke, onSwipe, onCustomize, children }: StageControlsProps) {
  const { t } = useTranslation()
  const startXRef = useRef<number | null>(null)

  const endSwipe = (event: PointerEvent) => {
    const start = startXRef.current
    startXRef.current = null
    if (start === null || mode !== 'diorama') return
    const delta = event.clientX - start
    if (Math.abs(delta) >= SWIPE_MIN_PX) onSwipe(delta < 0 ? 1 : -1)
  }

  return (
    <section className="lobby-zone">
      <div
        ref={zoneRef}
        className="lobby-zone__stage"
        onPointerDown={(event) => {
          startXRef.current = event.clientX
        }}
        onPointerUp={endSwipe}
        onPointerCancel={() => {
          startXRef.current = null
        }}
      >
        {mode === 'hero' && title && <button className="lobby-zone__poke" onClick={onPoke} aria-label={`${t('lobby.greet')} ${title}`} />}
      </div>
      {children}
      <div className="lobby-glass lobby-plate">
        <strong>{title ?? t('lobby.noHeroes')}</strong>
        <button className="lobby-icon-button" onClick={onCustomize} aria-label={t('lobby.customize')} title={t('lobby.customize')}>
          <Brush size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
