import { tn } from '../i18n/content'
import { useBackHandler } from '../navigation/backStack'
import { ArrowLeft, Check, Flag, Gem, Lock, PartyPopper, Skull, Zap } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { EVENT_BANNERS, isEventActive, resolveLevel } from '../data/events'
import { LEVELS } from '../data/levels'
import { getLevelState } from '../data/levelState'
import { findArcByLevelId } from '../data/sagaArcs'
import { TREASURE_FESTIVALS, getActiveTreasureFestival, getFestivalTimeRemainingMs } from '../data/treasureFestival'
import { TREASURE_SETS } from '../data/treasureSets'
import { prefersReducedMotion } from '../game/motionPreference'
import { useTranslation } from '../i18n/useTranslation'
import { enterStage } from '../state/stageEntry'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import type { Screen } from '../types/screen'
import { regionLabel } from './lobby/sagas'
import { getMapCanvasSize, regionBackdrop, toPath } from './map/mapModel'
import { StageDetail } from './map/StageDetail'
import { formatDuration } from './shared/formatDuration'
import { PanelOverlay } from './shared/PanelOverlay'
import { ThemedBackdrop } from './shared/ThemedBackdrop'
import { useNow } from './shared/useNow'
import { TreasureMenuScreen } from './TreasureMenuScreen'
import './lobby/lobby.css'
import './heroes/heroes.css'
import './shared/overlays.css'
import './map/map.css'

interface LevelSelectScreenProps {
  onNavigate: (screen: Screen) => void
}

/** specs/032 (US1). Cuenta atrás local, sin escribir en ningún store. */
function TreasureFestivalBanner() {
  const { brand, text } = useBrand()
  const now = useNow()
  const festival = getActiveTreasureFestival(TREASURE_FESTIVALS, now)
  if (!festival) return null
  return (
    <span className="hud-chip map-festival" data-testid="treasure-festival-banner">
      <PartyPopper size={16} aria-hidden="true" />
      <strong>{tn(festival.name)}</strong>
      <span>
        x{festival.currencyMultiplier} {text(brand.currencies.coin)}
      </span>
      <span>{formatDuration(getFestivalTimeRemainingMs(festival, now) / 1000)}</span>
    </span>
  )
}

const REGIONS = () => [...new Set(LEVELS.map((level) => level.region))]
const PARALLAX_PX = 26

export function LevelSelectScreen({ onNavigate }: LevelSelectScreenProps) {
  const { t } = useTranslation()
  const highest = useMetaStore((state) => state.highestUnlockedLevelIndex)
  const completedLevelIds = useMetaStore((state) => state.completedLevelIds)
  const missionEnergy = useMetaStore((state) => state.missionEnergy)
  const obtainedTreasureIds = useMetaStore((state) => state.obtainedTreasureIds)
  const now = useNow(15000)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  // specs/047 (US4): arranca en la saga elegida en el lobby, si sigue existiendo.
  const [region, setRegion] = useState<string>(() => {
    const chosen = useMetaStore.getState().settings.lobby?.regionId
    return (LEVELS.find((level) => level.region === chosen) ?? LEVELS[0])?.region ?? ''
  })
  const [showTreasures, setShowTreasures] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const enteringRef = useRef(false)

  const treasureIds = TREASURE_SETS.flatMap((set) => set.treasureIds)
  const treasurePct = treasureIds.length > 0 ? Math.round((treasureIds.filter((id) => obtainedTreasureIds.includes(id)).length / treasureIds.length) * 100) : 0
  const events = EVENT_BANNERS.filter((banner) => isEventActive(banner, now))
  const regions = REGIONS()

  // El índice de desbloqueo es el del arreglo completo, nunca el de la región (specs/028 FR-008).
  const nodes = LEVELS.map((level, index) => ({ level, index, state: getLevelState(index, highest, completedLevelIds.includes(level.id)) })).filter(({ level }) => level.region === region)
  const currentId = nodes.find(({ state }) => state === 'unlocked')?.level.id
  const points = nodes.map(({ level }) => level.mapPosition)
  const doneCount = nodes.findIndex(({ state }) => state === 'locked')
  const openPoints = doneCount < 0 ? points : points.slice(0, doneCount)
  const size = getMapCanvasSize(points)
  const selected = selectedId ? resolveLevel(selectedId) : undefined

  // FR-011: al abrir una saga el mapa queda en su etapa actual; al abrir una etapa, el panel no la deja fuera de vista.
  useEffect(() => {
    const frame = frameRef.current
    const target = frame?.querySelector<HTMLElement>('[aria-pressed="true"]') ?? frame?.querySelector<HTMLElement>('[data-current]') ?? frame?.querySelector<HTMLElement>('.stage-node--completed:last-of-type')
    if (!frame || !target) return
    frame.scrollLeft = target.offsetLeft - frame.clientWidth / 2
    frame.scrollTop = target.offsetTop - frame.clientHeight / 2
  }, [region, selectedId])

  // Profundidad por refs: ni el puntero ni el desplazamiento provocan renders (Constitución § VI).
  const shift = (x: number, y: number) => {
    if (prefersReducedMotion()) return
    backdropRef.current?.querySelectorAll<SVGElement>('svg').forEach((layer) => {
      const depth = Number(layer.dataset.depth)
      layer.style.transform = `translate(${-x * depth * PARALLAX_PX}px, ${-y * depth * PARALLAX_PX * 0.4}px)`
    })
  }
  const onScroll = () => {
    const frame = frameRef.current
    if (!frame) return
    const ratio = (pos: number, total: number) => (total > 0 ? pos / total - 0.5 : 0)
    shift(ratio(frame.scrollLeft, frame.scrollWidth - frame.clientWidth), ratio(frame.scrollTop, frame.scrollHeight - frame.clientHeight))
  }

  const select = (id: string, trigger: HTMLElement) => {
    triggerRef.current = trigger
    setSelectedId(id)
  }
  const closeDetail = () => {
    setSelectedId(null)
    triggerRef.current?.focus()
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && selectedId) closeDetail()
  }
  useBackHandler(() => onNavigate('MainMenu'))
  useBackHandler(closeDetail, selectedId !== null)
  const attack = (levelId: string) => {
    if (enteringRef.current || !enterStage(levelId)) return
    enteringRef.current = true
    onNavigate('Battle')
  }

  return (
    <main className="screen map-screen">
      <header className="map-head">
        <button className="btn btn-ghost btn-icon" onClick={() => onNavigate('MainMenu')} aria-label={t('ui.back')}>
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <h1>{t('map.title')}</h1>
        <span className="hud-chip" title={t('map.energy')}>
          <Zap size={16} aria-hidden="true" color="var(--ui-accent-info)" />
          <span className="sr-only">{t('map.energy')}: </span>
          {Math.floor(missionEnergy.current)}/{missionEnergy.max}
        </span>
        <button className="btn" onClick={() => setShowTreasures(true)}>
          <Gem size={16} aria-hidden="true" color="var(--ui-accent-gold)" />
          {t('lobby.treasures')} {treasurePct}%
        </button>
        <TreasureFestivalBanner />
      </header>
      {(regions.length > 1 || events.length > 0) && (
        <div className="region-tabs" role="group" aria-label={t('map.sagas')}>
          {regions.length > 1 &&
            regions.map((id) => (
              <button
                key={id}
                type="button"
                className={`region-tab${id === region ? ' region-tab--active' : ''}`}
                aria-pressed={id === region}
                onClick={() => {
                  setRegion(id)
                  setSelectedId(null)
                }}
              >
                {regionLabel(id)}
              </button>
            ))}
          {events.map(({ specialStage }) => (
            <button key={specialStage.id} type="button" className="region-tab stage-node--event" aria-label={tn(specialStage.name)} aria-description={t('map.state.event')} onClick={(event) => select(specialStage.id, event.currentTarget)}>
              <PartyPopper size={18} aria-hidden="true" />
              {tn(specialStage.name)}
            </button>
          ))}
        </div>
      )}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape cierra el panel desde cualquier nodo */}
      <div className="map-body" onKeyDown={onKeyDown}>
        <div className="stage-map" onPointerMove={(event) => event.pointerType === 'mouse' && shift(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5)}>
          <ThemedBackdrop id={regionBackdrop(region)} rootRef={backdropRef} />
          <div className="stage-map__frame" ref={frameRef} onScroll={onScroll}>
            <div className="stage-map__canvas" style={{ minWidth: `${size.width}px`, minHeight: `${size.height}px` }}>
              <svg className="stage-map__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path className="stage-map__link stage-map__link--edge" d={toPath(points)} />
                <path className="stage-map__link" d={toPath(points)} />
                <path className="stage-map__link stage-map__link--open" d={toPath(openPoints)} />
              </svg>
              {nodes.map(({ level, state }, order) => {
                const boss = findArcByLevelId(level.id)?.bossLevelId === level.id
                const current = level.id === currentId
                const Icon = boss ? Skull : state === 'locked' ? Lock : null
                return (
                  <button
                    key={level.id}
                    type="button"
                    className={`stage-node stage-node--${state}${boss ? ' stage-node--boss' : ''}${current ? ' stage-node--current' : ''}`}
                    style={{ left: `${level.mapPosition.x}%`, top: `${level.mapPosition.y}%` }}
                    data-current={current || undefined}
                    aria-label={tn(level.name)}
                    aria-description={[t(current ? 'map.state.current' : `map.state.${state}`), boss ? t('map.boss') : ''].filter(Boolean).join(', ')}
                    aria-pressed={level.id === selectedId}
                    onClick={(event) => select(level.id, event.currentTarget)}
                  >
                    {Icon ? <Icon size={20} aria-hidden="true" /> : order + 1}
                    {state === 'completed' && <Check className="stage-node__badge" size={16} aria-hidden="true" />}
                    {current && <Flag className="stage-node__flag" size={22} aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
        {selected && <StageDetail level={selected} onAttack={() => attack(selected.id)} onClose={closeDetail} />}
      </div>

      {showTreasures && (
        <PanelOverlay labelledBy={t('panel.treasureMenu')} onClose={() => setShowTreasures(false)} wide>
          <TreasureMenuScreen />
        </PanelOverlay>
      )}
    </main>
  )
}
