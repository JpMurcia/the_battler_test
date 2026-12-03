import { useState } from 'react'
import type { ScenePanel } from '../../data/unitPresentation'
import { ImpactBurst, SceneBackdrop } from '../../game/comic/SceneBackdrop'
import { UnitPortrait } from '../shared/UnitPortrait'

/** Una viñeta, decorativa: el texto lo pone quien la usa. `animated` solo mueve por CSS y respeta movimiento reducido. */
export function ComicPanel({ panel, animated = false }: { panel: ScenePanel; animated?: boolean }) {
  const [failedImage, setFailedImage] = useState<string>()
  if (panel.image && failedImage !== panel.image) {
    return (
      <div className="comic-panel" aria-hidden="true">
        <img className="comic-panel__image" src={panel.image} alt="" onError={() => setFailedImage(panel.image)} />
      </div>
    )
  }
  return (
    <div className={`comic-panel${animated ? ' comic-panel--animated' : ''}`} aria-hidden="true">
      <SceneBackdrop id={panel.backdrop} />
      {panel.cast.some(({ pose }) => pose === 'attack') && panel.cast.length > 1 && <ImpactBurst />}
      {panel.cast.map(({ unitId, x, size, pose, flip }) => (
        <div key={unitId} className="comic-actor" style={{ left: `${x}%`, height: `${size}%` }}>
          <div className={`comic-actor__pose comic-actor__pose--${pose}`}>
            <div className={flip ? 'comic-actor__flip' : undefined}>
              <UnitPortrait catId={unitId} form="Base" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
