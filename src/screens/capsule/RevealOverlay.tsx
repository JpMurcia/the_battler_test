import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { audio } from '../../audio/audioEngine'
import { revealSfx } from '../../audio/sfx'
import { OPENING_SECONDS } from '../../game/capsule/timeline'
import { getScenePalette, mixHex } from '../../game/lobby/backdrops'
import { canRenderStage } from '../../game/lobby/canRenderStage'
import { prefersReducedMotion } from '../../game/motionPreference'
import { useTranslation } from '../../i18n/useTranslation'
import { useBrand } from '../../theme/useBrand'
import { useTheme } from '../../theme/useTheme'
import { StageBoundary } from '../shared/LazyStage'
import { PanelOverlay } from '../shared/PanelOverlay'
import { CapsuleGrid } from './CapsuleGrid'
import { catNameOf, RARITY_RANK, topRarity, type CapsuleOutcome, type CapsuleRow } from './capsuleModel'

const CapsuleStage = lazy(() => import('../../game/capsule/CapsuleStage'))

/** Tiempo del volteo: 150 ms por carta y 600 ms de la última (capsule.css). */
const flipMs = (count: number) => (count - 1) * 150 + 600

interface RevealOverlayProps {
  rows: CapsuleRow[]
  isNew: boolean[]
  onClose: () => void
}

export function RevealOverlay({ rows, isNew, onClose }: RevealOverlayProps) {
  const { t } = useTranslation()
  const { rarity } = useBrand()
  const { theme } = useTheme()
  const [phase, setPhase] = useState<'opening' | 'cards' | 'done'>(() => (prefersReducedMotion() ? 'done' : canRenderStage() ? 'opening' : 'cards'))
  const [outcomes, setOutcomes] = useState<Record<number, CapsuleOutcome>>({})
  const palette = useMemo(() => getScenePalette(theme), [theme])
  const top = useMemo(() => topRarity(rows), [rows])
  const seconds = rows.length > 1 ? OPENING_SECONDS.multi : OPENING_SECONDS.single
  const showCards = useCallback(() => setPhase((current) => (current === 'opening' ? 'cards' : current)), [])

  // Si el módulo de la escena tarda o no llega, las cartas salen igualmente dentro del tope (FR-004).
  useEffect(() => {
    if (phase === 'done') return
    const id = setTimeout(phase === 'opening' ? showCards : () => setPhase('done'), phase === 'opening' ? seconds * 1000 + 1000 : flipMs(rows.length))
    return () => clearTimeout(id)
  }, [phase, rows.length, seconds, showCards])

  // specs/055 (FR-008): la apertura suena mientras se abre y el revelado crece con la rareza más alta.
  const revealed = phase !== 'opening'
  useEffect(() => {
    audio.play(revealed ? revealSfx(RARITY_RANK[top]) : 'capsuleOpen')
  }, [revealed, top])

  const skip = () => setPhase('done')
  return (
    <PanelOverlay labelledBy={t('gacha.result')} onClose={phase === 'done' ? onClose : skip} full>
      <div className="capsule-reveal">
        <h2>{phase === 'opening' ? t('gacha.opening') : t('gacha.result')}</h2>
        {phase === 'opening' ? (
          <StageBoundary onFail={showCards}>
            <Suspense fallback={<div className="capsule-stage" />}>
              <CapsuleStage
                color={mixHex(theme.rarity[top], theme.rarity[top], 0)}
                shell={palette.light}
                line={palette.line}
                intensity={RARITY_RANK[top] / 3}
                seconds={seconds}
                onDone={showCards}
              />
            </Suspense>
          </StageBoundary>
        ) : (
          <>
            <p className="sr-only" role="status">
              {rows.map((row, index) => `${catNameOf(row.catId)}, ${rarity(row.rarity)}, ${isNew[index] ? t('gacha.new') : '+1'}`).join('; ')}
            </p>
            <CapsuleGrid
              rows={rows}
              isNew={isNew}
              outcomes={outcomes}
              animated={phase === 'cards'}
              onResolved={(ids, outcome) => setOutcomes((current) => ({ ...current, ...Object.fromEntries(ids.map((id) => [id, outcome])) }))}
            />
          </>
        )}
        <div className="capsule-reveal__foot">
          <button className={`btn${phase === 'done' ? ' btn-primary' : ''}`} onClick={phase === 'done' ? onClose : skip}>
            {phase === 'done' ? t('gacha.continue') : t('ui.skip')}
          </button>
        </div>
      </div>
    </PanelOverlay>
  )
}
