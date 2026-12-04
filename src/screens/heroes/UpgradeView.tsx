import { ArrowRight, Image as ImageIcon, Lock } from 'lucide-react'
import { getEffectiveCatStats, type Cat } from '../../data/cats'
import { isTalentEligible } from '../../data/talents'
import { MAX_EFFECTIVE_LEVEL } from '../../data/unitLevels'
import { scenesOpenedAt } from '../../data/unitPresentation'
import { useTranslation } from '../../i18n/useTranslation'
import { useBrand } from '../../theme/useBrand'
import { UnitPortrait } from '../shared/UnitPortrait'
import { FORM_ORDER, formsOf } from './heroTypes'
import { TalentsSection } from './TalentsSection'
import type { UpgradeState } from './useUpgrade'

const round = (value: number) => Math.round(value * 10) / 10

/** specs/048 (US3). Contenido de Mejorar: nivel, formas y talentos. El botón de subir nivel vive fuera, siempre visible. */
export function UpgradeView({ cat, upgrade, onEvolve }: { cat: Cat; upgrade: UpgradeState; onEvolve: () => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const { level, effectiveLevel, capStep, plus, stage, cap, currency, items, nextStage, nextForm, requiredItems, canEvolve, atCap } = upgrade
  const forms = formsOf(cat)
  const scenes = atCap ? [] : scenesOpenedAt(cat.id, level + 1)
  const current = getEffectiveCatStats(cat, stage, effectiveLevel)
  const leveled = getEffectiveCatStats(cat, stage, Math.min(MAX_EFFECTIVE_LEVEL, effectiveLevel + 1))
  const next = nextStage && getEffectiveCatStats(cat, nextStage, effectiveLevel)

  return (
    <>
      <div className="hero-levels">
        <div>
          <span>{t('heroes.level')}</span>
          <b>
            {level}
            {plus > 0 && `+${plus}`}
          </b>
        </div>
        <ArrowRight size={28} aria-hidden="true" />
        <div>
          <span>{atCap ? t('hero.maxLevel') : t('hero.nextLevel')}</span>
          <b>{atCap ? cap : level + 1}</b>
        </div>
        <div>
          <span>
            {t('hero.balance')} ({text(brand.currencies.coin)})
          </span>
          <b>{currency}</b>
        </div>
      </div>
      {atCap ? (
        <p className="hero-note">{capStep ? `${t('hero.raiseCap')} «${capStep.arcName}»: ${capStep.cap}` : t('hero.capReached')}</p>
      ) : (
        <p className="hero-note" data-testid="level-gain">
          {t('hero.stat.hp')} {round(current.hp)} → <b>{round(leveled.hp)}</b> · {t('hero.stat.damage')} {round(current.damage)} → <b>{round(leveled.damage)}</b>
        </p>
      )}
      {scenes.map((scene) => (
        <p key={scene.id} className="hero-unlock">
          <ImageIcon size={20} aria-hidden="true" /> {t('hero.opensScene')} «{scene.title}»
        </p>
      ))}
      {nextStage && nextForm && !atCap && nextForm.requiredLevel === level + 1 && (
        <p className="hero-unlock">
          <ImageIcon size={20} aria-hidden="true" /> {t('hero.opensForm')} {t(`hero.form.${nextStage}`)}
        </p>
      )}

      {forms.length > 1 && (
        <>
          <h3>{t('hero.forms')}</h3>
          <ol className="hero-formline">
            {forms.map((form) => {
              const open = FORM_ORDER.indexOf(form) <= FORM_ORDER.indexOf(stage)
              return (
                <li key={form}>
                  <span className={open ? undefined : 'hero-silhouette'}>
                    <UnitPortrait catId={cat.id} role="ally" form={form} />
                  </span>
                  <b>{t(`hero.form.${form}`)}</b>
                  {!open && <Lock size={16} aria-hidden="true" />}
                </li>
              )
            })}
          </ol>
          {nextStage && nextForm && next ? (
            <div className="hero-evolve">
              <p>
                {t('hero.stat.hp')} {round(current.hp)} → <b>{round(next.hp)}</b> · {t('hero.stat.damage')} {round(current.damage)} → <b>{round(next.damage)}</b>
              </p>
              <button data-sfx="upgrade" className="btn btn-primary" disabled={!canEvolve} onClick={onEvolve}>
                {t('hero.evolveTo')} {t(`hero.form.${nextStage}`)}
              </button>
              {!canEvolve && (
                <p className="list-card__meta">
                  {t('hero.requiresLevel')} {nextForm.requiredLevel}
                  {nextForm.requiredLevel > cap && ` (${t('hero.cap')}: ${cap})`}
                  {requiredItems > 0 && ` · ${t('hero.requiresItems')}: ${items}/${requiredItems}`}
                </p>
              )}
            </div>
          ) : (
            <p className="hero-note">{t('hero.allForms')}</p>
          )}
        </>
      )}
      {isTalentEligible(stage, cat.rarity) && <TalentsSection catId={cat.id} />}
    </>
  )
}
