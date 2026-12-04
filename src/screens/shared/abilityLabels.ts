import type { Ability, ImmunizableAbilityKind } from '../../engine/types'
import { currentLocale } from '../../i18n/content'
import { translate, translations, type Locale, type TranslationKey } from '../../i18n/translations'

type Words = Record<Locale, string>

/** Palabras de cada habilidad en los cuatro idiomas (specs/054). */
const W = {
  MassiveDamage: { es: 'Golpe Letal', en: 'Massive Damage', zh: '致命一击', fr: 'Coup fatal' },
  TraitKiller: { es: 'Killer', en: 'Killer', zh: '克星', fr: 'Fléau' },
  Knockback: { es: 'Retroceso', en: 'Knockback', zh: '击退', fr: 'Recul' },
  strong: { es: 'Fuerte contra', en: 'Strong against', zh: '克制', fr: 'Fort contre' },
  resist: { es: 'Resistencia a', en: 'Resistant to', zh: '抵抗', fr: 'Résistant à' },
  killerVs: { es: 'Killer contra', en: 'Killer against', zh: '克星：', fr: 'Fléau contre' },
  shield: { es: 'Escudo', en: 'Shield', zh: '护盾', fr: 'Bouclier' },
  summon: { es: 'Invoca', en: 'Summons', zh: '召唤', fr: 'Invoque' },
  onDeath: { es: 'al morir', en: 'on death', zh: '（阵亡时）', fr: 'à sa mort' },
  strengthen: { es: 'Fortalecer', en: 'Strengthen', zh: '强化', fr: 'Renforcement' },
  dodge: { es: 'Esquivar', en: 'Dodge', zh: '闪避', fr: 'Esquive' },
  survive: { es: 'Sobrevivir', en: 'Survive', zh: '存活', fr: 'Survie' },
  extraMoney: { es: 'Dinero Extra', en: 'Extra Money', zh: '额外金钱', fr: 'Argent bonus' },
  perKill: { es: 'energía por enemigo derrotado', en: 'energy per defeated enemy', zh: '每击败一个敌人获得的能量', fr: 'énergie par ennemi vaincu' },
} satisfies Record<string, Words>

const traits = (list: string[], locale: Locale) =>
  list.map((trait) => translate(translations, `trait.${trait}` as TranslationKey, locale)).join('/')

/** specs/040 (FR-010). Inmunidades para el detalle de unidad; cadena vacía si no hay ninguna. */
export function describeImmunities(immuneAbilities: ImmunizableAbilityKind[] | undefined, locale: Locale = currentLocale()): string {
  return (immuneAbilities ?? []).map((kind) => W[kind][locale]).join(', ')
}

/** `switch` exhaustivo: ampliar `Ability` sin añadir su texto aquí es un error de compilación (specs/039). */
export function describeAbility(ability: Ability, locale: Locale = currentLocale()): string {
  const w = (key: keyof typeof W) => W[key][locale]
  const pct = (chance: number) => `${Math.round(chance * 100)}%`
  switch (ability.kind) {
    case 'Neutral':
      return `Neutral x${ability.damageMultiplier}`
    case 'TraitTargeting':
      return `${w('strong')} ${traits(ability.targetClassifications, locale)} (x${ability.damageMultiplier})`
    case 'TraitResistance':
      return `${w('resist')} ${traits(ability.targetClassifications, locale)} (x${ability.damageTakenMultiplier})`
    case 'MassiveDamage':
      return `${w('MassiveDamage')} (${pct(ability.chance)}, x${ability.damageMultiplier})`
    case 'TraitKiller':
      return `${w('killerVs')} ${traits(ability.targetClassifications, locale)} (${pct(ability.chance)})`
    case 'Shield':
      return `${w('shield')} (${ability.shieldHp} HP)`
    case 'SummonOnDeath':
      return `${w('summon')} ${ability.count}x ${ability.summonCatId} ${w('onDeath')}`
    case 'Strengthen':
      return `${w('strengthen')} (≤${Math.round(ability.hpThresholdFraction * 100)}% HP, x${ability.damageMultiplier})`
    case 'Dodge':
      return `${w('dodge')} (${pct(ability.chance)})`
    case 'Survive':
      return `${w('survive')} (${pct(ability.chance)})`
    case 'Knockback':
      return `${w('Knockback')} (${pct(ability.chance)}, ${ability.distance})`
    case 'ExtraMoney':
      return `${w('extraMoney')} (+${ability.energyBonus} ${w('perKill')})`
  }
}
