import { useMemo, type RefObject } from 'react'
import { BACKDROP_HEIGHT, BACKDROP_WIDTH, getBackdrop, getScenePalette, type BackdropId, type BackdropTone } from '../../game/lobby/backdrops'
import { useTheme } from '../../theme/useTheme'

const OUTLINED = new Set<BackdropTone>(['far', 'mid', 'near', 'glow'])
const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`

/** Las capas del lobby en SVG, sin lienzo: cambian con el tema. `rootRef` expone las capas para el parallax. */
export function ThemedBackdrop({ id, rootRef }: { id: BackdropId; rootRef?: RefObject<HTMLDivElement | null> }) {
  const { theme } = useTheme()
  const palette = useMemo(() => getScenePalette(theme), [theme])
  return (
    <div className="themed-backdrop" aria-hidden="true" ref={rootRef}>
      {getBackdrop(id).layers.map(({ depth, shapes }, index) => (
        <svg key={`${id}-${index}`} data-depth={depth} viewBox={`0 0 ${BACKDROP_WIDTH} ${BACKDROP_HEIGHT}`} preserveAspectRatio="xMidYMax slice">
          {shapes.map(({ kind, at, tone, alpha = 1 }, i) => {
            const props = { fill: hex(palette[tone]), opacity: alpha, ...(palette.outline > 0 && alpha === 1 && OUTLINED.has(tone) ? { stroke: hex(palette.line), strokeWidth: palette.outline } : {}) }
            if (kind === 'poly') return <polygon key={i} points={at.join(' ')} {...props} />
            return <ellipse key={i} cx={at[0]} cy={at[1]} rx={at[2]} ry={at[3] ?? at[2]} {...props} />
          })}
        </svg>
      ))}
    </div>
  )
}
