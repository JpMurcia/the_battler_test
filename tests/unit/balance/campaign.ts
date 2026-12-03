import { CATS, type EvolutionStage } from '../../../src/data/cats'
import { IMPERIO_CAP1_LEVELS, type Level } from '../../../src/data/levels'
import { useGameStore } from '../../../src/state/useGameStore'
import { useMetaStore } from '../../../src/state/useMetaStore'

/**
 * specs/051 (FR-012). Simulación reproducible: juega una etapa con las reglas reales (motor y store) y un
 * despliegue automático sencillo. Mide tendencia y muros, no la habilidad de una persona.
 */
export const SEGMENT_SIZE = 8
const STEP = 0.1
const MAX_SECONDS = 900

/** Nivel de las 5 unidades principales por tramo: lo que pagan tres victorias por etapa de los tramos anteriores. El resto, a nivel 1. */
export const SEGMENT_LEVELS = [1, 4, 6, 7, 9, 11]
export const CORE_SIZE = 5
/** Equipo preparado para el jefe (etapa 48): nivel de las mismas 5 unidades. */
export const BOSS_LEVEL = 15

export const stageOf = (level: Level) => IMPERIO_CAP1_LEVELS.indexOf(level) + 1
export const segmentOf = (level: Level) => Math.floor((stageOf(level) - 1) / SEGMENT_SIZE)

/** Iniciales, recompensas de los arcos 1 y 2 (previos) y lo ya ganado en el capítulo. Nada de gacha. */
const ARC_REWARDS = ['basic-cat', 'cat-recluta', 'speed-cat', 'heavy-cat', 'armored-cat', 'seed-cat-wall']

export function referenceTeam(level: Level): string[] {
  const won = IMPERIO_CAP1_LEVELS.slice(0, stageOf(level) - 1).flatMap((l) => (l.firstVictoryUnlockCatId ? [l.firstVictoryUnlockCatId] : []))
  return [...ARC_REWARDS, ...won].slice(-10).concat(['seed-cat-wall', 'cat-recluta']).filter((id, i, all) => all.indexOf(id) === i).slice(-10)
}

export interface StageResult {
  stage: number
  won: boolean
  seconds: number
  baseLeft: number
}

/**
 * Estrategias de despliegue; se queda la mejor. `mixed`: turno rotatorio y relleno barato si faltan bloqueadores.
 * `swarm`: con un enemigo cerca despliega todo lo que pueda, de barato a caro. `core`: solo las 5 principales.
 */
const STRATEGIES = ['mixed', 'swarm', 'core'] as const

export function playStage(level: Level, catLevel = SEGMENT_LEVELS[segmentOf(level)], team = referenceTeam(level)): StageResult {
  let best: StageResult | undefined
  for (const strategy of STRATEGIES) {
    const result = playWith(strategy, level, catLevel, team)
    if (!best || (result.won && (!best.won || result.baseLeft > best.baseLeft))) best = result
  }
  return best!
}

function playWith(strategy: (typeof STRATEGIES)[number], level: Level, catLevel: number, team: string[]): StageResult {
  const score = (id: string) => {
    const cat = CATS.find((c) => c.id === id)!
    return (cat.hp * cat.damage) / cat.attackIntervalSeconds
  }
  const core = [...team].sort((a, b) => score(b) - score(a)).slice(0, CORE_SIZE)
  const ownedCat = (id: string) => {
    const evolutionStage: EvolutionStage = core.includes(id) && catLevel >= 10 && CATS.find((c) => c.id === id)!.evolutions?.second ? 'Second' : 'Base'
    return { level: core.includes(id) ? catLevel : 1, experienceInvested: 0, evolutionStage, plusLevel: 0 }
  }
  useMetaStore.setState({
    ownedCats: Object.fromEntries(team.map((id) => [id, ownedCat(id)])),
    activeTeamCatIds: team,
    baseUpgrades: {},
    recordMissionProgress: () => {},
  })
  const game = useGameStore
  game.getState().startLevel(level.id)
  // Turno rotatorio: se ahorra para la siguiente unidad; con un enemigo cerca y menos de dos aliados, la más barata.
  const cats = (strategy === 'core' ? core : team).map((id) => CATS.find((c) => c.id === id)!).sort((a, b) => a.cost - b.cost)
  let turn = cats.length - 1
  while (game.getState().status === 'InProgress' && game.getState().elapsedSeconds < MAX_SECONDS) {
    const state = game.getState()
    const pressed = state.units.some((u) => u.team === 'Enemy' && u.x < state.laneLength * 0.45)
    const blockers = state.units.filter((u) => u.team === 'Player').length
    if (strategy === 'swarm' && pressed) cats.forEach((cat) => game.getState().deployUnit(cat.id))
    else if (strategy === 'mixed' && pressed && blockers < 2) cats.some((cat) => game.getState().deployUnit(cat.id))
    else
      for (let i = 0; i < cats.length; i += 1) {
        const cat = cats[(turn + i) % cats.length]
        if ((state.deployCooldowns[cat.id] ?? 0) > 0) continue
        if (game.getState().deployUnit(cat.id)) turn = (turn + i + cats.length - 1) % cats.length
        break
      }
    if (pressed && state.specialCannon.rechargeRemaining <= 0) game.getState().activateSpecialCannon()
    game.getState().tick(STEP)
  }
  const end = game.getState()
  return { stage: stageOf(level), won: end.status === 'Victory', seconds: Math.round(end.elapsedSeconds), baseLeft: Math.round((100 * end.playerBase.hp) / end.playerBase.maxHp) }
}

export const waveHp = (level: Level) => level.enemyWave.reduce((sum, { catId }) => sum + CATS.find((c) => c.id === catId)!.hp, 0)
