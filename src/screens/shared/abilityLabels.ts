import type { Ability, ImmunizableAbilityKind } from '../../engine/types'

/** Nombres en español de las habilidades ofensivas que un defensor puede ignorar (specs/040, FR-010). */
const IMMUNITY_LABELS: Record<ImmunizableAbilityKind, string> = {
  MassiveDamage: 'Golpe Letal',
  TraitKiller: 'Killer',
  Knockback: 'Retroceso',
}

/**
 * specs/040-dinero-extra-inmunidades (FR-010). Texto de las inmunidades de una unidad para el detalle de unidad y la
 * Guía de Enemigos. Cadena vacía si la lista es ausente o vacía — el llamador no renderiza nada en ese caso.
 */
export function describeImmunities(immuneAbilities: ImmunizableAbilityKind[] | undefined): string {
  return (immuneAbilities ?? []).map((kind) => IMMUNITY_LABELS[kind]).join(', ')
}

/** `switch` exhaustivo: ampliar `Ability` sin añadir su texto aquí es un error de compilación (specs/039). */
export function describeAbility(ability: Ability): string {
  switch (ability.kind) {
    case 'Neutral':
      return `Neutral x${ability.damageMultiplier}`
    case 'TraitTargeting':
      return `Fuerte contra ${ability.targetClassifications.join('/')} (x${ability.damageMultiplier})`
    case 'TraitResistance':
      return `Resistencia a ${ability.targetClassifications.join('/')} (x${ability.damageTakenMultiplier})`
    // specs/038-catalogo-habilidades-avanzado
    case 'MassiveDamage':
      return `Golpe Letal (${Math.round(ability.chance * 100)}%, x${ability.damageMultiplier})`
    case 'TraitKiller':
      return `Killer contra ${ability.targetClassifications.join('/')} (${Math.round(ability.chance * 100)}%)`
    case 'Shield':
      return `Escudo (${ability.shieldHp} HP)`
    case 'SummonOnDeath':
      return `Invoca ${ability.count}x ${ability.summonCatId} al morir`
    // specs/039-habilidades-control-defensa (FR-010)
    case 'Strengthen':
      return `Fortalecer (≤${Math.round(ability.hpThresholdFraction * 100)}% HP, x${ability.damageMultiplier})`
    case 'Dodge':
      return `Esquivar (${Math.round(ability.chance * 100)}%)`
    case 'Survive':
      return `Sobrevivir (${Math.round(ability.chance * 100)}%)`
    case 'Knockback':
      return `Retroceso (${Math.round(ability.chance * 100)}%, ${ability.distance})`
    // specs/040-dinero-extra-inmunidades (FR-010)
    case 'ExtraMoney':
      return `Dinero Extra (+${ability.energyBonus} energía por enemigo derrotado)`
  }
}
