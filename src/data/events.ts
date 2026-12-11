import { getActiveWindow, type EventSchedule, type EventTimeWindow, type Recurrence } from './calendar'
import { LEVELS, type Level } from './levels'
import { resolveModeStage } from './modes/resolveModeStage'

export type { EventTimeWindow, Recurrence }

/** specs/014-banner-evento-especial (FR-001). */
export interface EventBanner extends EventSchedule {
  id: string
  name: string
  /** Misma forma que `Level` (`specs/001`) — no pertenece a `LEVELS` ni a ningún `SagaArc.levelIds` (plan.md Key Design Decision 4). */
  specialStage: Level
  energyCost: number
}

/**
 * Función pura: recibe `nowMs` en vez de leer `Date.now()` internamente (plan.md Key Design Decision 1).
 * Ventanas solapadas se resuelven por `some()` sin fusión de intervalos (FR-010, plan.md Key Design Decision 2).
 */
export function isEventActive(banner: EventBanner, nowMs: number): boolean {
  return getActiveWindow(banner, nowMs) !== undefined
}

/**
 * `spendMissionEnergy`/`startLevel`/`grantLevelRewards` resuelven niveles por id vía `LEVELS.find` — `specialStage`
 * no vive en `LEVELS`, así que este helper une ambas fuentes para que esos flujos funcionen sin más cambios (FR-005/006/007).
 */
export function resolveLevel(levelId: string): Level | undefined {
  return (
    LEVELS.find((level) => level.id === levelId) ??
    EVENT_BANNERS.map((banner) => banner.specialStage).find((stage) => stage.id === levelId) ??
    // specs/066: etapas de modo (reto, torre, arena…), generadas a partir de su id.
    resolveModeStage(levelId)
  )
}

/** `true` si `levelId` es la fase especial de algún evento — usado para excluirla del desbloqueo secuencial (FR-004). */
export function isEventStageId(levelId: string): boolean {
  return EVENT_BANNERS.some((banner) => banner.specialStage.id === levelId)
}

/**
 * specs/017-objetos-de-batalla ("Radar de Tesoro"): catálogo completo de tesoros existentes en el juego, derivado
 * de `LEVELS`/`EVENT_BANNERS` — sin lista separada que pueda desincronizarse al añadir contenido nuevo.
 */
export function getAllTreasureIds(): string[] {
  const levelTreasureIds = LEVELS.map((level) => level.treasureId).filter((id): id is string => !!id)
  const eventTreasureIds = EVENT_BANNERS.map((banner) => banner.specialStage.treasureId).filter((id): id is string => !!id)
  return [...new Set([...levelTreasureIds, ...eventTreasureIds])]
}

const EVENT_ENERGY_COST = 15
/** specs/062: la etapa difícil cuesta más, como las del final de un capítulo. */
const COLOSSUS_ENERGY_COST = 25

/** specs/061: calendario mensual en hora local (Etapas de Fantasía días 1–10, Luna Felina días 15–21). */
export const EVENT_BANNERS: EventBanner[] = [
  {
    id: 'evento-etapas-de-fantasia',
    name: 'Etapas de Fantasía',
    timeWindows: [],
    recurrence: [{ kind: 'monthly', fromDay: 1, toDay: 10 }],
    specialStage: {
      id: 'evento-etapas-de-fantasia-fase-especial',
      name: 'Etapas de Fantasía: Fase Especial',
      playerBaseHp: 1000,
      enemyBaseHp: 800,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 300,
      enemyWave: [
        { catId: 'enemy-comadreja', spawnAtSeconds: 3 },
        { catId: 'enemy-lagarto-solar', spawnAtSeconds: 12 },
        { catId: 'enemy-armadillo', spawnAtSeconds: 25 },
      ],
      energyCost: EVENT_ENERGY_COST,
      region: 'evento-etapas-de-fantasia',
      difficulty: 3,
      treasureId: 'tesoro-evento-etapas-de-fantasia',
      // specs/023-mapa-de-etapas-visual: esquina inferior derecha, no la superior — el panel de detalle
      // (.stage-detail-panel, right:8px/top:8px/width:190px) cubre físicamente la esquina superior derecha
      // mientras está abierto, lo que dejaba este nodo sin poder recibir clics con otro panel ya abierto.
      mapPosition: { x: 90, y: 88 },
    },
    energyCost: EVENT_ENERGY_COST,
  },
  {
    id: 'evento-luna-felina',
    name: 'Noche de Luna Felina',
    timeWindows: [],
    recurrence: [{ kind: 'monthly', fromDay: 15, toDay: 21 }],
    specialStage: {
      id: 'evento-luna-felina-fase-especial',
      name: 'Noche de Luna Felina: Fase Especial',
      playerBaseHp: 1000,
      enemyBaseHp: 1000,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 400,
      enemyWave: [
        { catId: 'enemy-lagarto-solar', spawnAtSeconds: 4 },
        { catId: 'enemy-comadreja', spawnAtSeconds: 10 },
        { catId: 'enemy-comadreja', spawnAtSeconds: 18 },
        { catId: 'enemy-armadillo', spawnAtSeconds: 28 },
      ],
      energyCost: EVENT_ENERGY_COST,
      region: 'evento-luna-felina',
      difficulty: 4,
      treasureId: 'tesoro-evento-luna-felina',
      mapPosition: { x: 90, y: 88 },
    },
    energyCost: EVENT_ENERGY_COST,
  },
  {
    id: 'evento-ruta-de-suministros',
    name: 'Ruta de Suministros',
    timeWindows: [],
    recurrence: [{ kind: 'weekly', days: [2, 4] }],
    specialStage: {
      id: 'evento-ruta-de-suministros-fase-especial',
      name: 'Ruta de Suministros: Fase Especial',
      playerBaseHp: 1000,
      enemyBaseHp: 900,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 200,
      enemyWave: [
        { catId: 'enemy-merodeador', spawnAtSeconds: 3 },
        { catId: 'enemy-rondador', spawnAtSeconds: 9 },
        { catId: 'enemy-escudero', spawnAtSeconds: 16 },
        { catId: 'enemy-turba', spawnAtSeconds: 24 },
      ],
      energyCost: EVENT_ENERGY_COST,
      region: 'evento-ruta-de-suministros',
      difficulty: 3,
      battleItemRewards: [
        { itemId: 'speed-boost', count: 1 },
        { itemId: 'extra-energy', count: 1 },
      ],
      mapPosition: { x: 90, y: 88 },
    },
    energyCost: EVENT_ENERGY_COST,
  },
  {
    id: 'evento-desafio-del-coloso',
    name: 'Desafío del Coloso',
    timeWindows: [],
    recurrence: [{ kind: 'monthly', fromDay: 25, toDay: 28 }],
    specialStage: {
      id: 'evento-desafio-del-coloso-fase-especial',
      name: 'Desafío del Coloso: Fase Especial',
      playerBaseHp: 1000,
      enemyBaseHp: 3200,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 800,
      enemyWave: [
        { catId: 'enemy-behemot-gris', spawnAtSeconds: 5 },
        { catId: 'enemy-turba', spawnAtSeconds: 16 },
        { catId: 'enemy-boxeador', spawnAtSeconds: 30 },
      ],
      energyCost: COLOSSUS_ENERGY_COST,
      region: 'evento-desafio-del-coloso',
      difficulty: 12,
      treasureId: 'tesoro-evento-desafio-del-coloso',
      mapPosition: { x: 90, y: 88 },
    },
    energyCost: COLOSSUS_ENERGY_COST,
  },
  {
    id: 'evento-noche-de-faroles',
    name: 'Noche de Faroles',
    timeWindows: [],
    recurrence: [{ kind: 'yearly', month: 10, fromDay: 25, toDay: 31 }],
    specialStage: {
      id: 'evento-noche-de-faroles-fase-especial',
      name: 'Noche de Faroles: Fase Especial',
      playerBaseHp: 1000,
      enemyBaseHp: 2200,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 500,
      // specs/075: el Calabazón, que al caer deja una Calabacita.
      enemyWave: [
        { catId: 'enemy-calabazon', spawnAtSeconds: 5 },
        { catId: 'enemy-saltarin-alado', spawnAtSeconds: 18 },
        { catId: 'enemy-calabazon', spawnAtSeconds: 30 },
      ],
      energyCost: EVENT_ENERGY_COST,
      region: 'evento-noche-de-faroles',
      difficulty: 8,
      treasureId: 'tesoro-evento-noche-de-faroles',
      mapPosition: { x: 90, y: 88 },
    },
    energyCost: EVENT_ENERGY_COST,
  },
  {
    id: 'evento-festival-de-primavera',
    name: 'Festival de Primavera',
    timeWindows: [],
    recurrence: [{ kind: 'yearly', month: 3, fromDay: 20, toDay: 26 }],
    specialStage: {
      id: 'evento-festival-de-primavera-fase-especial',
      name: 'Festival de Primavera: Fase Especial',
      playerBaseHp: 1000,
      enemyBaseHp: 2200,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 500,
      // specs/075: el Abejorro Polen debilita a quien pica.
      enemyWave: [
        { catId: 'enemy-abejorro-polen', spawnAtSeconds: 5 },
        { catId: 'enemy-carmesi', spawnAtSeconds: 16 },
        { catId: 'enemy-abejorro-polen', spawnAtSeconds: 30 },
      ],
      energyCost: EVENT_ENERGY_COST,
      region: 'evento-festival-de-primavera',
      difficulty: 8,
      treasureId: 'tesoro-evento-festival-de-primavera',
      mapPosition: { x: 90, y: 88 },
    },
    energyCost: EVENT_ENERGY_COST,
  },
  {
    // specs/075 (US3). Navidad: el Muñeco Escarcha congela desde lejos.
    id: 'evento-nieve-de-cascabel',
    name: 'Nieve de Cascabel',
    timeWindows: [],
    recurrence: [{ kind: 'yearly', month: 12, fromDay: 20, toDay: 26 }],
    specialStage: {
      id: 'evento-nieve-de-cascabel-fase-especial',
      name: 'Nieve de Cascabel: Fase Especial',
      playerBaseHp: 1000,
      enemyBaseHp: 2200,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 500,
      enemyWave: [
        { catId: 'enemy-muneco-escarcha', spawnAtSeconds: 5 },
        { catId: 'enemy-turba', spawnAtSeconds: 16 },
        { catId: 'enemy-muneco-escarcha', spawnAtSeconds: 30 },
      ],
      energyCost: EVENT_ENERGY_COST,
      region: 'evento-nieve-de-cascabel',
      difficulty: 8,
      treasureId: 'tesoro-evento-nieve-de-cascabel',
      mapPosition: { x: 90, y: 88 },
    },
    energyCost: EVENT_ENERGY_COST,
  },
]
