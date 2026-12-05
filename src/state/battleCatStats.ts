import { getEffectiveCatStats, type Cat, type EvolutionStage } from '../data/cats'
import { OTOTO_DAMAGE_REDUCTION, OTOTO_DEBUFF_RESISTANCE } from '../data/ototoCorps'
import type { StageRules } from '../data/stageRules'
import { getDebuffResistanceMultiplier, getOrbDamageMultiplier, getStatBoostMultiplier } from '../data/talents'
import { effectiveLevelOf } from '../data/unitLevels'
import { useMetaStore } from './useMetaStore'

/** Cómo sale un gato al combate. Lo usan el despliegue y la ficha al mantener pulsado (specs/076): muestran lo mismo. */
export interface BattleCatLoadout {
  hp: number
  damage: number
  level: number
  form: EvolutionStage
  abilities: Cat['abilities']
  resistantTo: Cat['resistantTo']
}

/**
 * Forma, nivel, multiplicadores de la etapa, talentos y Cuerpo Ototo, en el orden que espera el motor.
 * specs/074 (Puzles): con equipo fijo se usa su propio nivel, sin mejoras, talentos ni Ototo del jugador.
 */
export function getBattleCatLoadout(cat: Cat, rules: StageRules | undefined): BattleCatLoadout {
  const fixed = rules?.fixedTeam
  const meta = useMetaStore.getState()
  const owned = fixed ? undefined : meta.ownedCats[cat.id]
  const form = owned?.evolutionStage ?? 'Base'
  const level = fixed ? fixed.level : effectiveLevelOf(owned)

  // specs/010-evolucion-de-gatos: único punto de aplicación del multiplicador de evolución —
  // src/engine/ nunca vuelve a mirar Cat, solo opera sobre el BattleUnit ya resuelto (FR-008).
  const base = getEffectiveCatStats(cat, form, level)
  // specs/066: multiplicadores de la etapa (Expedición, Arena).
  const hp = base.hp * (rules?.playerHpMultiplier ?? 1)
  const damage = base.damage * (rules?.playerDamageMultiplier ?? 1)
  // specs/036-talentos-orbes (US2/FR-006): multiplicador adicional sobre las cifras ya resueltas.
  const boost = owned?.talents?.statBoost

  // specs/035-ototo-corps: antepuesto (no `push`) para que, si el propio gato ya tiene una entrada para el mismo
  // rasgo/debuff, el motor (que devuelve la primera coincidencia) prefiera el bono de Ototo.
  const { foundation, style } = fixed ? {} : meta.ototoBuildings
  const abilitiesWithOtoto = foundation
    ? [{ kind: 'TraitResistance' as const, targetClassifications: [foundation], damageTakenMultiplier: OTOTO_DAMAGE_REDUCTION }, ...(cat.abilities ?? [])]
    : cat.abilities
  const resistantToWithOtoto = style ? [{ effect: style, durationMultiplier: OTOTO_DEBUFF_RESISTANCE }, ...(cat.resistantTo ?? [])] : cat.resistantTo

  // specs/036-talentos-orbes (US1/FR-005): antepuesto igual que Ototo Corps.
  const debuff = owned?.talents?.debuffResistance
  const resistantTo = debuff
    ? [{ effect: debuff.effect, durationMultiplier: getDebuffResistanceMultiplier(debuff.points) }, ...(resistantToWithOtoto ?? [])]
    : resistantToWithOtoto

  // specs/036-talentos-orbes (US3): antepuesto porque resolveAbilityMultiplier devuelve la primera Ability que coincide.
  const orb = owned?.talents?.orb
  const abilities = orb
    ? [{ kind: 'TraitTargeting' as const, targetClassifications: [orb.classification], damageMultiplier: getOrbDamageMultiplier(orb.points) }, ...(abilitiesWithOtoto ?? [])]
    : abilitiesWithOtoto

  return {
    hp: hp * getStatBoostMultiplier(boost?.hp ?? 0),
    damage: damage * getStatBoostMultiplier(boost?.damage ?? 0),
    level,
    form,
    abilities,
    resistantTo,
  }
}
