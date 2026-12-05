import { tn } from '../../../i18n/content'
import { useTranslation } from '../../../i18n/useTranslation'
import { ArtDefs, CatToken, Landmark } from './WorldArt'
import { blobPath, rng, smoothPath, WORLD_LAYOUT, placePoint, type Orientation, type Pt } from './worldGeometry'
import { activate, currentPlaceIndex, type Season, type WorldPlace } from './worldModel'
import { ART, INKED, SEASON_PALETTES } from './worldPalette'

export interface WorldIsland {
  id: string
  name: string
  open: boolean
  /** «¡Abierta!» o «Abre en …». */
  label: string
  art: 'swords' | 'moon' | 'tower'
}

interface WorldMapProps {
  places: WorldPlace[]
  season: Season
  orient: Orientation
  islands: WorldIsland[]
  onOpenPlace: (order: number) => void
  onOpenIsland: (id: string, trigger: Element) => void
}


/** specs/064 (US1). El capítulo como un mundo: lugares, ruta, el gato del jugador e islas de evento. */
export function WorldMap({ places, season, orient, islands, onOpenPlace, onOpenIsland }: WorldMapProps) {
  const { t } = useTranslation()
  const L = WORLD_LAYOUT[orient]
  const pal = SEASON_PALETTES[season]
  const defs = `world-${orient}`
  const centers = places.map(({ order }) => placePoint(orient, order))
  const current = currentPlaceIndex(places)
  const route: Pt[] = centers.map(([x, y]) => [x, y + 26])
  const doneRoute = current > 0 ? route.slice(0, current + 1) : []
  const blobs = (grow: number, fill: (i: number) => string, opacity = 1) =>
    centers.map(([x, y], i) => <path key={i} d={blobPath(x, y, L.r + grow, 7 + i * 13)} fill={fill(i)} opacity={opacity} />)

  const rand = rng(season.length * 99 + (orient === 'land' ? 1 : 2))
  const deco = centers.flatMap(([x, y], i) =>
    Array.from({ length: 7 }, (_, k) => {
      const a = rand() * Math.PI * 2
      const d = L.r * (0.45 + rand() * 0.4)
      const dx = x + Math.cos(a) * d
      const dy = y + Math.sin(a) * d * 0.8 + 10
      if (Math.abs(dx - x) < 60 && dy < y + 30 && dy > y - 60) return null
      const art = places[i].art
      if (art === 'dunas' || art === 'mascara')
        return <path key={`${i}-${k}`} d={`M${dx - 7} ${dy} q7 -9 14 0z`} fill={art === 'mascara' ? ART.deco.fortress : ART.deco.dunes} opacity={0.8} />
      return (
        <g key={`${i}-${k}`} transform={`translate(${dx.toFixed(0)} ${dy.toFixed(0)})`}>
          <rect x={-1.5} y={-4} width={3} height={5} fill={ART.deco.trunk} />
          <circle cy={-9} r={7} fill={pal.deco} stroke={ART.ink} strokeWidth={2} />
          {season === 'winter' && <path d="M-6 -12 q6 -7 12 0" fill={ART.snow} />}
        </g>
      )
    }),
  )
  const waves = Array.from({ length: 14 }, (_, i) => {
    const r = rng(i * 31 + 5)
    const x = r() * L.w
    const y = r() * L.h
    return <path key={i} className="world-wave" d={`M${x.toFixed(0)} ${y.toFixed(0)} q6 -5 12 0 q6 -5 12 0`} fill="none" stroke={ART.snow} strokeWidth={2} opacity={0.35} />
  })

  return (
    <svg className="world-svg" viewBox={`0 0 ${L.w} ${L.h}`} preserveAspectRatio="xMidYMid meet" aria-label={t('map.world.title')} role="group">
      <defs>
        <radialGradient id={`${defs}-sea`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor={pal.sea[0]} />
          <stop offset="1" stopColor={pal.sea[1]} />
        </radialGradient>
        <ArtDefs id={defs} />
      </defs>
      <rect x={-L.w} y={-L.h} width={L.w * 3} height={L.h * 3} fill={pal.sea[1]} />
      <rect width={L.w} height={L.h} fill={`url(#${defs}-sea)`} />
      {waves}
      {blobs(16, () => ART.ink)}
      {blobs(11, () => pal.shore)}
      {blobs(0, (i) => pal.ground[places[i].order % pal.ground.length])}
      {season === 'winter' && blobs(-30, () => ART.snow, 0.35)}
      {deco}
      <path d={smoothPath(route, false)} fill="none" stroke={ART.ink} strokeWidth={10} strokeLinecap="round" opacity={0.55} />
      <path className="world-dash" d={smoothPath(route, false)} fill="none" stroke={ART.white} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
      {doneRoute.length > 1 && (
        <>
          <path d={smoothPath(doneRoute, false)} fill="none" stroke={ART.ink} strokeWidth={11} strokeLinecap="round" />
          <path d={smoothPath(doneRoute, false)} fill="none" stroke={ART.gold} strokeWidth={6} strokeLinecap="round" />
        </>
      )}
      {islands.map((island, i) => (
        <Island key={island.id} island={island} at={L.islands[i]} palette={pal.shore} ground={pal.ground[i % 2]} defs={defs} onOpen={onOpenIsland} />
      ))}
      {places.map((place, i) => {
        const [x, y] = centers[i]
        const locked = place.state === 'locked'
        const name = tn(place.name)
        const width = Math.max(120, name.length * 7.6 + (locked ? 40 : 24))
        const status = locked ? t('map.state.locked') : `${place.completed}/${place.stages.length}`
        return (
          <g
            key={place.order}
            className={`world-place world-place--${place.state}`}
            transform={`translate(${x} ${y})`}
            role="button"
            tabIndex={locked ? -1 : 0}
            aria-label={`${name}, ${status}`}
            aria-disabled={locked || undefined}
            onClick={() => !locked && onOpenPlace(place.order)}
            onKeyDown={activate(() => !locked && onOpenPlace(place.order))}
          >
            <ellipse cx={0} cy={4} rx={54} ry={13} fill={ART.shadow} opacity={0.18} />
            <g className={locked ? 'world-place__art--locked' : undefined}>
              <Landmark art={place.art} palette={pal} defs={defs} />
            </g>
            <g className="world-plate" transform="translate(0 40)">
              <rect x={-width / 2} y={-13} width={width} height={place.state === 'current' ? 40 : 26} rx={8} fill={ART.plate} opacity={0.88} stroke={place.state === 'done' ? ART.plateGold : ART.lamp} strokeOpacity={place.state === 'done' ? 1 : 0.35} strokeWidth={2} />
              <text className="world-plate__name" x={0} y={4} textAnchor="middle" fontSize={12.5} fill={ART.plateText}>
                {locked ? '🔒 ' : ''}
                {name}
              </text>
              {place.state === 'current' && (
                <>
                  <rect x={-50} y={12} width={100} height={5} rx={2.5} fill={ART.plateBar} opacity={0.2} />
                  <rect x={-50} y={12} width={(100 * place.completed) / place.stages.length} height={5} rx={2.5} fill={ART.plateGold} />
                  <text className="world-plate__count" x={0} y={-18} textAnchor="middle" fontSize={11} fill={ART.label} stroke={ART.ink} strokeWidth={3} paintOrder="stroke">
                    {place.completed}/{place.stages.length}
                  </text>
                </>
              )}
              {place.state === 'done' && (
                <text className="world-plate__count" x={width / 2 - 6} y={-14} textAnchor="end" fontSize={11} fill={ART.gold} stroke={ART.ink} strokeWidth={3} paintOrder="stroke">
                  ★ {place.completed}/{place.stages.length}
                </text>
              )}
            </g>
          </g>
        )
      })}
      {current >= 0 && (
        <g transform={`translate(${centers[current][0] - 60} ${centers[current][1] - 20})`} aria-hidden="true">
          <g className="world-bob">
            <circle r={22} fill={ART.gold} opacity={0.45} className="world-pulse" />
            <CatToken />
          </g>
        </g>
      )}
      <rect x={-L.w} y={-L.h} width={L.w * 3} height={L.h * 3} fill={pal.tint} opacity={pal.tintOpacity} pointerEvents="none" />
    </svg>
  )
}

function Island({ island, at, palette, ground, defs, onOpen }: { island: WorldIsland; at: Pt; palette: string; ground: string; defs: string; onOpen: (id: string, trigger: Element) => void }) {
  const [x, y] = at
  const seed = island.id.length
  const interactive = island.open
  const art = {
    tower: (
      <>
        <rect x={-4} y={-30} width={8} height={24} fill={ART.white} {...INKED} />
        <rect x={-6} y={-36} width={12} height={7} fill={ART.lamp} {...INKED} />
      </>
    ),
    moon: <path d="M6 -34 a14 14 0 1 0 6 22 a11 11 0 1 1 -6 -22z" fill={ART.moon} {...INKED} />,
    swords: (
      <>
        <path d="M-10 -10 l20 -24 M10 -10 l-20 -24" stroke={ART.ink} strokeWidth={7} strokeLinecap="round" />
        <path d="M-10 -10 l20 -24 M10 -10 l-20 -24" stroke={ART.sword} strokeWidth={3.5} strokeLinecap="round" />
      </>
    ),
  }[island.art]
  return (
    <g
      className={`world-island${interactive ? ' world-island--open' : ''}`}
      transform={`translate(${x} ${y})`}
      role={interactive ? 'button' : 'img'}
      tabIndex={interactive ? 0 : undefined}
      aria-label={`${island.name}: ${island.label}`}
      onClick={interactive ? (event) => onOpen(island.id, event.currentTarget) : undefined}
      onKeyDown={interactive ? (event) => activate(() => onOpen(island.id, event.currentTarget))(event) : undefined}
    >
      {interactive && <circle r={40} fill={`url(#${defs}-glow)`} className="world-pulse" />}
      <path d={blobPath(0, 0, 34, 50 + seed, 9)} fill={ART.ink} />
      <path d={blobPath(0, 0, 30, 50 + seed, 9)} fill={palette} />
      <path d={blobPath(0, -3, 20, 60 + seed, 8)} fill={ground} />
      {art}
      {!interactive && <ellipse cx={0} cy={-6} rx={40} ry={20} fill={ART.snow} opacity={0.35} />}
      <g transform="translate(0 24)">
        <rect x={-42} y={0} width={84} height={17} rx={8} fill={interactive ? ART.gold : ART.plate} opacity={interactive ? 1 : 0.85} stroke={ART.ink} strokeWidth={2} />
        <text className="world-plate__count" x={0} y={12.5} textAnchor="middle" fontSize={10} fill={interactive ? ART.goldText : ART.plateText}>
          {island.label}
        </text>
      </g>
    </g>
  )
}
