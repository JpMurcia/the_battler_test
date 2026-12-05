import { ART, INKED, type SeasonPalette } from './worldPalette'
import type { PlaceArt } from './worldModel'

/** Trazo de tinta de toda la ilustración. */

/** Degradados compartidos; cada SVG los declara una vez con su propio prefijo. */
export function ArtDefs({ id }: { id: string }) {
  return (
    <>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor={ART.glow} stopOpacity={0.95} />
        <stop offset="1" stopColor={ART.glow} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-aura`}>
        <stop offset="0" stopColor={ART.aura} stopOpacity={0.55} />
        <stop offset="1" stopColor={ART.aura} stopOpacity={0} />
      </radialGradient>
    </>
  )
}

function Tree({ x, scale, color }: { x: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x} 0) scale(${scale})`}>
      <rect x={-5} y={-26} width={10} height={26} fill={ART.wood} {...INKED} />
      <circle cx={0} cy={-46} r={26} fill={color} {...INKED} />
      <path d="M-20 -52 q20 -14 40 0 M-22 -40 q22 -12 44 0 M-14 -62 q14 -8 28 0" fill="none" stroke={ART.snow} strokeWidth={2.5} opacity={0.55} />
    </g>
  )
}

function Can({ x, h, w, color }: { x: number; h: number; w: number; color: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={color} {...INKED} />
      <ellipse cx={0} cy={-h} rx={w / 2} ry={5} fill={ART.canTop} {...INKED} />
      <rect x={-w / 2} y={-h * 0.62} width={w} height={h * 0.22} fill={ART.white} opacity={0.85} />
      <path d={`M${-w / 4} ${-h * 0.51} q${w / 4} -7 ${w / 2} 0 l5 -4 v8 l-5 -4 q${-w / 4} 7 ${-w / 2} 0z`} fill={ART.fish} />
      {[0.28, 0.82].map((k) => (
        <g key={k}>
          <rect x={-w / 4} y={-h * k} width={5} height={6} fill={ART.lamp} />
          <rect x={w / 8} y={-h * k} width={5} height={6} fill={ART.lamp} />
        </g>
      ))}
    </g>
  )
}

/** Monumento de cada lugar, con la base en (0, 0) y unos 110 de alto. */
export function Landmark({ art, palette, defs }: { art: PlaceArt; palette: SeasonPalette; defs: string }) {
  switch (art) {
    case 'puerto':
      return (
        <g>
          <path d="M18 -6 h38 l-6 10 h-26z" fill={ART.boat} {...INKED} />
          <path d="M36 -6 v-26 l14 22z" fill={ART.white} {...INKED} />
          <path d="M-34 2 L26 2 L18 -14 L-26 -14Z" fill={ART.rock} {...INKED} />
          <path d="M-17 -14 L11 -14 L7 -78 L-13 -78Z" fill={ART.white} {...INKED} />
          <path d="M-15.6 -32 L9.6 -32 L8.8 -44 L-14.8 -44Z M-14.2 -56 L8.2 -56 L7.6 -66 L-13.6 -66Z" fill={ART.red} />
          <circle cx={-3} cy={-86} r={24} fill={`url(#${defs}-glow)`} />
          <rect x={-16} y={-93} width={26} height={15} rx={3} fill={ART.lamp} {...INKED} />
          <path d="M-18 -93 L-13 -108 L-7 -99 L1 -99 L7 -108 L12 -93Z" fill={ART.red} {...INKED} />
        </g>
      )
    case 'bosque':
      return (
        <g>
          <Tree x={-36} scale={0.9} color={palette.foliage} />
          <Tree x={34} scale={0.85} color={ART.violet} />
          <Tree x={0} scale={1.25} color={ART.pink} />
          <circle cx={44} cy={-10} r={12} fill={ART.gold} {...INKED} />
          <path d="M34 -14 q10 8 20 0 M36 -4 q8 -8 16 0" fill="none" stroke={ART.ink} strokeWidth={2} />
          <path d="M32 -6 q-20 14 -50 6" fill="none" stroke={ART.gold} strokeWidth={3} strokeLinecap="round" />
        </g>
      )
    case 'dunas':
      return (
        <g>
          <path d="M-60 0 q30 -34 60 -8 q26 -22 58 8z" fill={ART.sand} {...INKED} />
          <path d="M-30 -4 L2 -76 L34 -4Z" fill={ART.box} {...INKED} />
          <path d="M2 -76 L-6 -58 L10 -58Z" fill={ART.boxDark} {...INKED} />
          <path d="M-14 -34 h32 M-22 -18 h48" stroke={ART.ink} strokeWidth={2} opacity={0.5} />
          <circle cx={44} cy={-78} r={13} fill={ART.sun} stroke={ART.sunRim} strokeWidth={3} />
          <g transform="translate(-46 -4)">
            <rect x={-5} y={-38} width={10} height={38} rx={5} fill={ART.cactus} {...INKED} />
            <path d="M-5 -22 h-8 v-12" fill="none" stroke={ART.ink} strokeWidth={7} strokeLinecap="round" />
            <path d="M-5 -22 h-8 v-12" fill="none" stroke={ART.cactus} strokeWidth={3.5} strokeLinecap="round" />
          </g>
        </g>
      )
    case 'montes':
      return (
        <g>
          <path d="M-62 0 L-24 -70 L8 0Z" fill={ART.stone} {...INKED} />
          <path d="M-36 -48 L-24 -70 L-12 -48 l-6 6 l-6 -6 l-6 6z" fill={ART.snow} {...INKED} />
          <path d="M-20 0 L22 -96 L64 0Z" fill={ART.stoneLight} {...INKED} />
          <path d="M8 -64 L22 -96 L36 -64 l-7 7 l-7 -7 l-7 7z" fill={ART.snow} {...INKED} />
          <g transform="translate(22 -100)">
            <g className="world-bob">
              <path d="M0 -6 v6" stroke={ART.ink} strokeWidth={3} />
              <path d="M-11 14 q0 -16 11 -16 q11 0 11 16 l4 4 h-30z" fill={ART.gold} {...INKED} />
              <circle cx={0} cy={21} r={4} fill={ART.amber} {...INKED} />
            </g>
          </g>
        </g>
      )
    case 'lata':
      return (
        <g>
          <Can x={-40} h={52} w={28} color={ART.canRed} />
          <Can x={36} h={64} w={30} color={ART.canBlue} />
          <Can x={0} h={92} w={34} color={ART.canGrey} />
        </g>
      )
    case 'mascara':
      return (
        <g>
          <circle cx={0} cy={-60} r={58} fill={`url(#${defs}-aura)`} />
          <rect x={-46} y={-58} width={92} height={58} fill={ART.castle} {...INKED} />
          <path d="M-46 -58 v-8 h10 v8 h10 v-8 h10 v8 h12 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h4 v8" fill={ART.castle} {...INKED} />
          <rect x={-60} y={-84} width={22} height={84} fill={ART.castleTower} {...INKED} />
          <path d="M-63 -84 L-49 -110 L-35 -84Z" fill={ART.castleRoof} {...INKED} />
          <rect x={38} y={-84} width={22} height={84} fill={ART.castleTower} {...INKED} />
          <path d="M35 -84 L49 -110 L63 -84Z" fill={ART.castleRoof} {...INKED} />
          <path d="M-14 0 v-20 q14 -16 28 0 v20z" fill={ART.gate} {...INKED} />
          <MaskFace y={-40} scale={1} />
        </g>
      )
    case 'faro':
      return <Lighthouse />
    case 'barco':
      return <Ship />
  }
}

/** specs/075. Dibujos de la hoja aprobada (lienzo de 300, base en y≈260), reducidos al tamaño de los monumentos. */
const SHEET = 'translate(-72 -125) scale(0.48)'
const SHEET_INK = { ...INKED, strokeWidth: 6 }

function Lighthouse() {
  return (
    <g transform={SHEET}>
      <path d="M172 70L260 50V90Z" fill={ART.beam} opacity={0.85} />
      <path d="M40 260Q150 220 260 260V276H40Z" fill={ART.sand} {...SHEET_INK} />
      <path d="M124 260L134 110H166L176 260Z" fill={ART.white} {...SHEET_INK} />
      <path d="M128 200H172L174 224H126ZM131 150H169L170 170H130Z" fill={ART.lighthouseRoof} />
      <path d="M120 110H180V90H120Z" fill={ART.slot} {...SHEET_INK} />
      <path d="M128 90V60H172V90Z" fill={ART.lamp} {...SHEET_INK} />
      <path d="M120 60L150 34L180 60Z" fill={ART.lighthouseRoof} {...SHEET_INK} />
    </g>
  )
}

function Ship() {
  return (
    <g transform="translate(-72 -134) scale(0.48)">
      <path d="M150 230V60" stroke={ART.ink} strokeWidth={14} />
      <path d="M150 230V60" stroke={ART.hull} strokeWidth={8} />
      <path d="M154 70Q230 110 154 200Z M146 80Q80 120 146 190Z" fill={ART.sail} {...SHEET_INK} />
      <path d="M150 60L196 46L150 32Z" fill={ART.flag} {...SHEET_INK} />
      <circle cx={176} cy={44} r={5} fill={ART.white} />
      <path d="M30 230H270L240 280H60Z" fill={ART.hull} {...SHEET_INK} />
      <path d="M50 248H250" stroke={ART.hullDark} strokeWidth={8} />
      <circle cx={90} cy={252} r={10} fill={ART.flag} {...SHEET_INK} />
      <circle cx={210} cy={252} r={10} fill={ART.flag} {...SHEET_INK} />
    </g>
  )
}

export function MaskFace({ y, scale }: { y: number; scale: number }) {
  return (
    <g transform={`translate(0 ${y}) scale(${scale})`}>
      <path d="M-20 -14 q20 -14 40 0 q4 18 -20 26 q-24 -8 -20 -26z" fill={ART.mask} {...INKED} />
      <path d="M-13 -6 l9 3 l-9 3z M13 -6 l-9 3 l9 3z" fill={ART.maskEye} />
      <path d="M-6 8 q6 4 12 0" fill="none" stroke={ART.ink} strokeWidth={2} />
    </g>
  )
}

/** El gato del jugador. */
export function CatToken({ scale = 1 }: { scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <path d="M-15 -6 L-12 -22 L-3 -13 M15 -6 L12 -22 L3 -13" fill={ART.cat} {...INKED} />
      <circle r={15} fill={ART.cat} {...INKED} />
      <circle cx={-5} cy={-2} r={2.2} fill={ART.ink} />
      <circle cx={5} cy={-2} r={2.2} fill={ART.ink} />
      <path d="M-3 4 q3 3 6 0" fill="none" stroke={ART.ink} strokeWidth={2} />
    </g>
  )
}
