import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LEVELS } from '../../../src/data/levels'
import { BACKDROPS, getScenePalette, mixHex } from '../../../src/game/lobby/backdrops'
import { PARALLAX_MAX_PX, POKE_DURATION_SECONDS, getBreathPose, getDriftPointer, getParallaxOffset, getPatrolX, getPokePose } from '../../../src/game/lobby/poses'
import { resolveLobby } from '../../../src/screens/lobby/lobbyPreferences'
import { getRankProgress } from '../../../src/screens/lobby/rankProgress'
import { getLobbySagas, stepSaga } from '../../../src/screens/lobby/sagas'
import { formatDuration } from '../../../src/screens/shared/formatDuration'
import { useNow } from '../../../src/screens/shared/useNow'
import { THEMES } from '../../../src/theme/presets'

afterEach(() => {
  vi.useRealTimers()
})

describe('formatDuration', () => {
  it.each([
    [-5, '0:00'],
    [9.2, '0:10'],
    [3599, '59:59'],
    [3600, '1 h 0 min'],
    [86399, '23 h 59 min'],
    [86400, '1 d 0 h'],
    [2_500_000, '28 d 22 h'],
  ])('%s s → %s', (seconds, text) => expect(formatDuration(seconds)).toBe(text))
})

describe('useNow', () => {
  it('avanza cada segundo y limpia su intervalo al desmontar', () => {
    vi.useFakeTimers()
    const { result, unmount } = renderHook(() => useNow())
    const start = result.current
    act(() => vi.advanceTimersByTime(2000))
    expect(result.current).toBe(start + 2000)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('resolveLobby', () => {
  const ctx = { ownedCatIds: ['a', 'b', 'c'], activeTeamCatIds: ['b', 'c'], regionIds: ['r1', 'r2'] }

  it('sin preferencias usa el primer gato del equipo, el primer fondo y la primera saga', () => {
    expect(resolveLobby(undefined, ctx)).toEqual({ mode: 'hero', heroCatId: 'b', backdropId: 'ciudadela', regionId: 'r1' })
  })

  it('respeta preferencias válidas', () => {
    const prefs = { mode: 'diorama', heroCatId: 'c', backdropId: 'cielo', regionId: 'r2' } as const
    expect(resolveLobby(prefs, ctx)).toEqual(prefs)
  })

  it('descarta valores caducados', () => {
    const prefs = { mode: 'x' as 'hero', heroCatId: 'zz', backdropId: 'zz', regionId: 'zz' }
    expect(resolveLobby(prefs, ctx)).toEqual(resolveLobby(undefined, ctx))
  })

  it('equipo con gatos no obtenidos o vacío cae en el primero obtenido; sin gatos, ninguno', () => {
    expect(resolveLobby(undefined, { ...ctx, activeTeamCatIds: ['zz'] }).heroCatId).toBe('a')
    expect(resolveLobby(undefined, { ...ctx, ownedCatIds: [] }).heroCatId).toBeUndefined()
  })
})

describe('sagas', () => {
  const sagas = getLobbySagas(LEVELS)

  it('una por región, con nombre propio y personajes dibujables', () => {
    expect(sagas.map(({ id }) => id)).toEqual([...new Set(LEVELS.map(({ region }) => region))])
    for (const saga of sagas) {
      expect(saga.name).not.toBe(saga.id)
      expect(saga.castCatIds.length).toBeGreaterThan(0)
      expect(saga.castCatIds.length).toBeLessThanOrEqual(3)
    }
  })

  it('stepSaga da la vuelta en ambos sentidos y se queda con una sola', () => {
    const [first, ...rest] = sagas
    const last = rest[rest.length - 1]
    expect(stepSaga(sagas, first.id, -1)).toBe(last.id)
    expect(stepSaga(sagas, last.id, 1)).toBe(first.id)
    expect(stepSaga([first], first.id, 1)).toBe(first.id)
  })
})

describe('getRankProgress', () => {
  it('mide el tramo actual y queda completo tras el último umbral', () => {
    expect(getRankProgress(0)).toEqual({ fraction: 0, next: 3 })
    expect(getRankProgress(4)).toEqual({ fraction: 0.5, next: 5 })
    expect(getRankProgress(10)).toEqual({ fraction: 1, next: null })
  })
})

describe('poses', () => {
  it('parallax acotado, proporcional a la profundidad y nulo con movimiento reducido', () => {
    expect(getParallaxOffset({ x: 5, y: 0 }, 1, false).x).toBe(-PARALLAX_MAX_PX)
    expect(getParallaxOffset({ x: 1, y: 0 }, 0.5, false).x).toBe(-PARALLAX_MAX_PX / 2)
    expect(getParallaxOffset({ x: 1, y: 1 }, 1, true)).toEqual({ x: 0, y: 0 })
    const drift = getDriftPointer(123)
    expect(Math.max(Math.abs(drift.x), Math.abs(drift.y))).toBeLessThanOrEqual(1)
  })

  it('respiración y saludo son reposo con movimiento reducido y fuera de su duración', () => {
    const rest = { offsetY: 0, scaleX: 1, scaleY: 1 }
    expect(getBreathPose(3, true)).toEqual(rest)
    expect(getBreathPose(0.7, false)).not.toEqual(rest)
    expect(getPokePose(0.2, true)).toEqual(rest)
    expect(getPokePose(Infinity, false)).toEqual(rest)
    expect(getPokePose(POKE_DURATION_SECONDS / 2, false).offsetY).toBeLessThan(0)
  })

  it('la patrulla se reparte, da la vuelta y se queda quieta con movimiento reducido', () => {
    expect(getPatrolX(0, 0, 4, false)).not.toBe(getPatrolX(0, 1, 4, false))
    expect(getPatrolX(1000, 3, 4, false)).toBeLessThan(1)
    expect(getPatrolX(1000, 3, 4, true)).toBe(getPatrolX(0, 3, 4, true))
  })
})

describe('fondos', () => {
  it('tres fondos con capas de profundidad creciente y formas válidas', () => {
    expect(new Set(BACKDROPS.map(({ id }) => id)).size).toBe(3)
    for (const { layers } of BACKDROPS) {
      expect(layers.length).toBeGreaterThanOrEqual(3)
      expect(layers.map(({ depth }) => depth)).toEqual([...layers.map(({ depth }) => depth)].sort((a, b) => a - b))
      for (const shape of layers.flatMap(({ shapes }) => shapes)) {
        expect(shape.at.every(Number.isFinite)).toBe(true)
        if (shape.kind === 'poly') expect(shape.at.length % 2 === 0 && shape.at.length >= 6).toBe(true)
        else expect(shape.at.length).toBe(shape.kind === 'circle' ? 3 : 4)
      }
    }
  })

  it('cada tema da una paleta válida y las capas no se confunden entre sí', () => {
    for (const theme of THEMES) {
      const palette = getScenePalette(theme)
      expect(Object.values(palette).every(Number.isFinite), theme.id).toBe(true)
      expect(new Set([palette.far, palette.mid, palette.near]).size, theme.id).toBe(3)
    }
    expect(mixHex('#000000', '#ffffff', 1)).toBe(0xffffff)
  })
})
