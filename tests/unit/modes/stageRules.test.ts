import { describe, expect, it } from 'vitest'
import { describeRules, getRuleDeployBlock, mergeRules, RULE_POOL } from '../../../src/data/stageRules'
import { buildDailyStage, dailyStageId } from '../../../src/data/modes/dailyChallenge'
import { isModeStageId, modeStageId, parseModeStageId } from '../../../src/data/modes/modeIds'
import { resolveLevel } from '../../../src/data/events'
import { formatClock } from '../../../src/state/modeHandlers'

const cat = { id: 'a', cost: 300, rarity: 'Normal' as const }

describe('specs/066 — reglas de etapa', () => {
  it('sin reglas no bloquea nada', () => {
    expect(getRuleDeployBlock(undefined, cat, [], 99)).toBeNull()
    expect(describeRules(undefined)).toEqual([])
  })

  it('bloquea por rareza, coste, una vez y máximo en el campo', () => {
    expect(getRuleDeployBlock({ allowedRarities: ['Raro'] }, cat, [], 0)).toBe('rarity')
    expect(getRuleDeployBlock({ maxCost: 200 }, cat, [], 0)).toBe('cost')
    expect(getRuleDeployBlock({ oncePerCat: true }, cat, ['a'], 0)).toBe('once')
    expect(getRuleDeployBlock({ maxDeployed: 3 }, cat, [], 3)).toBe('max')
    expect(getRuleDeployBlock({ maxDeployed: 3, maxCost: 300, allowedRarities: ['Normal'] }, cat, [], 2)).toBeNull()
  })

  it('combina multiplicadores y describe cada regla', () => {
    const merged = mergeRules({ enemyStrengthMultiplier: 1.5 }, { enemyStrengthMultiplier: 1.2, noCannon: true })
    expect(merged?.enemyStrengthMultiplier).toBe(1.8)
    expect(merged?.noCannon).toBe(true)
    expect(describeRules(merged).map(({ key }) => key)).toEqual(['rule.noCannon', 'rule.enemyStrength'])
  })

  it('cada regla del sorteo se describe', () => {
    for (const { rules } of RULE_POOL) expect(describeRules(rules).length).toBeGreaterThan(0)
  })
})

describe('specs/066 — Reto del día', () => {
  it('ids de modo', () => {
    const id = modeStageId('reto', '2026-12-05')
    expect(isModeStageId(id)).toBe(true)
    expect(parseModeStageId(id)).toEqual({ kind: 'reto', args: ['2026-12-05'] })
    expect(isModeStageId('level-1')).toBe(false)
  })

  it('el mismo día da la misma etapa y dos reglas; otro día puede cambiar', () => {
    const a = buildDailyStage('2026-12-05')!
    const b = buildDailyStage('2026-12-05')!
    expect(a).toEqual(b)
    expect(a.currencyReward).toBe(0)
    expect(describeRules(a.rules).length).toBeGreaterThanOrEqual(2)
    const days = new Set(Array.from({ length: 10 }, (_, day) => JSON.stringify(buildDailyStage(`2026-12-${String(day + 1).padStart(2, '0')}`)?.rules)))
    expect(days.size).toBeGreaterThan(1)
  })

  it('resolveLevel encuentra la etapa del día', () => {
    const id = dailyStageId(new Date(2026, 11, 5, 12).getTime())
    expect(resolveLevel(id)?.region).toBe('retos')
  })

  it('formatClock', () => {
    expect(formatClock(125)).toBe('2:05')
  })
})
