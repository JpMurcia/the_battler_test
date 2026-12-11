import { tn } from '../../i18n/content'
import { Castle, Coins, Gem, Package, Star, Swords, X, Zap } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { BATTLE_ITEMS } from '../../data/battleItems'
import { CATS } from '../../data/cats'
import type { Level } from '../../data/levels'
import { getMissionEnergyCost } from '../../data/missionEnergyCost'
import { findArcByLevelId } from '../../data/sagaArcs'
import { bossPhasesFor } from '../../data/bossPhases'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { EntryNote } from '../shared/EntryNote'
import { UnitPortrait } from '../shared/UnitPortrait'
import { useEntryBlock } from '../shared/useEntryBlock'
import { useScrollCue } from '../shared/useScrollCue'
import { StarButtons } from './StarButtons'
import '../shared/scroll-cue.css'

const nameOf = (catId: string) => tn(CATS.find((cat) => cat.id === catId)?.name) ?? catId

interface StageDetailProps {
  level: Level
  onAttack: () => void
  onClose: () => void
  /** specs/067: entra a la versión ★2/★3. */
  onPlayStar?: (levelId: string) => void
}

/** Panel de etapa: qué cuesta, qué da, quién espera y por qué no se puede entrar (FR-013, FR-014). */
export function StageDetail({ level, onAttack, onClose, onPlayStar }: StageDetailProps) {
  const cueRef = useRef<HTMLDivElement>(null)
  useScrollCue(cueRef)
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const block = useEntryBlock(level.id)
  const encountered = useMetaStore((state) => state.encounteredEnemyCatIds)
  const treasures = useMetaStore((state) => state.obtainedTreasureIds)
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [level.id])

  const enemies = [...new Set(level.enemyWave.map((entry) => entry.catId))]
  const strength = findArcByLevelId(level.id)?.enemyStrengthMultiplier ?? 1
  const newCat = level.firstVictoryUnlockCatId
  return (
    <aside className="stage-detail-panel" ref={ref} tabIndex={-1} aria-label={tn(level.name)}>
      <div className="stage-detail-panel__head">
        <span className="stage-detail-panel__title">{tn(level.name)}</span>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label={`${t('ui.close')} ${tn(level.name)}`}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div ref={cueRef} className="stage-detail-panel__body">
        <p className="stage-detail-panel__meta">
          <span title={t('map.difficulty')}>
            <Star size={16} aria-hidden="true" />
            <span className="sr-only">{t('map.difficulty')}: </span>
            <b>{level.difficulty}</b>
          </span>
          <span title={t('map.energy')}>
            <Zap size={16} aria-hidden="true" />
            <span className="sr-only">{t('map.energy')}: </span>
            <b data-testid="stage-energy-cost">{getMissionEnergyCost(level.id)}</b>
          </span>
          <span title={t('map.enemyBase')}>
            <Castle size={16} aria-hidden="true" />
            <span className="sr-only">{t('map.enemyBase')}: </span>
            <b>{Math.round(level.enemyBaseHp * strength)}</b>
          </span>
        </p>
        {bossPhasesFor(level) && <p className="stage-detail-panel__fury">{t('map.bossPhases')}</p>}
        <h2>{t('map.rewards')}</h2>
        <ul className="stage-rewards">
          <li>
            <Coins size={18} aria-hidden="true" /> {level.currencyReward} {text(brand.currencies.coin)}
          </li>
          {level.treasureId && (
            <li>
              <Gem size={18} aria-hidden="true" /> {t('map.treasure')}
              {treasures.includes(level.treasureId) && ` (${t('map.obtained')})`}
            </li>
          )}
          {level.battleItemRewards?.map(({ itemId, count }) => (
            <li key={itemId}>
              <Package size={18} aria-hidden="true" /> {tn(BATTLE_ITEMS.find((item) => item.id === itemId)?.name) ?? itemId} ×{count}
            </li>
          ))}
          {newCat && !(newCat in ownedCats) && (
            <li>
              <span className="stage-rewards__cat">
                <UnitPortrait catId={newCat} role="ally" />
              </span>
              {t('map.newCat')}
            </li>
          )}
        </ul>
        {enemies.length > 0 && (
          <>
            <h2>{t('map.enemies')}</h2>
            <ul className="stage-enemies">
              {enemies.map((catId) => {
                const known = encountered.includes(catId)
                const label = known ? nameOf(catId) : t('heroes.unseen')
                return (
                  <li key={catId} className={known ? undefined : 'hero-silhouette'} title={label}>
                    <UnitPortrait catId={catId} role="enemy" />
                    <span className="sr-only">{label}</span>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
      <EntryNote block={block} />
      <div className="stage-detail-panel__actions">
        <button className="btn btn-primary" disabled={block !== null && block.kind !== 'energy'} aria-disabled={block !== null} onClick={onAttack}>
          <Swords size={18} aria-hidden="true" />
          {t('map.attack')}
        </button>
        {onPlayStar && <StarButtons level={level} onPlay={onPlayStar} />}
      </div>
    </aside>
  )
}
