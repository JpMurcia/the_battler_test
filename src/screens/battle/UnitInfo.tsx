import { X } from 'lucide-react'
import type { Cat } from '../../data/cats'
import { tn } from '../../i18n/content'
import { useTranslation } from '../../i18n/useTranslation'
import { getBattleCatLoadout } from '../../state/battleCatStats'
import { useGameStore } from '../../state/useGameStore'
import { AbilityIcon, isStandardTrait, TraitIcon, type AbilityIconName } from '../heroes/heroIcons'
import { describeAbility, describeImmunities } from '../shared/abilityLabels'

function Ability({ icon, name, description }: { icon: AbilityIconName; name: string; description: string }) {
  return (
    <li className="unit-info__ability" title={description}>
      <AbilityIcon name={icon} size={22} />
      <span>{name}</span>
    </li>
  )
}

/**
 * specs/076: ficha breve que aparece al mantener pulsado un gato — solo sus habilidades y contra quién es fuerte.
 * Usa las habilidades con las que sale de verdad (incluidas las del Cuerpo Ototo y los orbes). No detiene la batalla.
 */
export function UnitInfo({ cat, onClose }: { cat: Cat; onClose: () => void }) {
  const { t } = useTranslation()
  const rules = useGameStore((state) => state.rules)
  const { abilities = [], resistantTo = [] } = getBattleCatLoadout(cat, rules)
  const immunities = [...(cat.immuneEffects ?? []).map((id) => t(`ability.${id}`)), describeImmunities(cat.immuneAbilities)].filter(Boolean).join(', ')
  const attackDetail =
    cat.attackType === 'Area' && cat.areaRadius
      ? ` · ${cat.areaRadius}`
      : cat.attackType === 'MultiHit' && cat.hitsPerSequence
        ? ` ×${cat.hitsPerSequence}`
        : cat.attackType === 'Critical' && cat.criticalChance
          ? ` · ${Math.round(cat.criticalChance * 100)} %`
          : ''
  // Rasgos contra los que hace más daño o a los que puede eliminar de un golpe.
  const strongVs = [
    ...new Set(abilities.flatMap((ability) => (ability.kind === 'TraitTargeting' || ability.kind === 'TraitKiller' ? ability.targetClassifications : []))),
  ]

  return (
    <section className="unit-info" aria-label={tn(cat.name)} role="status">
      <header className="unit-info__head">
        <b>{tn(cat.name)}</b>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label={`${t('ui.close')} ${tn(cat.name)}`}>
          <X size={16} aria-hidden="true" />
        </button>
      </header>
      <ul className="unit-info__abilities" aria-label={t('hero.abilities')}>
        {/* El tipo de ataque siempre va primero: ningún gato se queda con la lista vacía. */}
        <Ability icon={cat.attackType} name={`${t(`ability.${cat.attackType}`)}${attackDetail}`} description={t(`attack.desc.${cat.attackType}`)} />
        {abilities.map((ability, index) => (
          <Ability key={index} icon={ability.kind} name={describeAbility(ability)} description={t(`ability.desc.${ability.kind}`)} />
        ))}
        {cat.appliesEffect && (
          <Ability
            icon={cat.appliesEffect.type}
            name={`${t(`ability.${cat.appliesEffect.type}`)} · ${cat.appliesEffect.durationSeconds} s`}
            description={t(`ability.desc.${cat.appliesEffect.type}`)}
          />
        )}
        {resistantTo.map((entry, index) => (
          <Ability
            key={`r${index}`}
            icon={entry.effect}
            name={`${t('talent.debuffRes')}: ${t(`ability.${entry.effect}`)} −${Math.round((1 - entry.durationMultiplier) * 100)} %`}
            description={t('ability.desc.Immune')}
          />
        ))}
        {immunities && <Ability icon="Immune" name={`${t('hero.immune')}: ${immunities}`} description={t('ability.desc.Immune')} />}
      </ul>
      <p className="unit-info__strong">
        <span>{t('hero.strongVs')}</span>
        {strongVs.length === 0 && <span className="unit-info__chip">{t('hero.noTarget')}</span>}
        {strongVs.map((trait) => (
          <span key={trait} className="unit-info__chip">
            {isStandardTrait(trait) && <TraitIcon trait={trait} />}
            {t(`trait.${trait}`)}
          </span>
        ))}
      </p>
    </section>
  )
}
