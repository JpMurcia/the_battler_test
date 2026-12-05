import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { useBackHandler } from '../../navigation/backStack'
import type { Screen } from '../../types/screen'
import { Purse } from '../shared/Purse'
import { challengeTabs, type ChallengeTabId } from './challengeTabs'
import './challenges.css'
import '../shared/sheets.css'

/** Último apartado abierto: al volver de una batalla se sigue donde se estaba. */
let lastTab: ChallengeTabId = 'rewards'

/** specs/066 (US3). «Retos»: modos de juego fuera de la campaña. */
export function ChallengesScreen({ onNavigate }: { onNavigate: (screen: Screen) => void }) {
  const { t } = useTranslation()
  const [tab, setTab] = useState<ChallengeTabId>(lastTab)
  useBackHandler(() => onNavigate('MainMenu'))
  const enter = () => onNavigate('Battle')
  const choose = (id: ChallengeTabId) => {
    lastTab = id
    setTab(id)
  }
  const tabs = challengeTabs(enter)
  const current = tabs.find(({ id }) => id === tab) ?? tabs[0]

  return (
    <main className="screen challenges">
      <header className="page__head">
        <button className="btn btn-icon" onClick={() => onNavigate('MainMenu')} aria-label={t('ui.back')}>
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <h1>{t('mode.title')}</h1>
        <Purse items={['coin', 'np', 'credits']} />
      </header>
      <div className="challenges__tabs" role="tablist" aria-label={t('mode.title')}>
        {tabs.map(({ id, label }) => (
          <button key={id} role="tab" id={`challenge-tab-${id}`} aria-selected={current.id === id} aria-controls="challenge-panel" className={`region-tab${current.id === id ? ' region-tab--active' : ''}`} onClick={() => choose(id)}>
            {t(label)}
          </button>
        ))}
      </div>
      <div className="challenges__body" role="tabpanel" id="challenge-panel" aria-labelledby={`challenge-tab-${current.id}`}>
        {current.render()}
      </div>
    </main>
  )
}
