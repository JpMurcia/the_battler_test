export interface SagaArcCompletionRewards {
  unlockCatIds?: string[]
  unlockNextArcId?: string
}

/** specs/012-saga-imperio-de-los-gatos. Un nivel pertenece a lo sumo un arco (plan.md Key Design Decision 1). */
export interface SagaArc {
  id: string
  name: string
  levelIds: string[]
  costMultiplier: number
  enemyStrengthMultiplier: number
  /** Nivel jefe del arco. */
  bossLevelId?: string
  /** specs/020-barrera-de-base (FR-001). `catId` del enemigo jefe dentro de `bossLevelId.enemyWave` — sin `bossLevelId`, no aplica. */
  bossCatId?: string
  completionRewards: SagaArcCompletionRewards
}

/** specs/060 (FR-003). Multiplicador de vida y daño de los enemigos del Capítulo 2, afinado con `tests/unit/balance`. */
export const IMPERIO_CAP2_ENEMY_STRENGTH = 1.5
/** specs/063 (FR-003). Lo mismo para el Capítulo 3. */
export const IMPERIO_CAP3_ENEMY_STRENGTH = 1.8
/** specs/072. Capítulo 4 (verano). */
export const IMPERIO_CAP4_ENEMY_STRENGTH = 1.9
/** specs/075. Archipiélago de Verano, tras el Capítulo 4; sus enemigos ya son más fuertes que los del Capítulo 1. */
export const ARCHIPIELAGO_ENEMY_STRENGTH = 1.7

/** Fixture de bootstrap — valores de diseño provisionales, no balanceados (tasks.md Fase 1). */
export const SAGA_ARCS: SagaArc[] = [
  {
    id: 'arco-1-imperio-de-los-gatos',
    name: 'Imperio de los Gatos — Arco 1',
    levelIds: ['level-1'],
    costMultiplier: 0.8,
    enemyStrengthMultiplier: 0.8,
    // specs/023-mapa-de-etapas-visual (US2/FR-010/FR-011): núcleo original sin recompensa asignada
    // (speed-cat/heavy-cat/armored-cat) + los 4 de specs/015-catalogo-habilidades-combate.
    completionRewards: {
      unlockNextArcId: 'arco-2-imperio-de-los-gatos',
      unlockCatIds: ['speed-cat', 'heavy-cat', 'armored-cat', 'frost-cat', 'weaken-cat', 'slow-cat', 'zombie-ward-cat'],
    },
  },
  {
    id: 'arco-2-imperio-de-los-gatos',
    name: 'Imperio de los Gatos — Arco 2',
    levelIds: ['level-2'],
    costMultiplier: 1,
    enemyStrengthMultiplier: 1,
    // specs/020-barrera-de-base: level-2 es su propio nivel jefe — enemy-armadillo (ya en su enemyWave, specs/078) protege
    // la base enemiga hasta ser derrotado.
    bossLevelId: 'level-2',
    bossCatId: 'enemy-armadillo',
    // specs/023-mapa-de-etapas-visual (US2/FR-010/FR-011): los 2 de specs/016-multigolpe-critico + los 4
    // gatos semilla jugables de specs/022-datos-semilla-flujo-navegacion.
    completionRewards: {
      unlockCatIds: ['triple-strike-cat', 'lucky-cat', 'seed-cat-basic', 'seed-cat-wall', 'seed-cat-ranged', 'seed-cat-titan'],
    },
  },
  /**
   * specs/027-capitulo-1-imperio-gatos (FR-009). Los 48 niveles nuevos del Capítulo 1 — costMultiplier/
   * enemyStrengthMultiplier tomados del manual §8.3 (33% más barato, magnificación 100%). `cat-veterano`
   * se otorga aquí (recompensa de fin de capítulo), no por firstVictoryUnlockCatId de ningún nivel.
   */
  {
    // specs/027-capitulo-1-imperio-gatos (FR-009). Ids generados por el mismo patrón que levels.ts
    // (`imperio-cap1-etapa-{N}`), sin importar IMPERIO_CAP1_LEVELS — evita acoplar sagaArcs.ts a la forma
    // interna del módulo de niveles, mismo criterio de bajo acoplamiento que el resto de SAGA_ARCS (levelIds
    // como arreglo de strings plano). Verificado 1:1 contra IMPERIO_CAP1_LEVELS por tests/unit/data/levels.test.ts.
    id: 'arco-imperio-de-los-gatos-cap1',
    name: 'Imperio de los Gatos — Capítulo 1',
    levelIds: Array.from({ length: 48 }, (_, index) => `imperio-cap1-etapa-${index + 1}`),
    costMultiplier: 0.67,
    enemyStrengthMultiplier: 1,
    bossLevelId: 'imperio-cap1-etapa-48',
    bossCatId: 'enemy-la-mascara',
    completionRewards: { unlockCatIds: ['cat-veterano'] },
  },
  /**
   * specs/060 (FR-003). Capítulo 2: las mismas etapas con enemigos más fuertes (`IMPERIO_CAP2_ENEMY_STRENGTH`) y el
   * mismo descuento de despliegue. Ids por patrón, verificados 1:1 contra IMPERIO_CAP2_LEVELS en levels.test.ts.
   */
  {
    id: 'arco-imperio-de-los-gatos-cap2',
    name: 'Imperio de los Gatos — Capítulo 2',
    levelIds: Array.from({ length: 48 }, (_, index) => `imperio-cap2-etapa-${index + 1}`),
    costMultiplier: 0.67,
    enemyStrengthMultiplier: IMPERIO_CAP2_ENEMY_STRENGTH,
    bossLevelId: 'imperio-cap2-etapa-48',
    bossCatId: 'enemy-la-mascara',
    completionRewards: {},
  },
  /** specs/063 (FR-003). Capítulo 3; completar el Capítulo 2 sube el tope de nivel a 40 (`unitLevels.ts`). */
  {
    id: 'arco-imperio-de-los-gatos-cap3',
    name: 'Imperio de los Gatos — Capítulo 3',
    levelIds: Array.from({ length: 48 }, (_, index) => `imperio-cap3-etapa-${index + 1}`),
    costMultiplier: 0.67,
    enemyStrengthMultiplier: IMPERIO_CAP3_ENEMY_STRENGTH,
    bossLevelId: 'imperio-cap3-etapa-48',
    bossCatId: 'enemy-la-mascara',
    completionRewards: {},
  },
  /** specs/072. Capítulo 4; completar el Capítulo 3 sube el tope de nivel a 50 (`unitLevels.ts`). */
  {
    id: 'arco-imperio-de-los-gatos-cap4',
    name: 'Imperio de los Gatos — Capítulo 4',
    levelIds: Array.from({ length: 48 }, (_, index) => `imperio-cap4-etapa-${index + 1}`),
    costMultiplier: 0.67,
    enemyStrengthMultiplier: IMPERIO_CAP4_ENEMY_STRENGTH,
    bossLevelId: 'imperio-cap4-etapa-48',
    bossCatId: 'enemy-la-mascara',
    completionRewards: {},
  },
  /** specs/075. Archipiélago de Verano: 32 etapas con enemigos propios; el Capitán Ancla protege la base. */
  {
    id: 'arco-archipielago-de-verano',
    name: 'Archipiélago de Verano',
    levelIds: Array.from({ length: 32 }, (_, index) => `archipielago-etapa-${index + 1}`),
    costMultiplier: 0.67,
    enemyStrengthMultiplier: ARCHIPIELAGO_ENEMY_STRENGTH,
    bossLevelId: 'archipielago-etapa-32',
    bossCatId: 'enemy-capitan-ancla',
    completionRewards: {},
  },
]

/** `deployUnit`/`spawnEnemyUnit`/`startLevel` resuelven el arco activo con este helper (FR-004: sin match, `undefined`). */
export function findArcByLevelId(levelId: string | null): SagaArc | undefined {
  if (!levelId) return undefined
  return SAGA_ARCS.find((arc) => arc.levelIds.includes(levelId))
}
