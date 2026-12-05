import { tn } from '../../../i18n/content'
import { useTranslation } from '../../../i18n/useTranslation'
import { ArtDefs, CatToken, Landmark, MaskFace } from './WorldArt'
import { PLACE_VIEW, smoothPath, stopPoints, type Orientation } from './worldGeometry'
import { activate, type Season, type StageNode, type WorldPlace } from './worldModel'
import { ART, INKED, SEASON_PALETTES } from './worldPalette'

interface PlaceViewProps {
  place: WorldPlace
  season: Season
  orient: Orientation
  /** Ancho / alto del marco (FR-003). */
  ratio: number
  selectedId: string | null
  bossLevelId: string | undefined
  onSelect: (levelId: string, trigger: Element) => void
}

/** specs/064 (US2). Panorama de un lugar: sus etapas en un camino, con el monumento al fondo. */
export function PlaceView({ place, season, orient, ratio, selectedId, bossLevelId, onSelect }: PlaceViewProps) {
  const { t } = useTranslation()
  const { w: W, h: H, horizon } = PLACE_VIEW[orient]
  const pal = SEASON_PALETTES[season]
  const defs = `place-${orient}`
  const ground = pal.ground[place.order % pal.ground.length]
  const pts = stopPoints(orient, place.stages.length)
  const doneCount = place.stages.filter(({ state }) => state === 'completed').length
  const big = orient === 'land' ? `translate(${W * 0.5} ${horizon + 20}) scale(2.3)` : `translate(${W * 0.74} ${horizon - 40}) scale(1.6)`
  const sunAt = orient === 'land' ? 90 : 170
  // Marco más ancho que el dibujo: se recorta arriba y abajo. Más estrecho (p. ej. con el detalle abierto): cabe entero,
  // apoyado abajo, y el cielo sigue hacia arriba para no dejar franjas vacías.
  const fit = ratio >= W / H ? 'xMidYMid slice' : 'xMidYMax meet'

  return (
    <svg className="world-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={fit} role="group" aria-label={tn(place.name)}>
      <defs>
        <linearGradient id={`${defs}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
          <stop offset="0" stopColor={pal.sky[0]} />
          <stop offset="1" stopColor={pal.sky[1]} />
        </linearGradient>
        <ArtDefs id={defs} />
      </defs>
      <rect x={-W} y={-2 * H} width={3 * W} height={3 * H} fill={`url(#${defs}-sky)`} />
      {pal.sun && <circle cx={W * 0.82} cy={sunAt} r={40} fill={pal.sun} opacity={0.9} />}
      <path d={`M0 ${horizon} q${W * 0.15} -60 ${W * 0.3} -10 q${W * 0.2} -70 ${W * 0.4} 0 q${W * 0.15} -40 ${W * 0.3} 10 V${H} H0z`} fill={ground} opacity={0.55} {...INKED} />
      <g transform={big} opacity={0.95}>
        <Landmark art={place.art} palette={pal} defs={defs} />
      </g>
      <path d={`M0 ${horizon + 40} q${W * 0.25} -30 ${W * 0.5} 0 t${W * 0.5} 0 V${H} H0z`} fill={ground} {...INKED} />
      {season === 'winter' && <path d={`M0 ${horizon + 40} q${W * 0.25} -30 ${W * 0.5} 0 t${W * 0.5} 0 v16 q${-W * 0.25} 20 ${-W * 0.5} 0 t${-W * 0.5} 0z`} fill={ART.snow} opacity={0.7} />}
      <path d={smoothPath(pts, false)} fill="none" stroke={ART.ink} strokeWidth={16} strokeLinecap="round" opacity={0.5} />
      <path d={smoothPath(pts, false)} fill="none" stroke={ART.road} strokeWidth={10} strokeLinecap="round" />
      {doneCount > 0 && <path d={smoothPath(pts.slice(0, Math.min(pts.length, doneCount + 1)), false)} fill="none" stroke={ART.gold} strokeWidth={6} strokeLinecap="round" />}
      {place.stages.map((stage, k) => (
        <Stop key={stage.level.id} stage={stage} at={pts[k]} fallback={place.order * 8 + k + 1} selected={stage.level.id === selectedId} boss={stage.level.id === bossLevelId} last={k === place.stages.length - 1} t={t} onSelect={onSelect} />
      ))}
      <rect x={-W} y={-2 * H} width={3 * W} height={3 * H} fill={pal.tint} opacity={pal.tintOpacity} pointerEvents="none" />
    </svg>
  )
}

function Stop({ stage, at, fallback, selected, boss, last, t, onSelect }: { stage: StageNode; at: readonly [number, number]; fallback: number; selected: boolean; boss: boolean; last: boolean; t: ReturnType<typeof useTranslation>['t']; onSelect: (levelId: string, trigger: Element) => void }) {
  const { level, state } = stage
  const [x, y] = at
  const label = tn(level.name)
  const stageNumber = /(\d+)\s*$/.exec(level.name)?.[1] ?? String(fallback)
  const fill = state === 'completed' ? ART.gold : state === 'unlocked' ? ART.white : ART.lockedStop
  return (
    <g
      className={`world-stop world-stop--${state}${boss ? ' world-stop--boss' : ''}`}
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-description={[t(state === 'unlocked' ? 'map.state.current' : `map.state.${state}`), boss ? t('map.boss') : ''].filter(Boolean).join(', ')}
      aria-pressed={selected}
      data-current={state === 'unlocked' || undefined}
      onClick={(event) => onSelect(level.id, event.currentTarget)}
      onKeyDown={(event) => activate(() => onSelect(level.id, event.currentTarget))(event)}
    >
      {state === 'unlocked' && <circle r={26} fill={ART.glow} className="world-pulse" />}
      {selected && <circle r={31} fill="none" stroke={ART.lamp} strokeWidth={3} />}
      <circle r={boss ? 28 : 24} fill={boss ? ART.castleRoof : fill} {...INKED} />
      {boss ? (
        <MaskFace y={0} scale={0.6} />
      ) : state === 'locked' ? (
        <>
          <rect x={-7} y={-3} width={14} height={11} rx={2} fill={ART.lockIcon} />
          <path d="M-4 -3 v-4 a4 4 0 0 1 8 0 v4" fill="none" stroke={ART.lockIcon} strokeWidth={2.5} />
        </>
      ) : (
        <text className="world-stop__num" y={5.5} textAnchor="middle" fontSize={stageNumber.length > 1 ? 14 : 16} fill={state === 'completed' ? ART.goldText : ART.ink}>
          {stageNumber}
        </text>
      )}
      {last && !boss && <path d="M14 -30 v20 M14 -30 l14 5 l-14 5" fill={ART.red} stroke={ART.ink} strokeWidth={2} />}
      {state === 'completed' && level.treasureId && <rect x={16} y={-28} width={10} height={10} transform="rotate(45 21 -23)" fill={ART.gem} stroke={ART.ink} strokeWidth={2} />}
      {state === 'unlocked' && (
        <g transform="translate(0 -42)">
          <g className="world-bob">
            <CatToken scale={0.72} />
          </g>
        </g>
      )}
    </g>
  )
}
