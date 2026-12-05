/**
 * specs/066 (FR-005). Qué hace cada modo al entrar, al ganar, al perder y qué etapa sigue. Los modos de las
 * specs 067–074 añaden su manejador aquí; la campaña y los eventos no pasan por este archivo.
 */
import { CHALLENGES_UNLOCK_STAGES, DAILY_REWARD } from '../data/modes/dailyChallenge'
import { parseModeStageId, type ModeKind } from '../data/modes/modeIds'
import { localDateKey } from '../data/modes/progress'
import { parseStarArgs, starReward, starStageId } from '../data/modes/stars'
import { LEVELS } from '../data/levels'
import { TOWER_FLOORS, towerReward, towerStageId } from '../data/modes/tower'
import { arenaScore, parseArenaRules } from '../data/modes/arena'
import { SURVIVAL_COINS_PER_SECOND } from '../data/modes/survival'
import { submitScore } from '../players/rankings'
import { CONVEYOR_REWARD, CONVEYOR_STAGES, conveyorStageId, PUZZLE_COUNT, puzzleStageId, puzzleStars } from '../data/modes/minigames'
import { blessingOffer, EXPEDITION_STAGES, expeditionReward, parseExpeditionArgs } from '../data/modes/expedition'
import type { TranslationKey } from '../i18n/translations'
import { useMetaStore } from './useMetaStore'

type Meta = ReturnType<typeof useMetaStore.getState>

/** Una línea extra para el resultado (p. ej. «Récord: 3:20»). */
export interface ModeNote {
  key: TranslationKey
  value?: string
}

export interface BattleEnd {
  elapsedSeconds: number
  playerBase: { hp: number; maxHp: number }
}

export interface ModeHandler {
  /** `true` si todavía no se puede entrar. */
  locked?: (args: string[], meta: Meta, nowMs: number) => boolean
  /** Etapa que ofrece «Siguiente» tras ganar. */
  next?: (args: string[], meta: Meta) => string | null
  /** Premios y progreso al ganar; devuelve notas para el resultado. */
  onVictory?: (args: string[], meta: Meta, end: BattleEnd, nowMs: number) => ModeNote[]
  /** Progreso al perder (récords de Supervivencia, fin de Expedición…). */
  onDefeat?: (args: string[], meta: Meta, end: BattleEnd, nowMs: number) => ModeNote[]
}

const modeIdOf = (kind: ModeKind, args: string[]) => [`modo:${kind}`, ...args].join(':')

export const campaignWins = (meta: Meta) => meta.completedLevelIds.length

/** specs/073: la etapa pedida es la de la Travesía en curso (misma semilla, etapa y bendiciones). */
const isCurrentRun = (args: string[], meta: Meta) => {
  const run = parseExpeditionArgs(args)
  const current = meta.modes.expedition
  return Boolean(run && current && !current.offer && current.seed === run.seed && current.stage === run.stage && current.blessingIds.join('+') === run.blessingIds.join('+'))
}

const HANDLERS: Partial<Record<ModeKind, ModeHandler>> = {
  reto: {
    locked: (_args, meta) => campaignWins(meta) < CHALLENGES_UNLOCK_STAGES,
    onVictory: ([dateKey], meta) => {
      if (meta.modes.dailyDone.includes(dateKey)) return [{ key: 'mode.alreadyDone' }]
      meta.grantRewards(DAILY_REWARD)
      meta.updateModes((modes) => ({ dailyDone: [...modes.dailyDone, dateKey].slice(-14) }))
      return [{ key: 'mode.dailyDone' }]
    },
  },
  // specs/067: ★2 pide la etapa ganada; ★3, la ★2.
  estrella: {
    locked: (args, meta) => {
      const parsed = parseStarArgs(args)
      if (!parsed) return true
      const { base, star } = parsed
      return star === 2 ? !meta.completedLevelIds.includes(base.id) : (meta.modes.stars[base.id] ?? 0) < 2
    },
    next: (args, meta) => {
      const parsed = parseStarArgs(args)
      if (!parsed) return null
      if (parsed.star === 2) return starStageId(parsed.base.id, 3)
      const following = LEVELS[LEVELS.indexOf(parsed.base) + 1]
      return following && following.region === parsed.base.region && meta.completedLevelIds.includes(following.id) ? starStageId(following.id, 2) : null
    },
    onVictory: (args, meta) => {
      const parsed = parseStarArgs(args)
      if (!parsed) return []
      const { base, star } = parsed
      if ((meta.modes.stars[base.id] ?? 0) >= star) return [{ key: 'mode.noReward' }]
      meta.grantRewards(starReward(base, star))
      meta.updateModes((modes) => ({ stars: { ...modes.stars, [base.id]: star } }))
      return [{ key: 'mode.star.new', value: '★'.repeat(star) }]
    },
  },
  // specs/068: cada piso pide el anterior.
  torre: {
    locked: ([raw], meta) => campaignWins(meta) < CHALLENGES_UNLOCK_STAGES || Number(raw) > meta.modes.towerFloor + 1,
    next: ([raw]) => (Number(raw) < TOWER_FLOORS ? towerStageId(Number(raw) + 1) : null),
    onVictory: ([raw], meta) => {
      const floor = Number(raw)
      if (floor <= meta.modes.towerFloor) return [{ key: 'mode.noReward' }]
      meta.grantRewards(towerReward(floor))
      meta.updateModes({ towerFloor: floor })
      return [{ key: 'mode.tower.cleared', value: String(floor) }]
    },
  },
  // specs/070: puntos por modificadores, vida de base y rapidez; récord semanal y ranking del dispositivo.
  arena: {
    locked: (_args, meta) => campaignWins(meta) < CHALLENGES_UNLOCK_STAGES,
    onVictory: ([weekKey, raw], meta, end) => {
      const score = arenaScore(parseArenaRules(raw), end.elapsedSeconds, end.playerBase.hp / Math.max(1, end.playerBase.maxHp))
      const best = meta.modes.arena?.weekKey === weekKey ? meta.modes.arena.best : 0
      meta.grantRewards({ currency: Math.round(score / 10) })
      submitScore('arena', score, weekKey)
      if (score > best) meta.updateModes({ arena: { weekKey, best: score } })
      return [{ key: 'mode.arena.score', value: String(score) }, ...(score > best ? [{ key: 'mode.record' as const }] : [])]
    },
  },
  // specs/073: Travesía.
  expedicion: {
    locked: (args, meta) => campaignWins(meta) < CHALLENGES_UNLOCK_STAGES || !isCurrentRun(args, meta),
    onVictory: (args, meta) => {
      const run = parseExpeditionArgs(args)
      const current = meta.modes.expedition
      if (!run || !current || !isCurrentRun(args, meta)) return [{ key: 'mode.noReward' }]
      meta.grantRewards(expeditionReward(run.stage))
      const cleared = run.stage + 1
      if (cleared >= EXPEDITION_STAGES) {
        meta.updateModes({ expedition: null, expeditionBest: EXPEDITION_STAGES })
        return [{ key: 'mode.exp.done' }]
      }
      meta.updateModes((modes) => ({
        expedition: { ...current, stage: cleared, offer: blessingOffer({ ...current, stage: cleared }) },
        expeditionBest: Math.max(modes.expeditionBest, cleared),
      }))
      return [{ key: 'mode.exp.cleared', value: `${cleared}/${EXPEDITION_STAGES}` }, { key: 'mode.exp.choose' }]
    },
    onDefeat: (args, meta) => {
      if (!isCurrentRun(args, meta)) return []
      const reached = meta.modes.expedition?.stage ?? 0
      meta.updateModes({ expedition: null })
      return [{ key: 'mode.exp.over', value: `${reached}/${EXPEDITION_STAGES}` }]
    },
  },
  // specs/074: Cinta, etapas en orden.
  cinta: {
    locked: ([raw], meta) => campaignWins(meta) < CHALLENGES_UNLOCK_STAGES || Number(raw) > meta.modes.conveyorCleared.length + 1,
    next: ([raw]) => (Number(raw) < CONVEYOR_STAGES ? conveyorStageId(Number(raw) + 1) : null),
    onVictory: (args, meta) => {
      const id = modeIdOf('cinta', args)
      if (meta.modes.conveyorCleared.includes(id)) return [{ key: 'mode.noReward' }]
      meta.grantRewards(CONVEYOR_REWARD)
      meta.updateModes((modes) => ({ conveyorCleared: [...modes.conveyorCleared, id] }))
      return [{ key: 'mode.conveyor.cleared' }]
    },
  },
  // specs/074: Puzles, 1–3 estrellas según la base que quede; cada uno pide el anterior.
  puzle: {
    locked: ([raw], meta) => campaignWins(meta) < CHALLENGES_UNLOCK_STAGES || (Number(raw) > 1 && !meta.modes.puzzleStars[puzzleStageId(Number(raw) - 1)]),
    next: ([raw]) => (Number(raw) < PUZZLE_COUNT ? puzzleStageId(Number(raw) + 1) : null),
    onVictory: (args, meta, end) => {
      const id = modeIdOf('puzle', args)
      const stars = puzzleStars(end.playerBase.hp / Math.max(1, end.playerBase.maxHp))
      const previous = meta.modes.puzzleStars[id] ?? 0
      if (stars > previous) {
        meta.grantRewards({ currency: 100 * (stars - previous), np: stars === 3 ? 1 : 0 })
        meta.updateModes((modes) => ({ puzzleStars: { ...modes.puzzleStars, [id]: stars } }))
      }
      return [{ key: 'mode.puzzle.stars', value: '★'.repeat(stars) }]
    },
  },
  supervivencia: {
    locked: (_args, meta) => campaignWins(meta) < CHALLENGES_UNLOCK_STAGES,
    onDefeat: (_args, meta, end) => {
      const seconds = Math.floor(end.elapsedSeconds)
      const record = seconds > meta.modes.survivalBest
      meta.grantRewards({ currency: seconds * SURVIVAL_COINS_PER_SECOND })
      submitScore('survival', seconds)
      if (record) meta.updateModes({ survivalBest: seconds })
      return [{ key: 'mode.survival.time', value: formatClock(seconds) }, ...(record ? [{ key: 'mode.record' as const }] : [])]
    },
  },
}

export function registerModeHandler(kind: ModeKind, handler: ModeHandler): void {
  HANDLERS[kind] = handler
}

const handlerOf = (levelId: string | null | undefined) => {
  const parsed = parseModeStageId(levelId)
  return parsed ? { handler: HANDLERS[parsed.kind], args: parsed.args } : null
}

export function isModeLocked(levelId: string, nowMs = Date.now()): boolean {
  const found = handlerOf(levelId)
  return Boolean(found?.handler?.locked?.(found.args, useMetaStore.getState(), nowMs))
}

export function nextModeStageId(levelId: string | null): string | null {
  const found = handlerOf(levelId)
  return found?.handler?.next?.(found.args, useMetaStore.getState()) ?? null
}

export function grantModeVictory(levelId: string | null, end: BattleEnd, nowMs = Date.now()): ModeNote[] {
  const found = handlerOf(levelId)
  return found?.handler?.onVictory?.(found.args, useMetaStore.getState(), end, nowMs) ?? []
}

export function recordModeDefeat(levelId: string | null, end: BattleEnd, nowMs = Date.now()): ModeNote[] {
  const found = handlerOf(levelId)
  return found?.handler?.onDefeat?.(found.args, useMetaStore.getState(), end, nowMs) ?? []
}

/** Formato m:ss para tiempos de modo. */
export const formatClock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

export { localDateKey }
