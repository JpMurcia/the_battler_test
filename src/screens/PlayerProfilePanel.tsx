import { Settings } from 'lucide-react'
import { CATS } from '../data/cats'
import { getAllTreasureIds } from '../data/events'
import { LEVELS } from '../data/levels'
import { useTranslation } from '../i18n/useTranslation'
import { characterLevelOf, useMetaStore } from '../state/useMetaStore'
import { getRankProgress } from './lobby/rankProgress'
import { PlayerNameEditor } from './players/PlayerNameEditor'
import { RedeemCodeSection } from './players/RedeemCodeSection'
import { UiIcon, type UiIconName } from './lobby/UiIcon'
import { useLobby } from './lobby/useLobby'
import { RankPath } from './shared/RankPath'
import { UnitPortrait } from './shared/UnitPortrait'
import { UnitSlots } from './shared/UnitSlots'
import './shared/sheets.css'
import './shared/panels.css'

interface PlayerProfilePanelProps {
  /** No hardcodea el destino — quien monta este panel decide si "Ajustes" se apila encima (HubScreen). */
  onOpenSettings: () => void
  onCustomize?: () => void
}

/** specs/026-navegacion-hub-mockup (FR-007), rehecha en specs/053: retrato, rango, cifras y equipo. */
export function PlayerProfilePanel({ onOpenSettings, onCustomize }: PlayerProfilePanelProps) {
  const { t } = useTranslation()
  const { lobby } = useLobby()
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const teamIds = useMetaStore((state) => state.activeTeamCatIds)
  const completed = useMetaStore((state) => state.completedLevelIds)
  const treasures = useMetaStore((state) => state.obtainedTreasureIds)
  const seenScenes = useMetaStore((state) => state.settings.seenScenes)
  const rank = characterLevelOf(ownedCats)
  const progress = getRankProgress(rank)
  const owned = Object.values(ownedCats)
  const stats: [UiIconName, string, string][] = [
    ['heroes', t('profile.cats'), `${owned.length}/${CATS.length}`],
    ['flag', t('profile.stages'), `${LEVELS.filter(({ id }) => completed.includes(id)).length}/${LEVELS.length}`],
    ['treasures', t('profile.treasures'), `${treasures.length}/${getAllTreasureIds().length}`],
    ['evo', t('profile.evolved'), `${owned.filter(({ evolutionStage }) => evolutionStage !== 'Base').length}`],
    ['photo', t('profile.scenes'), `${seenScenes?.length ?? 0}`],
  ]

  return (
    <div className="sheet">
      <h1>{t('panel.profile')}</h1>
      <div className="sheet__body">
        <section className="profile">
          <span className="profile__portrait">{lobby.heroCatId && <UnitPortrait catId={lobby.heroCatId} role="ally" />}</span>
          <div className="profile__info">
            <PlayerNameEditor />
            <p className="profile__rank">
              <UiIcon name="medal" size={40} />
              <b>{t('rank.label')} {rank}</b>
            </p>
            <span className="lobby-bar" aria-hidden="true">
              <i style={{ width: `${progress.fraction * 100}%` }} />
            </span>
            <p>{progress.next === null ? t('lobby.rankComplete') : `${t('profile.nextRank')}: ${progress.next - rank}`}</p>
            <div className="profile__acts">
              {onCustomize && (
                <button className="btn" onClick={onCustomize}>
                  {t('profile.portrait')}
                </button>
              )}
              <button className="btn" onClick={onOpenSettings}>
                <Settings size={16} aria-hidden="true" /> {t('ui.settings')}
              </button>
            </div>
          </div>
        </section>
        <dl className="figures">
          {stats.map(([icon, label, value]) => (
            <div key={label}>
              <UiIcon name={icon} size={40} />
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <RankPath />
        <RedeemCodeSection />
        {teamIds.length > 0 && (
          <section className="box">
            <header>
              <UiIcon name="prep" size={30} />
              <h2>{t('profile.team')}</h2>
            </header>
            <UnitSlots catIds={teamIds} />
          </section>
        )}
      </div>
    </div>
  )
}
