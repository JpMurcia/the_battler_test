import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { PresentationScene } from '../../data/unitPresentation'
import { useTranslation } from '../../i18n/useTranslation'
import { PanelOverlay } from '../shared/PanelOverlay'
import { ComicPanel } from './ComicPanel'

const PANEL_SECONDS = 3.2
const SWIPE_PX = 40

/** specs/048 (US4). Escena ampliada: toque, deslizamiento, flechas o reproducción automática a petición. */
export function ComicViewer({ scene, onClose }: { scene: PresentationScene; onClose: () => void }) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const swipeRef = useRef<number | null>(null)
  const last = scene.panels.length - 1
  const isComic = last > 0
  const panel = scene.panels[index]

  const go = (next: number) => {
    setPlaying(false)
    setIndex(Math.max(0, Math.min(last, next)))
  }

  useEffect(() => {
    if (!playing) return
    if (index >= last) {
      setPlaying(false)
      return
    }
    const timer = setTimeout(() => setIndex(index + 1), PANEL_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [playing, index, last])

  const togglePlay = () => {
    if (!playing && index >= last) setIndex(0)
    setPlaying(!playing)
  }

  const handleKeys = (event: KeyboardEvent) => {
    if (!isComic || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return
    // No debe cambiar de pestaña en la ficha que hay debajo.
    event.stopPropagation()
    go(index + (event.key === 'ArrowRight' ? 1 : -1))
  }

  return (
    <PanelOverlay full labelledBy={scene.title} onClose={onClose}>
      <div className="comic-viewer" onKeyDown={handleKeys}>
        <h2>{scene.title}</h2>
        <div
          className="comic-viewer__stage"
          onPointerDown={(event) => {
            swipeRef.current = event.clientX
          }}
          onPointerUp={(event) => {
            const start = swipeRef.current
            swipeRef.current = null
            if (!isComic || start === null) return
            const moved = event.clientX - start
            go(index + (moved > SWIPE_PX ? -1 : 1))
          }}
        >
          <ComicPanel key={index} panel={panel} animated={scene.kind === 'animation'} />
        </div>
        <p className="comic-viewer__text" aria-live="polite">
          {isComic && (
            <span className="sr-only">
              {t('scene.panel')} {index + 1}:{' '}
            </span>
          )}
          {panel.text}
        </p>
        {isComic && (
          <div className="comic-viewer__bar">
            <button className="btn btn-icon" aria-label={t('scene.previous')} disabled={index === 0} onClick={() => go(index - 1)}>
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button className="btn" onClick={togglePlay}>
              {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              {playing ? t('scene.pause') : t('scene.play')}
            </button>
            <span className="comic-viewer__count" aria-hidden="true">
              {index + 1}/{last + 1}
            </span>
            <button className="btn btn-icon" aria-label={t('scene.next')} disabled={index === last} onClick={() => go(index + 1)}>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </PanelOverlay>
  )
}
