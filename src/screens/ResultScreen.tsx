import { tn } from '../i18n/content'
import { useBackHandler } from '../navigation/backStack'
import { ArrowRight, Map as MapIcon, RotateCcw, Users, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { requestPersistenceOnce } from '../pwa/persistStorage'
import { BATTLE_ITEMS } from '../data/battleItems'
import { CATS } from '../data/cats'
import { resolveLevel } from '../data/events'
import { LEVELS } from '../data/levels'
import { getMissionEnergyCost } from '../data/missionEnergyCost'
import { isModeStageId } from '../data/modes/modeIds'
import { SAGA_ARCS } from '../data/sagaArcs'
import { TREASURE_SETS } from '../data/treasureSets'
import { useTranslation } from '../i18n/useTranslation'
import { enterStage, getNextLevelId } from '../state/stageEntry'
import { useGameStore } from '../state/useGameStore'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import type { Screen } from '../types/screen'
import { RARITY_RANK } from './capsule/capsuleModel'
import { UiIcon } from './lobby/UiIcon'
import { regionBackdrop } from './map/mapModel'
import { EntryNote } from './shared/EntryNote'
import { PanelOverlay } from './shared/PanelOverlay'
import { ThemedBackdrop } from './shared/ThemedBackdrop'
import { ITEM_LOOK } from './shared/itemLook'
import { UnitPortrait } from './shared/UnitPortrait'
import { useEntryBlock } from './shared/useEntryBlock'
import { LibraryPanel } from './panels/LibraryPanel'
import { TeamScreen } from './TeamScreen'
import { TreasureMenuScreen } from './TreasureMenuScreen'
import { UpgradeScreen } from './UpgradeScreen'
import './lobby/lobby.css'
import './heroes/heroes.css'
import './shared/overlays.css'
import './map/map.css'
import './battle/battle.css'
import './challenges/challenges.css'

interface ResultScreenProps {
  onNavigate: (screen: Screen) => void
}

/** Solo lo que se otorgó en esta partida (FR-024). */
function Loot() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const summary = useGameStore((state) => state.battleSummary)
  if (!summary) return null
  const treasureName = (id: string) => tn(LEVELS.find((level) => level.treasureId === id)?.name)
  return (
    <ul className="result-loot" aria-label={t('result.reward')}>
      {summary.coins > 0 && (
        <li>
          <UiIcon name="coin" size={44} />
          <b>+{summary.coins}</b>
          <span>{text(brand.currencies.coin)}</span>
        </li>
      )}
      {summary.credits > 0 && (
        <li>
          <UiIcon name="capsule" size={44} />
          <b>+{summary.credits}</b>
          <span>{t('gacha.credits')}</span>
        </li>
      )}
      {summary.np > 0 && (
        <li>
          <UiIcon name="star" size={44} />
          <b>+{summary.np}</b>
          <span>{text(brand.currencies.np)}</span>
        </li>
      )}
      {summary.catIds.map((id) => (
        <li key={id}>
          <span className="result-loot__cat">
            <UnitPortrait catId={id} role="ally" />
          </span>
          <b>{tn(CATS.find((cat) => cat.id === id)?.name) ?? id}</b>
          <span>{t('result.newCat')}</span>
        </li>
      ))}
      {summary.treasureIds.map((id) => (
        <li key={id}>
          <UiIcon name="cup" size={44} />
          <b>{treasureName(id) ?? t('map.treasure')}</b>
          <span>{t('map.treasure')}</span>
        </li>
      ))}
      {summary.items.map(({ itemId, count }) => (
        <li key={itemId}>
          <UiIcon name={ITEM_LOOK[itemId]?.icon ?? 'star'} size={44} />
          <b>×{count}</b>
          <span>{tn(BATTLE_ITEMS.find((item) => item.id === itemId)?.name) ?? itemId}</span>
        </li>
      ))}
      {summary.arcIds.map((id) => (
        <li key={id}>
          <UiIcon name="crown" size={44} />
          <b>{tn(SAGA_ARCS.find((arc) => arc.id === id)?.name) ?? id}</b>
          <span>{t('result.arc')}</span>
        </li>
      ))}
      {summary.treasureSetIds.map((id) => (
        <li key={id}>
          <UiIcon name="treasures" size={44} />
          <b>{tn(TREASURE_SETS.find((set) => set.id === id)?.name) ?? id}</b>
          <span>{t('result.set')}</span>
        </li>
      ))}
    </ul>
  )
}

/** specs/066: lo que dice el modo de juego (récord, piso, premio ya cobrado…). */
function ModeNotes() {
  const { t } = useTranslation()
  const notes = useGameStore((state) => state.battleSummary?.notes)
  if (!notes?.length) return null
  return (
    <ul className="result-notes">
      {notes.map(({ key, value }) => (
        <li key={key}>
          {t(key)}
          {value !== undefined && <> {value}</>}
        </li>
      ))}
    </ul>
  )
}

/** Los tres del equipo con más rareza; el mejor, en el centro. */
function Crew() {
  const teamIds = useMetaStore((state) => state.activeTeamCatIds)
  const rank = (id: string) => RARITY_RANK[CATS.find((cat) => cat.id === id)?.rarity ?? 'Normal']
  const [main, left, right] = [...teamIds].sort((a, b) => rank(b) - rank(a))
  return (
    <div className="result-crew" aria-hidden="true">
      {[left, main, right].map(
        (id) =>
          id && (
            <span key={id} className={id === main ? 'result-crew__main' : undefined}>
              <UnitPortrait catId={id} role="ally" />
            </span>
          ),
      )}
    </div>
  )
}

export function ResultScreen({ onNavigate }: ResultScreenProps) {
  const { t } = useTranslation()
  // Reintentar cambia el estado antes de salir: la pantalla conserva el resultado con el que se abrió.
  const [isVictory] = useState(() => useGameStore.getState().status === 'Victory')
  const [levelId] = useState(() => useGameStore.getState().levelId)
  const [panel, setPanel] = useState<Screen | null>(null)
  const leavingRef = useRef(false)
  const level = levelId ? resolveLevel(levelId) : undefined
  const fromMode = levelId !== null && isModeStageId(levelId) && !levelId.startsWith('modo:estrella:')
  const nextId = isVictory ? getNextLevelId(levelId) : null
  const replayBlock = useEntryBlock(levelId)
  const nextBlock = useEntryBlock(nextId)
  // specs/057 (FR-009): tras la primera etapa terminada, pide una vez que el navegador no borre la partida.
  useEffect(() => {
    void requestPersistenceOnce()
  }, [])

  const go = (id: string | null) => {
    if (!id || leavingRef.current || !enterStage(id)) return
    leavingRef.current = true
    onNavigate('Battle')
  }
  const toMap = () => {
    if (leavingRef.current) return
    leavingRef.current = true
    useGameStore.getState().reset()
    onNavigate(fromMode ? 'Challenges' : 'LevelSelect')
  }
  useBackHandler(toMap)
  const cost = (id: string) => (
    <small>
      <Zap size={14} aria-hidden="true" />
      <span className="sr-only">{t('map.energy')}: </span>
      {getMissionEnergyCost(id)}
    </small>
  )
  const note = nextId ? (nextBlock ?? replayBlock) : replayBlock

  return (
    <main className={`screen result-screen result-screen--${isVictory ? 'win' : 'lose'}`}>
      <ThemedBackdrop id={regionBackdrop(level?.region)} />
      <span className="result-rays" aria-hidden="true" />
      <section className="result-card" aria-live="polite">
        <Crew />
        <h1 className="result-ribbon">{t(isVictory ? 'result.victory' : 'result.defeat')}</h1>
        {level && <p>{tn(level.name)}</p>}
        {isVictory ? <Loot /> : <p>{t('result.defeatHint')}</p>}
        <ModeNotes />
        <EntryNote block={note} />
        <div className="result-actions">
          {nextId && (
            <button className="btn btn-primary" disabled={nextBlock !== null && nextBlock.kind !== 'energy'} aria-disabled={nextBlock !== null} onClick={() => go(nextId)}>
              <ArrowRight size={18} aria-hidden="true" /> {t('result.next')} {cost(nextId)}
            </button>
          )}
          {levelId && level && (
            <button className={`btn${isVictory ? '' : ' btn-primary'}`} disabled={replayBlock !== null && replayBlock.kind !== 'energy'} aria-disabled={replayBlock !== null} onClick={() => go(levelId)}>
              <RotateCcw size={18} aria-hidden="true" /> {t(isVictory ? 'result.repeat' : 'ui.retry')} {cost(levelId)}
            </button>
          )}
          {!isVictory && (
            <button className="btn" onClick={() => setPanel('Upgrade')}>
              <Users size={18} aria-hidden="true" /> {t('result.upgrade')}
            </button>
          )}
          <button className="btn" onClick={toMap}>
            <MapIcon size={18} aria-hidden="true" /> {t(fromMode ? 'mode.backToChallenges' : 'result.map')}
          </button>
        </div>
      </section>
      {panel && (
        <PanelOverlay key={panel} labelledBy={t('result.upgrade')} onClose={() => setPanel(panel === 'Upgrade' ? null : 'Upgrade')} page={panel !== 'TreasureMenu'} wide={panel === 'TreasureMenu'}>
          {panel === 'Upgrade' && <UpgradeScreen onNavigate={setPanel} />}
          {panel === 'Team' && <TeamScreen />}
          {panel === 'TreasureMenu' && <TreasureMenuScreen />}
          {(panel === 'CatGuide' || panel === 'EnemyGuide') && <LibraryPanel initialSide={panel === 'EnemyGuide' ? 'enemy' : 'ally'} />}
        </PanelOverlay>
      )}
    </main>
  )
}
