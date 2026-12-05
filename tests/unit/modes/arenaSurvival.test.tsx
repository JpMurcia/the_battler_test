import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { resolveLevel } from '../../../src/data/events'
import { LEVELS } from '../../../src/data/levels'
import { arenaMultiplier, arenaScore, arenaStageId, parseArenaRules } from '../../../src/data/modes/arena'
import { SURVIVAL_ID, survivalWave } from '../../../src/data/modes/survival'
import { createPlayer } from '../../../src/players/playerRegistry'
import { readRanking } from '../../../src/players/rankings'
import { grantVictory, recordDefeat } from '../../../src/state/battleRewards'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { ChallengesScreen } from '../../../src/screens/challenges/ChallengesScreen'

beforeEach(async () => {
  localStorage.clear()
  createPlayer('Ana', 'basic-cat')
  await db.delete()
  await db.open()
  await ensureDefaultProfile()
  await useMetaStore.getState().hydrate()
  useMetaStore.setState({ completedLevelIds: LEVELS.slice(0, 3).map(({ id }) => id) })
})

describe('specs/070 — Arena', () => {
  it('más riesgos, más puntos; mejor vida y rapidez, más puntos', () => {
    expect(arenaMultiplier([])).toBe(1)
    expect(arenaMultiplier(['no-cannon', 'rush'])).toBeGreaterThan(1)
    expect(arenaScore(['no-cannon'], 60, 1)).toBeGreaterThan(arenaScore([], 60, 1))
    expect(arenaScore([], 60, 1)).toBeGreaterThan(arenaScore([], 200, 0.2))
    expect(parseArenaRules('no-cannon+inventada')).toEqual(['no-cannon'])
  })

  it('la etapa lleva las reglas elegidas y el id no depende del orden', () => {
    expect(arenaStageId('2026-11-30', ['rush', 'no-cannon'])).toBe(arenaStageId('2026-11-30', ['no-cannon', 'rush']))
    expect(resolveLevel(arenaStageId('2026-11-30', ['no-cannon']))?.rules?.noCannon).toBe(true)
  })

  it('ganar guarda el récord semanal y entra en el ranking del dispositivo', () => {
    const id = arenaStageId('2026-11-30', ['no-cannon'])
    const summary = grantVictory(id, { elapsedSeconds: 90, playerBase: { hp: 800, maxHp: 1000 } })
    expect(summary.notes.map(({ key }) => key)).toEqual(['mode.arena.score', 'mode.record', 'mode.board.die'])
    expect(useMetaStore.getState().modes.arena?.weekKey).toBe('2026-11-30')
    expect(readRanking('arena', '2026-11-30')).toMatchObject([{ name: 'Ana', isMe: true }])
  })
})

describe('specs/070 — Supervivencia', () => {
  it('oleada larga, cada vez más densa; base enemiga irrompible', () => {
    const wave = survivalWave()
    expect(wave.length).toBeGreaterThan(300)
    const early = wave.filter(({ spawnAtSeconds }) => spawnAtSeconds < 60).length
    const late = wave.filter(({ spawnAtSeconds }) => spawnAtSeconds >= 600 && spawnAtSeconds < 660).length
    expect(late).toBeGreaterThan(early)
    expect(resolveLevel(SURVIVAL_ID)?.rules?.survival).toBe(true)
  })

  it('perder guarda el tiempo, paga por segundo y actualiza el ranking', () => {
    const before = useMetaStore.getState().currency
    const summary = recordDefeat(SURVIVAL_ID, { elapsedSeconds: 125.7, playerBase: { hp: 0, maxHp: 1000 } })!
    expect(summary.notes[0]).toEqual({ key: 'mode.survival.time', value: '2:05' })
    expect(useMetaStore.getState().modes.survivalBest).toBe(125)
    expect(useMetaStore.getState().currency - before).toBe(375)
    expect(readRanking('survival')[0].score).toBe(125)
  })

  it('el apartado muestra el récord y el ranking', () => {
    recordDefeat(SURVIVAL_ID, { elapsedSeconds: 61, playerBase: { hp: 0, maxHp: 1 } })
    render(<ChallengesScreen onNavigate={vi.fn()} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Supervivencia' }))
    expect(screen.getAllByText('1:01').length).toBeGreaterThanOrEqual(2)
  })
})
