import type { StageRules } from './stageRules'

export interface EnemyWaveEntry {
  catId: string
  spawnAtSeconds: number
}

/** specs/012-saga-imperio-de-los-gatos (US2). `reinforcementWave[].spawnAtSeconds` es relativo al instante en que el umbral se dispara. */
export interface BaseHpTrigger {
  thresholdPercent: number
  reinforcementWave: EnemyWaveEntry[]
}

export interface Level {
  /** specs/066. Reglas de la etapa; ausente = la etapa de siempre. */
  rules?: StageRules
  id: string
  name: string
  playerBaseHp: number
  enemyBaseHp: number
  maxEnergy: number
  energyRegenPerSecond: number
  currencyReward: number
  enemyWave: EnemyWaveEntry[]
  /** Costo en energía de misión (specs/007-energia-mision-dificultad), distinto de `energyRegenPerSecond` (energía de batalla). */
  energyCost: number
  region: string
  /** No decreciente entre niveles consecutivos de la misma `region` (FR-008). */
  difficulty: number
  /** specs/012 US2. Ausente = sin oleadas de refuerzo (comportamiento previo). */
  baseHpTriggers?: BaseHpTrigger[]
  /** specs/012 US3. Ausente = sin límite de enemigos vivos simultáneos (comportamiento previo). */
  maxSimultaneousEnemies?: number
  /** specs/012 US4. Ausente = sin tesoro otorgado al ganar. */
  treasureId?: string
  /** specs/012 US4. Ausente = sin desbloqueo de gato de primera victoria. */
  firstVictoryUnlockCatId?: string
  /** specs/012 US7. Ausente = "Brote Zombi" no disponible para este nivel (FR-013). */
  zombieWave?: EnemyWaveEntry[]
  /** specs/013-escalado-capitulos-sets-tesoros (US2). Ausente para un arco = usa `energyCost` (FR-003). */
  energyCostByArc?: Record<string, number>
  /** specs/013-escalado-capitulos-sets-tesoros (US3). Ausente = usa 400, el valor ya vigente hoy (FR-005). */
  laneLength?: number
  /** specs/017-objetos-de-batalla (US3/FR-003). Ausente = sin objetos de batalla otorgados al ganar. */
  battleItemRewards?: { itemId: string; count: number }[]
  /** specs/066: descuento de despliegue de una etapa de modo (el del arco de su etapa base). Ausente = el del arco o 1. */
  costMultiplier?: number
  /** specs/023-mapa-de-etapas-visual (FR-001). Porcentaje 0-100 de posición del nodo dentro del área del mapa. */
  mapPosition: { x: number; y: number }
}

/** Fixture de bootstrap — valores de diseño provisionales, no balanceados (tasks.md Fase 1 / specs/002-motor-de-combate). */
export const LEVELS: Level[] = [
  {
    id: 'level-1',
    name: 'Nivel 1',
    playerBaseHp: 1000,
    enemyBaseHp: 1000,
    maxEnergy: 100,
    energyRegenPerSecond: 5,
    currencyReward: 100,
    enemyWave: [
      { catId: 'enemy-chucho', spawnAtSeconds: 5 },
      { catId: 'enemy-comadreja', spawnAtSeconds: 15 },
      { catId: 'enemy-tortuga-muralla', spawnAtSeconds: 30 },
    ],
    energyCost: 20,
    region: 'imperio-de-los-gatos',
    difficulty: 1,
    mapPosition: { x: 15, y: 80 },
    // specs/012-saga-imperio-de-los-gatos: contenido mínimo de ejemplo — población completa fuera de alcance (spec.md Assumptions).
    baseHpTriggers: [
      { thresholdPercent: 50, reinforcementWave: [{ catId: 'enemy-comadreja', spawnAtSeconds: 0 }, { catId: 'enemy-comadreja', spawnAtSeconds: 3 }] },
    ],
    maxSimultaneousEnemies: 3,
    treasureId: 'tesoro-nivel-1',
    firstVictoryUnlockCatId: 'tank-cat',
    // specs/017-objetos-de-batalla: contenido mínimo de ejemplo — población completa fuera de alcance.
    battleItemRewards: [{ itemId: 'extra-energy', count: 1 }],
    zombieWave: [
      { catId: 'enemy-chucho', spawnAtSeconds: 3 },
      { catId: 'enemy-chucho', spawnAtSeconds: 8 },
      { catId: 'enemy-tortuga-muralla', spawnAtSeconds: 15 },
      { catId: 'enemy-comadreja', spawnAtSeconds: 20 },
    ],
  },
  // specs/011-nivel-2-hacia-el-futuro: segundo nivel, desbloqueado vía specs/005-mapa-de-niveles
  // (sin excepción hardcodeada), misma región que level-1 con dificultad no decreciente (FR-008).
  {
    id: 'level-2',
    name: 'Nivel 2: Hacia el Futuro',
    playerBaseHp: 1200,
    enemyBaseHp: 1300,
    maxEnergy: 120,
    energyRegenPerSecond: 6,
    currencyReward: 150,
    enemyWave: [
      { catId: 'enemy-comadreja', spawnAtSeconds: 4 },
      { catId: 'enemy-chucho', spawnAtSeconds: 8 },
      { catId: 'enemy-armadillo', spawnAtSeconds: 18 },
      { catId: 'enemy-jabali', spawnAtSeconds: 28 },
      { catId: 'enemy-lagarto-solar', spawnAtSeconds: 40 },
    ],
    energyCost: 25,
    region: 'imperio-de-los-gatos',
    difficulty: 2,
    mapPosition: { x: 45, y: 55 },
    // specs/012-saga-imperio-de-los-gatos: contenido mínimo de ejemplo — población completa fuera de alcance (spec.md Assumptions).
    baseHpTriggers: [{ thresholdPercent: 40, reinforcementWave: [{ catId: 'enemy-armadillo', spawnAtSeconds: 0 }] }],
    maxSimultaneousEnemies: 5,
    treasureId: 'tesoro-nivel-2',
    firstVictoryUnlockCatId: 'solar-cat',
    // specs/017-objetos-de-batalla: contenido mínimo de ejemplo — población completa fuera de alcance.
    battleItemRewards: [
      { itemId: 'speed-boost', count: 1 },
      { itemId: 'treasure-radar', count: 1 },
    ],
    zombieWave: [
      { catId: 'enemy-comadreja', spawnAtSeconds: 2 },
      { catId: 'enemy-comadreja', spawnAtSeconds: 6 },
      { catId: 'enemy-armadillo', spawnAtSeconds: 20 },
    ],
  },
  // specs/022-datos-semilla-flujo-navegacion (research.md Decisión 3, data-model.md § Nivel de demostración):
  // hace jugable de punta a punta el catálogo semilla — su enemyWave referencia los 3 seed-enemy-* por catId.
  {
    id: 'level-seed-demo',
    name: 'Nivel Semilla (Demo)',
    playerBaseHp: 1000,
    enemyBaseHp: 800,
    maxEnergy: 100,
    energyRegenPerSecond: 5,
    currencyReward: 80,
    enemyWave: [
      { catId: 'seed-enemy-dog', spawnAtSeconds: 5 },
      { catId: 'seed-enemy-red-snake', spawnAtSeconds: 15 },
      { catId: 'seed-enemy-floating-hippo', spawnAtSeconds: 30 },
    ],
    energyCost: 20,
    region: 'imperio-de-los-gatos',
    difficulty: 2,
    mapPosition: { x: 75, y: 30 },
  },
]

/**
 * specs/027 (T003) y specs/051 (FR-013). Oleadas de plantilla por tramo de 8 etapas: antes un giro sobre el roster
 * acumulado devolvía a las etapas finales la oleada de la primera. La simulación de `tests/unit/balance` las valida.
 * Nunca incluyen al jefe ('enemy-la-mascara'), reservado a la etapa 48.
 */
const IMPERIO_CAP1_SEGMENT_WAVES: [string, string, string][][] = [
  [
    ['enemy-rondador', 'enemy-merodeador', 'enemy-escudero'],
    ['enemy-escudero', 'enemy-triturador', 'enemy-rondador'],
    ['enemy-triturador', 'enemy-rondador', 'enemy-merodeador'],
  ],
  [
    ['enemy-turba', 'enemy-planeador', 'enemy-turba'],
    ['enemy-rondador', 'enemy-saltarin-alado', 'enemy-planeador'],
    ['enemy-planeador', 'enemy-turba', 'enemy-saltarin-alado'],
  ],
  [
    ['enemy-planeador', 'enemy-behemot-gris', 'enemy-turba'],
    ['enemy-saltarin-alado', 'enemy-turba', 'enemy-carmesi'],
    ['enemy-turba', 'enemy-planeador', 'enemy-emperador-volador'],
  ],
  [
    ['enemy-carmesi', 'enemy-planeador', 'enemy-saltarin-alado'],
    ['enemy-emperador-volador', 'enemy-turba', 'enemy-planeador'],
    ['enemy-turba', 'enemy-planeador', 'enemy-foca-blindada'],
  ],
  [
    ['enemy-planeador', 'enemy-foca-blindada', 'enemy-turba'],
    ['enemy-carmesi', 'enemy-saltarin-alado', 'enemy-emperador-volador'],
    ['enemy-behemot-gris', 'enemy-emperador-volador', 'enemy-planeador'],
  ],
  [
    ['enemy-turba', 'enemy-planeador', 'enemy-boxeador'],
    ['enemy-planeador', 'enemy-saltarin-alado', 'enemy-boxeador'],
    ['enemy-planeador', 'enemy-turba', 'enemy-embestida'],
    ['enemy-turba', 'enemy-planeador', 'enemy-instructor-feroz'],
    ['enemy-saltarin-alado', 'enemy-turba', 'enemy-unicornio-guerra'],
  ],
]

/** specs/027-capitulo-1-imperio-gatos (T004, research.md Decisión 3). Serpenteo de 8 columnas × 6 filas. */
function buildImperioCap1MapPosition(stageIndex: number): { x: number; y: number } {
  const row = Math.floor((stageIndex - 1) / 8)
  const colInRow = (stageIndex - 1) % 8
  const col = row % 2 === 0 ? colInRow : 7 - colInRow
  return { x: 8 + col * 11.7, y: 90 - row * 15.5 }
}

/**
 * specs/027-capitulo-1-imperio-gatos (T003, research.md Decisión 1). Fórmula determinista (sin
 * Math.random) para las 35 etapas sin hito de desbloqueo — dificultad no decreciente, roster de
 * enemigos creciente por tier. Los 13 hitos (T005) parten de esta misma función y sobrescriben
 * solo enemyWave/battleItemRewards/firstVictoryUnlockCatId (y, en la 48, enemyBaseHp).
 */
function buildImperioCap1TemplateLevel(stageIndex: number): Level {
  const waves = IMPERIO_CAP1_SEGMENT_WAVES[Math.floor((stageIndex - 1) / 8)]
  const wave = waves[stageIndex % waves.length]
  return {
    id: `imperio-cap1-etapa-${stageIndex}`,
    name: `Imperio de los Gatos — Cap. 1, Etapa ${stageIndex}`,
    playerBaseHp: 1000,
    enemyBaseHp: 700 + stageIndex * 60,
    maxEnergy: 100,
    energyRegenPerSecond: 5,
    currencyReward: 90 + stageIndex * 8,
    enemyWave: [
      { catId: wave[0], spawnAtSeconds: 5 },
      { catId: wave[1], spawnAtSeconds: 16 },
      { catId: wave[2], spawnAtSeconds: 30 },
    ],
    energyCost: 6 + Math.floor(stageIndex / 3),
    region: 'imperio-de-los-gatos-cap1',
    difficulty: 1 + Math.floor((stageIndex - 1) / 4),
    mapPosition: buildImperioCap1MapPosition(stageIndex),
    treasureId: `tesoro-imperio-cap1-etapa-${stageIndex}`,
  }
}

/**
 * specs/027-capitulo-1-imperio-gatos (T005, data-model.md § 13 hitos hechos a mano). Cada uno parte
 * de buildImperioCap1TemplateLevel(N) (mismos difficulty/energyCost/currencyReward/mapPosition/treasureId
 * que la plantilla) y sobrescribe solo su oleada curada, sus objetos de batalla y su desbloqueo.
 */
const IMPERIO_CAP1_MILESTONE_LEVELS: Level[] = [
  {
    ...buildImperioCap1TemplateLevel(1),
    firstVictoryUnlockCatId: 'cat-yunque',
    enemyWave: [
      { catId: 'enemy-merodeador', spawnAtSeconds: 5 },
      { catId: 'enemy-escudero', spawnAtSeconds: 16 },
      { catId: 'enemy-merodeador', spawnAtSeconds: 30 },
    ],
    battleItemRewards: [{ itemId: 'extra-energy', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(2),
    firstVictoryUnlockCatId: 'cat-sigiloso',
    enemyWave: [
      { catId: 'enemy-escudero', spawnAtSeconds: 5 },
      { catId: 'enemy-rondador', spawnAtSeconds: 16 },
      { catId: 'enemy-triturador', spawnAtSeconds: 30 },
    ],
    battleItemRewards: [{ itemId: 'extra-energy', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(4),
    firstVictoryUnlockCatId: 'cat-cuchilla',
    enemyWave: [
      { catId: 'enemy-rondador', spawnAtSeconds: 5 },
      { catId: 'enemy-triturador', spawnAtSeconds: 16 },
      { catId: 'enemy-rondador', spawnAtSeconds: 30 },
    ],
    battleItemRewards: [{ itemId: 'speed-boost', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(6),
    firstVictoryUnlockCatId: 'cat-forzudo',
    enemyWave: [
      { catId: 'enemy-triturador', spawnAtSeconds: 5 },
      { catId: 'enemy-rondador', spawnAtSeconds: 16 },
      { catId: 'enemy-turba', spawnAtSeconds: 30 },
    ],
    battleItemRewards: [{ itemId: 'speed-boost', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(8),
    firstVictoryUnlockCatId: 'cat-verdoso',
    enemyWave: [
      { catId: 'enemy-turba', spawnAtSeconds: 5 },
      { catId: 'enemy-planeador', spawnAtSeconds: 16 },
      { catId: 'enemy-turba', spawnAtSeconds: 30 },
    ],
    battleItemRewards: [{ itemId: 'treasure-radar', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(10),
    firstVictoryUnlockCatId: 'cat-deidad',
    enemyWave: [
      { catId: 'enemy-planeador', spawnAtSeconds: 5 },
      { catId: 'enemy-saltarin-alado', spawnAtSeconds: 16 },
      { catId: 'enemy-turba', spawnAtSeconds: 30 },
    ],
    battleItemRewards: [{ itemId: 'treasure-radar', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(12),
    firstVictoryUnlockCatId: 'cat-cornamenta',
    enemyWave: [
      { catId: 'enemy-saltarin-alado', spawnAtSeconds: 5 },
      { catId: 'enemy-planeador', spawnAtSeconds: 16 },
      { catId: 'enemy-behemot-gris', spawnAtSeconds: 30 },
    ],
    battleItemRewards: [{ itemId: 'extra-energy', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(16),
    firstVictoryUnlockCatId: 'cat-migratorio',
    enemyWave: [
      { catId: 'enemy-behemot-gris', spawnAtSeconds: 5 },
      { catId: 'enemy-carmesi', spawnAtSeconds: 16 },
      { catId: 'enemy-saltarin-alado', spawnAtSeconds: 30 },
    ],
    battleItemRewards: [{ itemId: 'speed-boost', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(20),
    firstVictoryUnlockCatId: 'cat-centinela',
    enemyWave: [
      { catId: 'enemy-carmesi', spawnAtSeconds: 5 },
      { catId: 'enemy-planeador', spawnAtSeconds: 20 },
      { catId: 'enemy-emperador-volador', spawnAtSeconds: 45 },
    ],
    battleItemRewards: [{ itemId: 'treasure-radar', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(24),
    firstVictoryUnlockCatId: 'cat-anfibio',
    enemyWave: [
      { catId: 'enemy-turba', spawnAtSeconds: 5 },
      { catId: 'enemy-emperador-volador', spawnAtSeconds: 20 },
      { catId: 'enemy-carmesi', spawnAtSeconds: 50 },
    ],
    battleItemRewards: [{ itemId: 'extra-energy', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(28),
    firstVictoryUnlockCatId: 'cat-escamado',
    enemyWave: [
      { catId: 'enemy-planeador', spawnAtSeconds: 5 },
      { catId: 'enemy-emperador-volador', spawnAtSeconds: 20 },
      { catId: 'enemy-foca-blindada', spawnAtSeconds: 55 },
    ],
    battleItemRewards: [{ itemId: 'speed-boost', count: 1 }],
  },
  {
    ...buildImperioCap1TemplateLevel(32),
    firstVictoryUnlockCatId: 'cat-coloso',
    enemyWave: [
      { catId: 'enemy-planeador', spawnAtSeconds: 5 },
      { catId: 'enemy-foca-blindada', spawnAtSeconds: 20 },
      { catId: 'enemy-turba', spawnAtSeconds: 70 },
    ],
    battleItemRewards: [{ itemId: 'treasure-radar', count: 1 }],
  },
  {
    // specs/027 US5/specs/020: jefe de arco — enemyBaseHp propio (no la fórmula), sin firstVictoryUnlockCatId
    // (la recompensa de esta etapa es SagaArc.completionRewards.unlockCatIds, ver sagaArcs.ts).
    ...buildImperioCap1TemplateLevel(48),
    // specs/051 (FR-013): la simulación no la ganaba a ningún nivel. Más energía, base menor y jefe ajustado en cats.ts.
    enemyBaseHp: 6000,
    energyRegenPerSecond: 8,
    enemyWave: [
      { catId: 'enemy-planeador', spawnAtSeconds: 5 },
      { catId: 'enemy-boxeador', spawnAtSeconds: 30 },
      { catId: 'enemy-la-mascara', spawnAtSeconds: 90 },
    ],
    battleItemRewards: [{ itemId: 'extra-energy', count: 2 }],
  },
]

const IMPERIO_CAP1_MILESTONE_STAGE_INDICES = new Set(
  IMPERIO_CAP1_MILESTONE_LEVELS.map((level) => Number(level.id.replace('imperio-cap1-etapa-', ''))),
)

/**
 * specs/027-capitulo-1-imperio-gatos (T006, FR-007). Los 13 hitos de T005 + las 35 etapas restantes
 * generadas por T003, en orden de N ascendente — export nombrado para que sagaArcs.ts (T007) construya
 * su `levelIds` sin repetir la lista de ids a mano.
 */
export const IMPERIO_CAP1_LEVELS: Level[] = Array.from({ length: 48 }, (_, index) => index + 1).map((stageIndex) =>
  IMPERIO_CAP1_MILESTONE_STAGE_INDICES.has(stageIndex)
    ? IMPERIO_CAP1_MILESTONE_LEVELS.find((level) => level.id === `imperio-cap1-etapa-${stageIndex}`)!
    : buildImperioCap1TemplateLevel(stageIndex),
)

LEVELS.push(...IMPERIO_CAP1_LEVELS)

/** specs/060 (FR-002). Las mismas 48 etapas, con base enemiga y recompensas mayores; la fuerza extra de los enemigos
 * la pone `enemyStrengthMultiplier` del arco (`sagaArcs.ts`). Sin desbloqueos de gatos: todos salen del Capítulo 1. */
export const IMPERIO_CAP2_ENEMY_BASE_FACTOR = 1.25
export const IMPERIO_CAP2_REWARD_FACTOR = 1.5

export const IMPERIO_CAP2_LEVELS: Level[] = IMPERIO_CAP1_LEVELS.map((cap1, index) => {
  const stageIndex = index + 1
  const { firstVictoryUnlockCatId: _unlock, ...base } = cap1
  return {
    ...base,
    id: `imperio-cap2-etapa-${stageIndex}`,
    name: `Imperio de los Gatos — Cap. 2, Etapa ${stageIndex}`,
    enemyBaseHp: Math.round(cap1.enemyBaseHp * IMPERIO_CAP2_ENEMY_BASE_FACTOR),
    currencyReward: Math.round(cap1.currencyReward * IMPERIO_CAP2_REWARD_FACTOR),
    energyCost: cap1.energyCost + 2,
    region: 'imperio-de-los-gatos-cap2',
    difficulty: cap1.difficulty + 12,
    treasureId: `tesoro-imperio-cap2-etapa-${stageIndex}`,
  }
})

LEVELS.push(...IMPERIO_CAP2_LEVELS)

/** specs/063 (FR-002). Tercera vuelta al mismo recorrido: base enemiga y recompensas mayores que en el Capítulo 2; la
 * fuerza de los enemigos la pone el arco (`IMPERIO_CAP3_ENEMY_STRENGTH`). Sin desbloqueos de gatos. */
export const IMPERIO_CAP3_ENEMY_BASE_FACTOR = 1.5
export const IMPERIO_CAP3_REWARD_FACTOR = 2

export const IMPERIO_CAP3_LEVELS: Level[] = IMPERIO_CAP1_LEVELS.map((cap1, index) => {
  const stageIndex = index + 1
  const { firstVictoryUnlockCatId: _unlock, ...base } = cap1
  return {
    ...base,
    id: `imperio-cap3-etapa-${stageIndex}`,
    name: `Imperio de los Gatos — Cap. 3, Etapa ${stageIndex}`,
    enemyBaseHp: Math.round(cap1.enemyBaseHp * IMPERIO_CAP3_ENEMY_BASE_FACTOR),
    currencyReward: Math.round(cap1.currencyReward * IMPERIO_CAP3_REWARD_FACTOR),
    energyCost: cap1.energyCost + 4,
    region: 'imperio-de-los-gatos-cap3',
    difficulty: cap1.difficulty + 24,
    treasureId: `tesoro-imperio-cap3-etapa-${stageIndex}`,
  }
})

LEVELS.push(...IMPERIO_CAP3_LEVELS)

/** specs/072 (FR-002). Capítulo 4, el verano: cuarta vuelta con base y recompensas mayores; la fuerza la pone el arco. */
export const IMPERIO_CAP4_ENEMY_BASE_FACTOR = 1.7
export const IMPERIO_CAP4_REWARD_FACTOR = 2.5

export const IMPERIO_CAP4_LEVELS: Level[] = IMPERIO_CAP1_LEVELS.map((cap1, index) => {
  const stageIndex = index + 1
  const { firstVictoryUnlockCatId: _unlock, ...base } = cap1
  return {
    ...base,
    id: `imperio-cap4-etapa-${stageIndex}`,
    name: `Imperio de los Gatos — Cap. 4, Etapa ${stageIndex}`,
    enemyBaseHp: Math.round(cap1.enemyBaseHp * IMPERIO_CAP4_ENEMY_BASE_FACTOR),
    currencyReward: Math.round(cap1.currencyReward * IMPERIO_CAP4_REWARD_FACTOR),
    energyCost: cap1.energyCost + 5,
    region: 'imperio-de-los-gatos-cap4',
    difficulty: cap1.difficulty + 36,
    treasureId: `tesoro-imperio-cap4-etapa-${stageIndex}`,
  }
})

LEVELS.push(...IMPERIO_CAP4_LEVELS)

/**
 * specs/075 (US1). Archipiélago de Verano: 32 etapas en 4 lugares de 8, con los enemigos del mar y relleno de los del
 * Capítulo 1. La fuerza la pone el arco (`ARCHIPIELAGO_ENEMY_STRENGTH`); el jefe es el Capitán Ancla (etapa 32).
 */
const ARCHIPIELAGO_SEGMENT_WAVES: string[][][] = [
  [
    ['enemy-cangrejo-tenaza', 'enemy-gaviota-ladrona', 'enemy-turba'],
    ['enemy-gaviota-ladrona', 'enemy-cangrejo-tenaza', 'enemy-planeador'],
    ['enemy-turba', 'enemy-gaviota-ladrona', 'enemy-cangrejo-tenaza'],
  ],
  [
    ['enemy-cangrejo-tenaza', 'enemy-pulpo-tintero', 'enemy-gaviota-ladrona'],
    ['enemy-pulpo-tintero', 'enemy-gaviota-ladrona', 'enemy-turba'],
    ['enemy-gaviota-ladrona', 'enemy-cangrejo-tenaza', 'enemy-pulpo-tintero'],
  ],
  [
    ['enemy-rata-corsaria', 'enemy-cangrejo-tenaza', 'enemy-rata-corsaria', 'enemy-gaviota-ladrona'],
    ['enemy-erizo-coral', 'enemy-rata-corsaria', 'enemy-pulpo-tintero', 'enemy-turba'],
    ['enemy-gaviota-ladrona', 'enemy-erizo-coral', 'enemy-rata-corsaria', 'enemy-planeador'],
  ],
  [
    ['enemy-erizo-coral', 'enemy-rata-corsaria', 'enemy-pulpo-tintero', 'enemy-gaviota-ladrona'],
    ['enemy-cangrejo-tenaza', 'enemy-pulpo-tintero', 'enemy-rata-corsaria', 'enemy-foca-blindada'],
    ['enemy-rata-corsaria', 'enemy-gaviota-ladrona', 'enemy-erizo-coral', 'enemy-pulpo-tintero'],
  ],
]

const ARCHIPIELAGO_SPAWNS = [5, 16, 30, 44]

function buildArchipielagoLevel(stageIndex: number): Level {
  const waves = ARCHIPIELAGO_SEGMENT_WAVES[Math.floor((stageIndex - 1) / 8)]
  const wave = waves[stageIndex % waves.length]
  return {
    id: `archipielago-etapa-${stageIndex}`,
    name: `Archipiélago de Verano — Etapa ${stageIndex}`,
    playerBaseHp: 1000,
    enemyBaseHp: 4000 + stageIndex * 100,
    maxEnergy: 100,
    energyRegenPerSecond: 5,
    currencyReward: 1000 + stageIndex * 25,
    enemyWave: wave.map((catId, i) => ({ catId, spawnAtSeconds: ARCHIPIELAGO_SPAWNS[i] })),
    energyCost: 24 + Math.floor(stageIndex / 4),
    region: 'archipielago-de-verano',
    difficulty: 49 + Math.floor((stageIndex - 1) / 4),
    mapPosition: buildImperioCap1MapPosition(stageIndex),
    treasureId: `tesoro-archipielago-etapa-${stageIndex}`,
  }
}

export const ARCHIPIELAGO_LEVELS: Level[] = Array.from({ length: 32 }, (_, index) => buildArchipielagoLevel(index + 1))
ARCHIPIELAGO_LEVELS[31] = {
  ...ARCHIPIELAGO_LEVELS[31],
  enemyBaseHp: 12000,
  enemyWave: [
    { catId: 'enemy-rata-corsaria', spawnAtSeconds: 5 },
    { catId: 'enemy-pulpo-tintero', spawnAtSeconds: 14 },
    { catId: 'enemy-capitan-ancla', spawnAtSeconds: 24 },
    { catId: 'enemy-gaviota-ladrona', spawnAtSeconds: 40 },
  ],
}

LEVELS.push(...ARCHIPIELAGO_LEVELS)
