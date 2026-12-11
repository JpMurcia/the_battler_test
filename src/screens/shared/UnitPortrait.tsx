import { useState } from 'react'
import type { ProceduralDesign } from '../../data/seedData'
import { resolveUnitDesign } from '../../data/unitDesigns'
import { isEnemyOnly } from '../../data/unitRoster'
import type { UnitRole } from '../../game/graphics/unitFactory'
import type { CatForm } from '../../game/cats/catArt'
import { useCatForm } from '../../game/cats/useCatForm'
import { getCatPortrait } from '../../game/cats/catPortrait'

const points = (...xy: number[]) => xy.join(' ')

/** Mismas piezas que `drawSeedUnit` (unitFactory.ts), en SVG sobre un cuerpo de radio 20 centrado en el origen. */
function Drawing({ design, role }: { design: ProceduralDesign; role: UnitRole }) {
  const { baseShape: shape, distinctiveFeature: feature } = design
  const poly = shape === 'poly'
  const top = poly ? -15 : -20
  const w = poly ? 5 : 20
  const ears = role === 'ally' || feature === 'cat-ears'
  const wide = feature === 'horns' || feature === 'crest' || feature === 'spikes' || feature === 'fin'
  const [inner, tip, outer, base, tipY] = wide ? [11, 21, 19.6, shape === 'circle' ? -12 : -17, -26] : [3, 15, 14, -17, -31]
  return (
    <>
      {[-1, 1].map((s) => (
        <g key={s}>
          {ears && (poly ? <polygon points={points(s * 5, -8, s * 11, -16, s * 8.4, -2)} /> : <polygon points={points(s * inner, base, s * tip, tipY, s * outer, base)} />)}
          {feature === 'horns' && <polygon points={points(s * w * 0.55, top + 3, s * (w * 0.4 + 7.2 * (w / 20)), top - 12, s * w * 0.2, top + 3)} />}
          {feature === 'wings' && <polygon points={points(s * 20, -2, s * 36, -10, s * 10, 3)} />}
        </g>
      ))}
      {feature === 'crest' && <polygon points={points(-0.4 * w, top + 3, 0, top - 12, 0.4 * w, top + 3)} />}
      {feature === 'fin' && <polygon points={points(0, top + 3, 0.4 * w, top - 12, 0, top + 10)} />}
      {feature === 'spikes' && [-0.5, 0, 0.5].map((o) => <polygon key={o} points={points((o - 0.12) * w, top + 4, o * w, top - 7, (o + 0.12) * w, top + 4)} />)}
      {feature === 'tail' && <polygon points={points(-17, 6, -32, 11, -14, -2)} />}
      {shape === 'circle' ? <ellipse rx="20" ry="20" /> : shape === 'rect' ? <rect x="-20" y="-20" width="40" height="40" /> : <polygon points={points(0, -20, 20, 20, -20, 20)} />}
      <g className="unit-portrait__face">
        {poly ? <path d="M-4 3v.1M4 3v.1M-2.8 10h5.6" /> : <path d="M-7-2v.1M7-2v.1M-4 7h8" />}
      </g>
      {feature === 'shield' && <rect className="unit-portrait__shield" x="1" y="3" width="15" height="15" rx="3" />}
      {feature === 'fangs' && <path className="unit-portrait__fangs" d="M-6 2-3 8 0 2ZM6 2 3 8 0 2Z" />}
    </>
  )
}

/** specs/047/048: miniatura decorativa en DOM (sin lienzo): el gato por piezas en la forma del jugador o, si no lo tiene o falla, su diseño en SVG. */
export function UnitPortrait({ catId, role, form, face }: { catId: string; role?: UnitRole; form?: CatForm; face?: boolean }) {
  const owned = useCatForm(catId, role === 'enemy')
  const sprite = getCatPortrait(catId, form ?? owned, face)
  const [failedSprite, setFailedSprite] = useState<string>()
  if (sprite && failedSprite !== sprite) return <img className="unit-portrait" src={sprite} alt="" loading="lazy" onError={() => setFailedSprite(sprite)} />

  const design = resolveUnitDesign(catId) ?? { primaryColor: 0x8a7a63, baseShape: 'circle' as const, size: 16, distinctiveFeature: 'none' as const }
  return (
    <svg className="unit-portrait unit-portrait--drawn" viewBox="-40 -38 80 64" aria-hidden="true" style={{ fill: `#${design.primaryColor.toString(16).padStart(6, '0')}` }}>
      <Drawing design={design} role={role ?? (isEnemyOnly(catId) ? 'enemy' : 'ally')} />
    </svg>
  )
}
