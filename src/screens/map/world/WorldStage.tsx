import { ArrowLeft, Gem, Play } from 'lucide-react'
import { useRef } from 'react'
import { tn } from '../../../i18n/content'
import { useTranslation } from '../../../i18n/useTranslation'
import { PlaceView } from './PlaceView'
import { useOrientation } from './useOrientation'
import { WorldMap, type WorldIsland } from './WorldMap'
import { currentPlaceIndex, nextStageOf, type Season, type WorldPlace } from './worldModel'
import './world.css'

interface WorldStageProps {
  places: WorldPlace[]
  season: Season
  placeOrder: number | null
  islands: WorldIsland[]
  selectedId: string | null
  bossLevelId: string | undefined
  onPlace: (order: number | null) => void
  onSelect: (levelId: string, trigger: Element) => void
  onIsland: (id: string, trigger: Element) => void
}

const SEASON_KEY = { spring: 'map.season.spring', autumn: 'map.season.autumn', winter: 'map.season.winter', summer: 'map.season.summer' } as const

/** specs/064. Mundo y lugar de un capítulo dentro del marco del mapa; el panel de etapa sigue siendo el de siempre. */
export function WorldStage({ places, season, placeOrder, islands, selectedId, bossLevelId, onPlace, onSelect, onIsland }: WorldStageProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  const { orient, ratio } = useOrientation(ref)
  const place = placeOrder === null ? undefined : places[placeOrder]
  const currentIndex = currentPlaceIndex(places)
  const current = currentIndex >= 0 ? places[currentIndex] : undefined
  const total = places.reduce((sum, p) => sum + p.stages.length, 0)
  const done = places.reduce((sum, p) => sum + p.completed, 0)
  const allDone = total > 0 && done === total

  const continueTo = (trigger: Element) => {
    if (!current) return
    onPlace(current.order)
    const next = nextStageOf(current)
    if (next) onSelect(next.level.id, trigger)
  }

  return (
    <div className="world" ref={ref} data-season={season}>
      {place ? (
        <>
          <PlaceView place={place} season={season} orient={orient} ratio={ratio} selectedId={selectedId} bossLevelId={bossLevelId} onSelect={onSelect} />
          <div className="world-bar world-bar--top">
            <button type="button" className="btn btn-ghost btn-icon" onClick={() => onPlace(null)} aria-label={t('map.world.back')}>
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <div className="world-here">
              <b>{tn(place.name)}</b>
              <span>
                {t(SEASON_KEY[season])} · {t('map.world.place')} {place.order + 1}/{places.length}
              </span>
            </div>
            {place.treasures.total > 0 && (
              <span className="hud-chip" title={t('map.treasure')}>
                <Gem size={14} aria-hidden="true" color="var(--ui-accent-info)" />
                <span className="world-gems" aria-label={`${t('map.treasure')}: ${place.treasures.obtained}/${place.treasures.total}`}>
                  {Array.from({ length: place.treasures.total }, (_, i) => (
                    <i key={i} className={i < place.treasures.obtained ? 'on' : undefined} />
                  ))}
                </span>
              </span>
            )}
          </div>
        </>
      ) : (
        <>
          <WorldMap places={places} season={season} orient={orient} islands={islands} onOpenPlace={(order) => onPlace(order)} onOpenIsland={onIsland} />
          {!current && <p className="world-banner">{t('map.world.locked')}</p>}
          <div className="world-bar world-bar--bottom">
            <div className="world-here">
              <b>{allDone ? t('map.world.complete') : current ? tn(current.name) : t('map.state.locked')}</b>
              <span>
                {t(SEASON_KEY[season])} · {done}/{total}
              </span>
              <span className="world-progress" aria-hidden="true">
                <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
              </span>
            </div>
            <span className="world-bar__spacer" />
            {current && (
              <button type="button" className="btn btn-primary" onClick={(event) => continueTo(event.currentTarget)}>
                <Play size={16} aria-hidden="true" />
                {allDone ? t('map.world.replay') : t('map.world.continue')}
              </button>
            )}
          </div>
        </>
      )}
      <div className={`world-fx world-fx--${season}`} aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%` }} />
        ))}
      </div>
    </div>
  )
}
