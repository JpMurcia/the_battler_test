import { RefreshCw } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'
import type { Screen } from '../types/screen'
import { usePwaStore } from './pwaStore'
import { shouldShowUpdateNotice } from './updateNoticeRule'
import './pwa.css'

/**
 * specs/057 (FR-007, contracts/ui.md). «Nueva versión lista» arriba y al centro, nunca en batalla. «Actualizar» recarga
 * en la versión nueva; «Luego» lo oculta y la versión se aplica la próxima vez que se abra el juego.
 */
export function UpdateNotice({ screen }: { screen: Screen }) {
  const { t } = useTranslation()
  const updateReady = usePwaStore((state) => state.updateReady)
  const updateDismissed = usePwaStore((state) => state.updateDismissed)
  const applyUpdate = usePwaStore((state) => state.applyUpdate)
  const dismissUpdate = usePwaStore((state) => state.dismissUpdate)
  if (!shouldShowUpdateNotice(screen, { updateReady, updateDismissed })) return null

  return (
    <div className="update-notice" role="status" aria-live="polite">
      <RefreshCw size={18} aria-hidden="true" />
      <span className="update-notice__text">{t('pwa.update.ready')}</span>
      <button type="button" className="btn" onClick={dismissUpdate}>
        {t('pwa.update.later')}
      </button>
      <button type="button" className="btn btn-primary" onClick={() => void applyUpdate?.()}>
        {t('pwa.update.apply')}
      </button>
    </div>
  )
}
