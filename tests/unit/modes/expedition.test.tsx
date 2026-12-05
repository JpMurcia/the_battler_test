import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { resolveLevel } from '../../../src/data/events'
import { LEVELS } from '../../../src/data/levels'
import { blessingOffer, EXPEDITION_STAGES, expeditionStageId } from '../../../src/data/modes/expedition'
import { grantVictory, recordDefeat } from '../../../src/state/battleRewards'
import { isModeLocked } from '../../../src/state/modeHandlers'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { ChallengesScreen } from '../../../src/screens/challenges/ChallengesScreen'

const end = { elapsedSeconds: 60, playerBase: { hp: 1, maxHp: 1 } }

beforeEach(async () => {
  await db.delete()
  await db.open()
  await ensureDefaultProfile()
  await useMetaStore.getState().hydrate()
  useMetaStore.setState({ completedLevelIds: LEVELS.slice(0, 3).map(({ id }) => id) })
})

const start = () => useMetaStore.getState().updateModes({ expedition: { seed: 42, stage: 0, blessingIds: [], offer: null } })

describe('specs/073 — Travesía', () => {
  it('etapas cada vez más fuertes; las bendiciones van en la etapa', () => {
    const first = resolveLevel(expeditionStageId({ seed: 42, stage: 0, blessingIds: [] }))!
    const last = resolveLevel(expeditionStageId({ seed: 42, stage: 7, blessingIds: ['claws'] }))!
    expect(last.rules!.enemyStrengthMultiplier!).toBeGreaterThan(first.rules!.enemyStrengthMultiplier!)
    expect(last.rules!.playerDamageMultiplier).toBe(1.2)
    expect(first.energyCost).toBeGreaterThan(0)
    expect(last.energyCost).toBe(0)
    const offer = blessingOffer({ seed: 42, stage: 1, blessingIds: ['claws'] })
    expect(offer).toHaveLength(3)
    expect(offer).not.toContain('claws')
  })

  it('solo se juega la etapa en curso; ganar ofrece bendiciones y perder termina', () => {
    const stage0 = expeditionStageId({ seed: 42, stage: 0, blessingIds: [] })
    expect(isModeLocked(stage0)).toBe(true)
    start()
    expect(isModeLocked(stage0)).toBe(false)
    expect(grantVictory(stage0, end).notes.map(({ key }) => key)).toEqual(['mode.exp.cleared', 'mode.exp.choose', 'mode.board.die'])
    const run = useMetaStore.getState().modes.expedition!
    expect(run.stage).toBe(1)
    expect(run.offer).toHaveLength(3)
    const stage1 = expeditionStageId({ ...run, blessingIds: [run.offer![0]] })
    expect(isModeLocked(stage1)).toBe(true)
    useMetaStore.getState().updateModes({ expedition: { ...run, blessingIds: [run.offer![0]], offer: null } })
    expect(isModeLocked(stage1)).toBe(false)
    expect(recordDefeat(stage1, end)!.notes[0]).toEqual({ key: 'mode.exp.over', value: `1/${EXPEDITION_STAGES}` })
    expect(useMetaStore.getState().modes.expedition).toBeNull()
    expect(useMetaStore.getState().modes.expeditionBest).toBe(1)
  })

  it('la última etapa da el gran premio y cierra la travesía', () => {
    useMetaStore.getState().updateModes({ expedition: { seed: 42, stage: 7, blessingIds: [], offer: null } })
    const before = useMetaStore.getState().gachaCurrency
    expect(grantVictory(expeditionStageId({ seed: 42, stage: 7, blessingIds: [] }), end).notes[0].key).toBe('mode.exp.done')
    expect(useMetaStore.getState().gachaCurrency - before).toBe(150)
    expect(useMetaStore.getState().modes.expedition).toBeNull()
  })

  it('el apartado empieza, ofrece y elige', () => {
    render(<ChallengesScreen onNavigate={vi.fn()} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Travesía' }))
    fireEvent.click(screen.getByRole('button', { name: /Empezar travesía/ }))
    expect(screen.getByRole('heading', { name: 'Etapa 1' })).toBeInTheDocument()
  })
})
