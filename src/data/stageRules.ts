/**
 * specs/066 (FR-001). Reglas opcionales de una etapa: restricciones de despliegue, energía, tiempo, fuerza de los
 * enemigos y variantes de modo (equipo fijo, cinta, jefes que se enfurecen). Ausentes = la etapa de siempre.
 * Puras y sin React: las aplican `useGameStore` (despliegue, cañón, inicio) y el motor (tiempo, enemigos, furia).
 */
import type { Cat, RarityType } from './cats'

export interface EnrageRule {
  /** Enemigo que se enfurece. */
  catId: string
  /** Vida (%) por debajo de la cual entra en esta fase. */
  atHpPercent: number
  damageMultiplier: number
  speedMultiplier: number
}

export interface StageRules {
  allowedRarities?: RarityType[]
  /** Coste base máximo de los gatos que se pueden desplegar. */
  maxCost?: number
  /** Gatos propios vivos a la vez. */
  maxDeployed?: number
  /** Cada gato se despliega una sola vez. */
  oncePerCat?: boolean
  noCannon?: boolean
  /** La base del jugador cae al primer golpe. */
  fragileBase?: boolean
  energyRegenMultiplier?: number
  /** Empieza con la energía llena. */
  startEnergyFull?: boolean
  /** Si pasa este tiempo sin ganar, se pierde. */
  timeLimitSeconds?: number
  enemySpeedMultiplier?: number
  /** Sustituye al multiplicador del arco (vida y daño de los enemigos). */
  enemyStrengthMultiplier?: number
  playerDamageMultiplier?: number
  playerHpMultiplier?: number
  playerBaseHpMultiplier?: number
  cannonRechargeMultiplier?: number
  /** Puzles (specs/074): equipo y nivel fijos, sin mejoras del jugador. */
  fixedTeam?: { catIds: string[]; level: number }
  /** Cinta (specs/074): los gatos llegan al azar, sin energía. */
  conveyor?: { catIds: string[]; intervalSeconds: number; maxCards: number }
  /** Jefes por fases (specs/071). */
  enrage?: EnrageRule[]
  /** Supervivencia (specs/070): la puntuación es el tiempo aguantado. */
  survival?: boolean
}

export type DeployBlockReason = 'rarity' | 'cost' | 'once' | 'max'

/** Por qué una regla impide desplegar `cat` ahora, o `null`. */
export function getRuleDeployBlock(rules: StageRules | undefined, cat: Pick<Cat, 'id' | 'cost' | 'rarity'>, deployedCatIds: readonly string[], livePlayerUnits: number): DeployBlockReason | null {
  if (!rules) return null
  if (rules.allowedRarities && !rules.allowedRarities.includes(cat.rarity ?? 'Normal')) return 'rarity'
  if (rules.maxCost !== undefined && cat.cost > rules.maxCost) return 'cost'
  if (rules.oncePerCat && deployedCatIds.includes(cat.id)) return 'once'
  if (rules.maxDeployed !== undefined && livePlayerUnits >= rules.maxDeployed) return 'max'
  return null
}

/** Una línea por regla, para mostrarlas en tarjetas y en la batalla (claves de `translations.ts` + valor). */
export type RuleLine = { key: RuleKey; value?: string }
export type RuleKey =
  | 'rule.rarity'
  | 'rule.maxCost'
  | 'rule.maxDeployed'
  | 'rule.once'
  | 'rule.noCannon'
  | 'rule.fragileBase'
  | 'rule.energy'
  | 'rule.startFull'
  | 'rule.timeLimit'
  | 'rule.enemySpeed'
  | 'rule.enemyStrength'
  | 'rule.playerDamage'
  | 'rule.playerHp'
  | 'rule.fixedTeam'
  | 'rule.conveyor'
  | 'rule.enrage'
  | 'rule.survival'

const pct = (multiplier: number) => `${multiplier >= 1 ? '+' : ''}${Math.round((multiplier - 1) * 100)} %`

export function describeRules(rules: StageRules | undefined): RuleLine[] {
  if (!rules) return []
  const lines: RuleLine[] = []
  if (rules.allowedRarities) lines.push({ key: 'rule.rarity', value: rules.allowedRarities.join(', ') })
  if (rules.maxCost !== undefined) lines.push({ key: 'rule.maxCost', value: String(rules.maxCost) })
  if (rules.maxDeployed !== undefined) lines.push({ key: 'rule.maxDeployed', value: String(rules.maxDeployed) })
  if (rules.oncePerCat) lines.push({ key: 'rule.once' })
  if (rules.noCannon) lines.push({ key: 'rule.noCannon' })
  if (rules.fragileBase) lines.push({ key: 'rule.fragileBase' })
  if (rules.energyRegenMultiplier !== undefined) lines.push({ key: 'rule.energy', value: `×${rules.energyRegenMultiplier}` })
  if (rules.startEnergyFull) lines.push({ key: 'rule.startFull' })
  if (rules.timeLimitSeconds !== undefined) lines.push({ key: 'rule.timeLimit', value: `${rules.timeLimitSeconds} s` })
  if (rules.enemySpeedMultiplier !== undefined) lines.push({ key: 'rule.enemySpeed', value: pct(rules.enemySpeedMultiplier) })
  if (rules.enemyStrengthMultiplier !== undefined) lines.push({ key: 'rule.enemyStrength', value: `×${rules.enemyStrengthMultiplier}` })
  if (rules.playerDamageMultiplier !== undefined) lines.push({ key: 'rule.playerDamage', value: pct(rules.playerDamageMultiplier) })
  if (rules.playerHpMultiplier !== undefined) lines.push({ key: 'rule.playerHp', value: pct(rules.playerHpMultiplier) })
  if (rules.fixedTeam) lines.push({ key: 'rule.fixedTeam' })
  if (rules.conveyor) lines.push({ key: 'rule.conveyor' })
  if (rules.enrage?.length) lines.push({ key: 'rule.enrage' })
  if (rules.survival) lines.push({ key: 'rule.survival' })
  return lines
}

/** Reglas sorteables para el Reto del día (specs/066 US2) y la Arena (specs/070). Cada una, con su peso en puntos. */
export const RULE_POOL: { id: string; rules: StageRules; scoreBonus: number }[] = [
  { id: 'only-normal', rules: { allowedRarities: ['Normal', 'Especial'] }, scoreBonus: 0.3 },
  { id: 'cheap', rules: { maxCost: 150 }, scoreBonus: 0.3 },
  { id: 'max-3', rules: { maxDeployed: 3 }, scoreBonus: 0.25 },
  { id: 'once', rules: { oncePerCat: true }, scoreBonus: 0.35 },
  { id: 'no-cannon', rules: { noCannon: true }, scoreBonus: 0.15 },
  { id: 'fragile', rules: { fragileBase: true }, scoreBonus: 0.5 },
  { id: 'slow-energy', rules: { energyRegenMultiplier: 0.7 }, scoreBonus: 0.3 },
  { id: 'triple-energy', rules: { energyRegenMultiplier: 3 }, scoreBonus: -0.2 },
  { id: 'rush', rules: { timeLimitSeconds: 150 }, scoreBonus: 0.25 },
  { id: 'fast-enemies', rules: { enemySpeedMultiplier: 1.4 }, scoreBonus: 0.3 },
  { id: 'strong-enemies', rules: { enemyStrengthMultiplier: 1.5 }, scoreBonus: 0.4 },
]

/** Une varias reglas; los multiplicadores se multiplican y las listas se cruzan. */
export function mergeRules(...all: (StageRules | undefined)[]): StageRules | undefined {
  const present = all.filter((rules): rules is StageRules => Boolean(rules))
  if (present.length === 0) return undefined
  const out: StageRules = {}
  const mult = (key: 'energyRegenMultiplier' | 'enemySpeedMultiplier' | 'enemyStrengthMultiplier' | 'playerDamageMultiplier' | 'playerHpMultiplier' | 'playerBaseHpMultiplier' | 'cannonRechargeMultiplier') => {
    const values = present.map((rules) => rules[key]).filter((value): value is number => value !== undefined)
    if (values.length) out[key] = Math.round(values.reduce((a, b) => a * b, 1) * 100) / 100
  }
  ;(['energyRegenMultiplier', 'enemySpeedMultiplier', 'enemyStrengthMultiplier', 'playerDamageMultiplier', 'playerHpMultiplier', 'playerBaseHpMultiplier', 'cannonRechargeMultiplier'] as const).forEach(mult)
  for (const rules of present) {
    if (rules.allowedRarities) out.allowedRarities = out.allowedRarities ? out.allowedRarities.filter((r) => rules.allowedRarities!.includes(r)) : rules.allowedRarities
    if (rules.maxCost !== undefined) out.maxCost = Math.min(out.maxCost ?? Infinity, rules.maxCost)
    if (rules.maxDeployed !== undefined) out.maxDeployed = Math.min(out.maxDeployed ?? Infinity, rules.maxDeployed)
    if (rules.timeLimitSeconds !== undefined) out.timeLimitSeconds = Math.min(out.timeLimitSeconds ?? Infinity, rules.timeLimitSeconds)
    out.oncePerCat ||= rules.oncePerCat
    out.noCannon ||= rules.noCannon
    out.fragileBase ||= rules.fragileBase
    out.startEnergyFull ||= rules.startEnergyFull
    out.survival ||= rules.survival
    if (rules.fixedTeam) out.fixedTeam = rules.fixedTeam
    if (rules.conveyor) out.conveyor = rules.conveyor
    if (rules.enrage) out.enrage = [...(out.enrage ?? []), ...rules.enrage]
  }
  for (const key of Object.keys(out) as (keyof StageRules)[]) if (out[key] === undefined || out[key] === false) delete out[key]
  return out
}
