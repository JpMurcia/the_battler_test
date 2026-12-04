import { describe, expect, it } from 'vitest'
import { markStep, resolveFirstSteps, RESTARTED_TUTORIAL, shouldShowBattleTips, shouldShowGuide } from '../../../src/tutorial/firstSteps'

const fresh = { tutorial: { done: [] }, completedLevelCount: 0, highestCatLevel: 1 }

describe('specs/058 — primeros pasos', () => {
  it('una partida nueva empieza con los tres pasos pendientes', () => {
    expect(resolveFirstSteps(fresh).map((step) => step.done)).toEqual([false, false, false])
    expect(shouldShowGuide(fresh)).toBe(true)
    expect(shouldShowBattleTips(fresh)).toBe(true)
  })

  it('ganar y mejorar se derivan del estado; la Cápsula se marca', () => {
    const steps = resolveFirstSteps({ tutorial: markStep(fresh.tutorial, 'capsule'), completedLevelCount: 2, highestCatLevel: 3 })
    expect(steps.every((step) => step.done)).toBe(true)
  })

  it('marcar dos veces no duplica', () => {
    const once = markStep({ done: [] }, 'capsule')
    expect(markStep(once, 'capsule')).toEqual({ done: ['capsule'] })
  })

  it('una partida anterior a la 058 con progreso no ve guía ni consejos', () => {
    const veteran = { tutorial: undefined, completedLevelCount: 5, highestCatLevel: 10 }
    expect(shouldShowGuide(veteran)).toBe(false)
    expect(shouldShowBattleTips(veteran)).toBe(false)
  })

  it('una partida anterior sin ninguna etapa ganada sí la ve', () => {
    expect(shouldShowGuide({ tutorial: undefined, completedLevelCount: 0, highestCatLevel: 1 })).toBe(true)
  })

  it('ocultar la guía y ver los consejos los apaga; repetir la guía los vuelve a encender', () => {
    const seen = { ...fresh, tutorial: { done: [], hidden: true, battleTipsSeen: true } }
    expect(shouldShowGuide(seen)).toBe(false)
    expect(shouldShowBattleTips(seen)).toBe(false)
    const again = { ...seen, completedLevelCount: 9, tutorial: RESTARTED_TUTORIAL }
    expect(shouldShowGuide(again)).toBe(true)
    expect(shouldShowBattleTips(again)).toBe(true)
  })
})
