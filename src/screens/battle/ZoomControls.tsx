import { Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MAX_ZOOM, MIN_ZOOM } from '../../game/camera/camera'
import { cameraStore, subscribeZoom } from '../../game/camera/cameraStore'
import { stepZoom } from '../../game/camera/useCameraGestures'
import { useTranslation } from '../../i18n/useTranslation'

/** specs/083 (US3): botones +/– de la cámara. Solo se repinta cuando cambia el zoom, nunca por fotograma. */
export function ZoomControls() {
  const { t } = useTranslation()
  const [zoom, setZoom] = useState(cameraStore.state.zoom)
  useEffect(() => subscribeZoom(setZoom), [])
  return (
    <div className="battle-zoom" role="group" aria-label={`${t('battle.zoomIn')} / ${t('battle.zoomOut')}`}>
      <button className="btn btn-icon" aria-label={t('battle.zoomIn')} disabled={zoom >= MAX_ZOOM} onClick={() => stepZoom(1)}>
        <Plus size={18} aria-hidden="true" />
      </button>
      <span className="battle-zoom__value" aria-hidden="true">
        ×{zoom.toFixed(1).replace('.0', '')}
      </span>
      <button className="btn btn-icon" aria-label={t('battle.zoomOut')} disabled={zoom <= MIN_ZOOM} onClick={() => stepZoom(-1)}>
        <Minus size={18} aria-hidden="true" />
      </button>
    </div>
  )
}
