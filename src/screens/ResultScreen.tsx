import { ArrowRight, Coins, Crown, Gem, Map as MapIcon, Package, RotateCcw, Skull, Trophy, Users, Zap } from 'lucide-react'
import { useRef, useState } from 'react'
import { BATTLE_ITEMS } from '../data/battleItems'
import { CATS } from '../data/cats'
import { resolveLevel } from '../data/events'
import { LEVELS } from '../data/levels'
import { getMissionEnergyCost } from '../data/missionEnergyCost'
import { SAGA_ARCS } from '../data/sagaArcs'
import { TREASURE_SETS } from '../data/treasureSets'
import { useTranslation } from '../i18n/useTranslation'
import { enterStage, getNextLevelId } from '../state/stageEntry'
import { useGameStore } from '../state/useGameStore'
import { useBrand } from '../theme/useBrand'
import type { Screen } from '../types/screen'
import { regionBackdrop } from './map/mapModel'
import { EntryNote } from './shared/EntryNote'
import { PanelOverlay } from './shared/PanelOverlay'
import { ThemedBackdrop } from './shared/ThemedBackdrop'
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

interface ResultScreenProps {
  onNavigate: (screen: Screen) => void
}

/** Solo lo que se otorgó en esta partida (FR-024). */
function Loot() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const summary = useGameStore((state) => state.battleSummary)
  if (!summary) return null
  const treasureName = (id: string) => LEVELS.find((level) => level.treasureId === id)?.name
  return (
    <ul className="result-loot" aria-label={t('result.reward')}>
      {summary.coins > 0 && (
        <li>
          <Coins size={20} aria-hidden="true" /> +{summary.coins} {text(brand.currencies.coin)}
        </li>
      )}
      {summary.catIds.map((id) => (
        <li key={id}>
          <span className="result-loot__cat">
            <UnitPortrait catId={id} role="ally" />
          </span>
          {t('result.newCat')}: {CATS.find((cat) => cat.id === id)?.name ?? id}
        </li>
      ))}
      {summary.treasureIds.map((id) => (
        <li key={id}>
          <Gem size={20} aria-hidden="true" /> {[t('map.treasure'), treasureName(id)].filter(Boolean).join(': ')}
        </li>
      ))}
      {summary.items.map(({ itemId, count }) => (
        <li key={itemId}>
          <Package size={20} aria-hidden="true" /> {BATTLE_ITEMS.find((item) => item.id === itemId)?.name ?? itemId} ×{count}
        </li>
      ))}
      {summary.arcIds.map((id) => (
        <li key={id}>
          <Crown size={20} aria-hidden="true" /> {t('result.arc')}: {SAGA_ARCS.find((arc) => arc.id === id)?.name ?? id}
        </li>
      ))}
      {summary.treasureSetIds.map((id) => (
        <li key={id}>
          <Gem size={20} aria-hidden="true" /> {t('result.set')}: {TREASURE_SETS.find((set) => set.id === id)?.name ?? id}
        </li>
      ))}
    </ul>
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
  const nextId = isVictory ? getNextLevelId(levelId) : null
  const replayBlock = useEntryBlock(levelId)
  const nextBlock = useEntryBlock(nextId)

  const go = (id: string | null) => {
    if (!id || leavingRef.current || !enterStage(id)) return
    leavingRef.current = true
    onNavigate('Battle')
  }
  const toMap = () => {
    if (leavingRef.current) return
    leavingRef.current = true
    useGameStore.getState().reset()
    onNavigate('LevelSelect')
  }
  const cost = (id: string) => (
    <small>
      <Zap size={14} aria-hidden="true" />
      <span className="sr-only">{t('map.energy')}: </span>
      {getMissionEnergyCost(id)}
    </small>
  )
  const note = nextId ? (nextBlock ?? replayBlock) : replayBlock

  return (
    <main className="screen result-screen">
      <ThemedBackdrop id={regionBackdrop(level?.region)} />
      <section className="result-card" aria-live="polite">
        {isVictory ? <Trophy size={48} aria-hidden="true" color="var(--ui-accent-gold)" /> : <Skull size={48} aria-hidden="true" color="var(--ui-accent-danger)" />}
        <h1>{t(isVictory ? 'result.victory' : 'result.defeat')}</h1>
        {level && <p>{level.name}</p>}
        {isVictory ? <Loot /> : <p>{t('result.defeatHint')}</p>}
        <EntryNote block={note} />
        <div className="result-actions">
          {nextId && (
            <button className="btn btn-primary" disabled={nextBlock !== null} onClick={() => go(nextId)}>
              <ArrowRight size={18} aria-hidden="true" /> {t('result.next')} {cost(nextId)}
            </button>
          )}
          {levelId && level && (
            <button className={`btn${isVictory ? '' : ' btn-primary'}`} disabled={replayBlock !== null} onClick={() => go(levelId)}>
              <RotateCcw size={18} aria-hidden="true" /> {t(isVictory ? 'result.repeat' : 'ui.retry')} {cost(levelId)}
            </button>
          )}
          {!isVictory && (
            <button className="btn" onClick={() => setPanel('Upgrade')}>
              <Users size={18} aria-hidden="true" /> {t('result.upgrade')}
            </button>
          )}
          <button className="btn" onClick={toMap}>
            <MapIcon size={18} aria-hidden="true" /> {t('result.map')}
          </button>
        </div>
      </section>
      {panel && (
        <PanelOverlay labelledBy={t('result.upgrade')} onClose={() => setPanel(panel === 'Upgrade' ? null : 'Upgrade')} full>
          {panel === 'Upgrade' && <UpgradeScreen onNavigate={(to) => setPanel(to === 'MainMenu' ? null : to)} />}
          {panel === 'Team' && <TeamScreen onNavigate={() => setPanel('Upgrade')} />}
          {panel === 'TreasureMenu' && <TreasureMenuScreen onNavigate={() => setPanel('Upgrade')} />}
          {(panel === 'CatGuide' || panel === 'EnemyGuide') && <LibraryPanel initialSide={panel === 'EnemyGuide' ? 'enemy' : 'ally'} />}
        </PanelOverlay>
      )}
    </main>
  )
}
