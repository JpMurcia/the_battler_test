import { useTranslation } from '../i18n/useTranslation'
import type { TranslationKey } from '../i18n/translations'
import { UiIcon, type UiIconName } from '../screens/lobby/UiIcon'
import { PanelOverlay } from '../screens/shared/PanelOverlay'
import '../screens/shared/sheets.css'
import './tutorial.css'

const TIPS: [UiIconName, TranslationKey][] = [
  ['prep', 'tips.deploy'],
  ['hour', 'tips.energy'],
  ['cannon', 'tips.cannon'],
  ['flag', 'tips.goal'],
]

/** specs/058 (US3). Consejos de la primera batalla; quien lo monta pausa la batalla mientras está abierto. */
export function BattleTips({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <PanelOverlay labelledBy={t('tips.heading')} onClose={onClose} wide>
      <div className="sheet battle-tips">
        <h2 className="sheet__title">{t('tips.heading')}</h2>
        <ol>
          {TIPS.map(([icon, key]) => (
            <li key={key}>
              <UiIcon name={icon} size={44} />
              <span>{t(key)}</span>
            </li>
          ))}
        </ol>
        <button className="btn btn-primary" autoFocus onClick={onClose}>
          {t('tips.start')}
        </button>
      </div>
    </PanelOverlay>
  )
}
