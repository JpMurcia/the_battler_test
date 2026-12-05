import { create } from 'zustand'
import { bossPhasesFor } from '../data/bossPhases'
import {
  MIN_CANNON_RECHARGE_SECONDS,
  MIN_UNIT_COOLDOWN_SECONDS,
  getBaseDefenseBonus,
  getCannonChargeReduction,
  getCannonPowerBonus,
  getCannonRangeBonus,
  getResearchCooldownReduction,
} from '../data/baseUpgrades'
import { OTOTO_DAMAGE_REDUCTION, OTOTO_DEBUFF_RESISTANCE, getCannonHeadSpec } from '../data/ototoCorps'
import { getDebuffResistanceMultiplier, getOrbDamageMultiplier, getStatBoostMultiplier } from '../data/talents'
import { CATS, getEffectiveCatStats } from '../data/cats'
import { resolveLevel } from '../data/events'
import { findArcByLevelId } from '../data/sagaArcs'
import { getDeployCost } from '../data/deployCost'
import { effectiveLevelOf } from '../data/unitLevels'
import { withinRange1D } from '../engine/collision'
import { applyCannonHead } from '../engine/combat'
import { getPlayerBaseExtent, LANE_LENGTH, stepSimulation } from '../engine/simulation'
import { useMetaStore } from './useMetaStore'
import type { BattleSummary } from './battleRewards'
import type { EnemyWaveEntry } from '../data/levels'
import type { BattleUnit } from '../engine/types'
import { getRuleDeployBlock, type StageRules } from '../data/stageRules'

export type { BattleUnit }

interface SpecialCannonState {
  rechargeRemaining: number
  rechargeDurationSeconds: number
  areaRadius: number
  damage: number
}

/** specs/012-saga-imperio-de-los-gatos (US5). Valores de diseño provisionales, no balanceados. */
const SPECIAL_CANNON_DEFAULTS: SpecialCannonState = {
  rechargeRemaining: 20,
  rechargeDurationSeconds: 20,
  areaRadius: 40,
  damage: 50,
}

interface GameFields {
  status: 'Idle' | 'InProgress' | 'Victory' | 'Defeat'
  levelId: string | null
  energy: { current: number; max: number; regenPerSecond: number }
  playerBase: { hp: number; maxHp: number }
  enemyBase: { hp: number; maxHp: number }
  units: BattleUnit[]
  deployCooldowns: Record<string, number>
  elapsedSeconds: number
  enemiesSpawnedCount: number
  /** specs/012-saga-imperio-de-los-gatos (US7). */
  activeEnemyWave?: EnemyWaveEntry[]
  /** specs/012-saga-imperio-de-los-gatos (US2). */
  pendingReinforcements?: EnemyWaveEntry[]
  /** specs/012-saga-imperio-de-los-gatos (US2). */
  triggeredBaseHpThresholdPercents?: number[]
  /** specs/012-saga-imperio-de-los-gatos (US5). */
  specialCannon: SpecialCannonState
  /** specs/013-escalado-capitulos-sets-tesoros (US3). Poblado en `startLevel` desde `level.laneLength ?? LANE_LENGTH`. */
  laneLength: number
  /** specs/017-objetos-de-batalla (US2/FR-008). Poblado en `startLevel` desde el objeto "Aceleración de Velocidad" consumido, si lo hubo. */
  unitSpeedMultiplier: number
  /** specs/020-barrera-de-base (FR-002). Derivado por `stepSimulation` en cada `tick()` — solo lectura, nunca escrito directamente aquí. */
  bossBarrierActive: boolean
  /** specs/029-pulido-batalla-hud (US2). Multiplicador manual de velocidad de batalla — distinto de `unitSpeedMultiplier` (specs/017, objeto de batalla), nunca combinado con él. */
  speedMultiplier: 1 | 2
  /** specs/029-pulido-batalla-hud (US2). Mientras es `true`, `BattleField` (BattleStage.tsx) no llama a `tick()`. */
  paused: boolean
  /** specs/049 (FR-024). Lo otorgado en la última victoria; `null` hasta entonces. */
  battleSummary: BattleSummary | null
  /** specs/066. Reglas de la etapa en curso (copiadas al empezar). */
  rules?: StageRules
  /** specs/066 (`oncePerCat`). Gatos ya desplegados esta batalla. */
  deployedCatIds: string[]
  /** specs/074 (Cinta). Gatos en la cinta y segundos hasta el próximo. */
  conveyor: { cards: string[]; nextInSeconds: number } | null
  enemyStrengthMultiplier?: number
  enemySpeedMultiplier?: number
  timeLimitSeconds?: number
  enrage?: StageRules['enrage']
}

interface BattleItemEffects {
  speedMultiplier?: number
  energyBonus?: number
}

interface GameState extends GameFields {
  startLevel: (levelId: string, zombieMode?: boolean, battleItemEffects?: BattleItemEffects) => void
  tick: (deltaSeconds: number) => void
  deployUnit: (catId: string) => boolean
  activateSpecialCannon: () => boolean
  boostEnergyRegen: (cost: number, increment: number) => boolean
  setSpeedMultiplier: (value: 1 | 2) => void
  setPaused: (value: boolean) => void
  reset: () => void
}

const IDLE_STATE: GameFields = {
  status: 'Idle',
  levelId: null,
  energy: { current: 0, max: 0, regenPerSecond: 0 },
  playerBase: { hp: 0, maxHp: 0 },
  enemyBase: { hp: 0, maxHp: 0 },
  units: [],
  deployCooldowns: {},
  elapsedSeconds: 0,
  enemiesSpawnedCount: 0,
  specialCannon: { ...SPECIAL_CANNON_DEFAULTS },
  laneLength: LANE_LENGTH,
  unitSpeedMultiplier: 1,
  bossBarrierActive: false,
  speedMultiplier: 1,
  paused: false,
  battleSummary: null,
  deployedCatIds: [],
  conveyor: null,
}

/** specs/074: siguiente gato de la cinta. */
const conveyorPick = (rules: StageRules | undefined) => rules?.conveyor?.catIds[Math.floor(Math.random() * rules.conveyor.catIds.length)]

export const useGameStore = create<GameState>((set, get) => ({
  ...IDLE_STATE,

  startLevel: (levelId, zombieMode = false, battleItemEffects = {}) => {
    // specs/014-banner-evento-especial (FR-005): resuelve tanto LEVELS como la specialStage de un EventBanner.
    const level = resolveLevel(levelId)
    if (!level) return

    const arc = findArcByLevelId(levelId)

    // specs/012-saga-imperio-de-los-gatos (US7/FR-011): resuelto una sola vez, nunca releído de LEVELS en cada tick.
    // FR-012: si este nivel es el `bossLevelId` de su arco, el jefe se filtra de la oleada zombi — nunca genera
    // ni bloquea la base enemiga bajo Brote Zombi, aunque el fixture de `zombieWave` liste su catId.
    const activeEnemyWave =
      zombieMode && level.zombieWave
        ? arc?.bossLevelId === levelId && arc.bossCatId
          ? level.zombieWave.filter((entry) => entry.catId !== arc.bossCatId)
          : level.zombieWave
        : level.enemyWave

    // specs/013-escalado-capitulos-sets-tesoros (US1/FR-001): mismo enemyStrengthMultiplier de specs/012, aplicado
    // aquí a la vida de la base enemiga — stepSimulation sigue operando solo sobre SimState.enemyBase ya resuelto.
    const rules = level.rules
    const enemyStrengthMultiplier = arc?.enemyStrengthMultiplier ?? 1
    const enemyBaseHp = Math.round(level.enemyBaseHp * enemyStrengthMultiplier)

    // specs/013-escalado-capitulos-sets-tesoros (US4/FR-007): bonificación pasiva de sets de tesoros ya otorgados.
    const energyRegenMultiplier = useMetaStore.getState().getActiveBonusMultiplier('EnergyRegenMultiplier')
    // specs/025-cat-combos (FR-003/FR-008): bonificación de Cat Combo activo, combinada (no exclusiva) con la de arriba.
    const comboEnergyRegenMultiplier = useMetaStore.getState().getActiveComboBonusMultiplier('EnergyRegenMultiplier')

    // specs/031-mejoras-de-base (US2/US3): bonos de cuenta ya resueltos, aplicados una sola vez al iniciar el nivel —
    // igual patrón que enemyStrengthMultiplier/energyRegenMultiplier arriba, sin tocar src/engine/.
    const baseUpgrades = useMetaStore.getState().baseUpgrades
    // specs/066: «base frágil» cae al primer golpe; el resto de reglas multiplican.
    const playerBaseMaxHp = rules?.fragileBase ? 1 : Math.round((level.playerBaseHp + getBaseDefenseBonus(baseUpgrades.baseDefense ?? 0)) * (rules?.playerBaseHpMultiplier ?? 1))
    const specialCannon: SpecialCannonState = {
      damage: SPECIAL_CANNON_DEFAULTS.damage + getCannonPowerBonus(baseUpgrades.cannonPower ?? 0),
      areaRadius: SPECIAL_CANNON_DEFAULTS.areaRadius + getCannonRangeBonus(baseUpgrades.cannonRange ?? 0),
      rechargeDurationSeconds:
        Math.max(MIN_CANNON_RECHARGE_SECONDS, SPECIAL_CANNON_DEFAULTS.rechargeDurationSeconds - getCannonChargeReduction(baseUpgrades.cannonCharge ?? 0)) *
        (rules?.cannonRechargeMultiplier ?? 1),
      rechargeRemaining: 0,
    }
    specialCannon.rechargeRemaining = specialCannon.rechargeDurationSeconds

    set({
      status: 'InProgress',
      levelId,
      // specs/017-objetos-de-batalla (US2/FR-008): "Energía Extra" consumida se suma a la energía inicial de batalla.
      energy: {
        current: rules?.startEnergyFull ? level.maxEnergy : (battleItemEffects.energyBonus ?? 0),
        max: level.maxEnergy,
        regenPerSecond: level.energyRegenPerSecond * energyRegenMultiplier * comboEnergyRegenMultiplier * (rules?.energyRegenMultiplier ?? 1),
      },
      playerBase: { hp: playerBaseMaxHp, maxHp: playerBaseMaxHp },
      enemyBase: { hp: enemyBaseHp, maxHp: enemyBaseHp },
      units: [],
      deployCooldowns: {},
      elapsedSeconds: 0,
      enemiesSpawnedCount: 0,
      activeEnemyWave,
      pendingReinforcements: [],
      triggeredBaseHpThresholdPercents: [],
      specialCannon,
      // specs/013-escalado-capitulos-sets-tesoros (US3/FR-004/FR-005).
      laneLength: level.laneLength ?? LANE_LENGTH,
      // specs/017-objetos-de-batalla (US2/FR-008): "Aceleración de Velocidad" consumida, aplicada a toda unidad creada.
      unitSpeedMultiplier: battleItemEffects.speedMultiplier ?? 1,
      // specs/029-pulido-batalla-hud (US2): control manual de ritmo, reseteado a cada nivel nuevo.
      speedMultiplier: 1,
      paused: false,
      battleSummary: null,
      rules,
      deployedCatIds: [],
      conveyor: rules?.conveyor ? { cards: [conveyorPick(rules)!], nextInSeconds: rules.conveyor.intervalSeconds } : null,
      enemyStrengthMultiplier: rules?.enemyStrengthMultiplier,
      enemySpeedMultiplier: rules?.enemySpeedMultiplier,
      timeLimitSeconds: rules?.timeLimitSeconds,
      // specs/071: los jefes de arco se enfurecen por fases aunque la etapa no traiga reglas.
      enrage: rules?.enrage ?? bossPhasesFor(level),
    })
  },

  tick: (deltaSeconds) => {
    const { conveyor, rules } = get()
    // specs/074: la cinta trae un gato cada `intervalSeconds`, hasta `maxCards`.
    let nextConveyor = conveyor
    if (conveyor && rules?.conveyor) {
      const left = conveyor.nextInSeconds - deltaSeconds
      nextConveyor =
        left > 0
          ? { ...conveyor, nextInSeconds: left }
          : { cards: conveyor.cards.length < rules.conveyor.maxCards ? [...conveyor.cards, conveyorPick(rules)!] : conveyor.cards, nextInSeconds: left + rules.conveyor.intervalSeconds }
    }
    set({
      ...stepSimulation(get(), deltaSeconds),
      specialCannon: {
        ...get().specialCannon,
        rechargeRemaining: Math.max(0, get().specialCannon.rechargeRemaining - deltaSeconds),
      },
      conveyor: nextConveyor,
    })
  },

  deployUnit: (catId) => {
    const cat = CATS.find((candidate) => candidate.id === catId)
    if (!cat) return false

    const { energy, deployCooldowns, units, levelId, unitSpeedMultiplier, rules, deployedCatIds, conveyor } = get()
    // specs/074: en la Cinta se despliega gratis lo que haya en ella, sin esperas.
    const fromConveyor = conveyor !== null
    if (fromConveyor && !conveyor.cards.includes(catId)) return false
    const effectiveCost = fromConveyor ? 0 : getDeployCost(cat.cost, levelId)
    if (energy.current < effectiveCost) return false
    if (!fromConveyor && (deployCooldowns[catId] ?? 0) > 0) return false
    // specs/066: reglas de la etapa (rareza, coste, una vez, máximo a la vez).
    if (getRuleDeployBlock(rules, cat, deployedCatIds, units.filter((unit) => unit.team === 'Player').length)) return false
    // specs/074 (Puzles): equipo fijo con su propio nivel, sin mejoras ni talentos del jugador.
    const fixed = rules?.fixedTeam

    // specs/010-evolucion-de-gatos: único punto de aplicación del multiplicador de evolución —
    // src/engine/ nunca vuelve a mirar Cat, solo opera sobre el BattleUnit ya resuelto (FR-008).
    // specs/018-bibliotecas-consulta (US1): misma fórmula reutilizada por CatGuideScreen vía getEffectiveCatStats.
    const owned = fixed ? undefined : useMetaStore.getState().ownedCats[catId]
    const baseStats = getEffectiveCatStats(cat, owned?.evolutionStage ?? 'Base', fixed ? fixed.level : effectiveLevelOf(owned))
    // specs/066: multiplicadores de la etapa (Expedición, Arena).
    const effectiveStats = { ...baseStats, hp: baseStats.hp * (rules?.playerHpMultiplier ?? 1), damage: baseStats.damage * (rules?.playerDamageMultiplier ?? 1) }

    // specs/036-talentos-orbes (US2/FR-006): multiplicador adicional sobre effectiveStats, no sobre
    // getEffectiveCatStats (que solo conoce el Cat de catálogo, no datos por-gato-poseído; research.md Decisión 3).
    const statBoostTalent = owned?.talents?.statBoost
    const boostedStats = {
      hp: effectiveStats.hp * getStatBoostMultiplier(statBoostTalent?.hp ?? 0),
      damage: effectiveStats.damage * getStatBoostMultiplier(statBoostTalent?.damage ?? 0),
    }

    // specs/035-ototo-corps (US1/US2/FR-006): antepuesto (no `push`) para que, si el propio gato ya tiene
    // una entrada para el mismo rasgo/debuff, el motor (que devuelve la primera coincidencia) prefiera el
    // bono de Ototo — research.md Decisión 3, sin cambios en src/engine/.
    const { foundation, style } = fixed ? {} : useMetaStore.getState().ototoBuildings
    const abilitiesWithOtoto = foundation
      ? [{ kind: 'TraitResistance' as const, targetClassifications: [foundation], damageTakenMultiplier: OTOTO_DAMAGE_REDUCTION }, ...(cat.abilities ?? [])]
      : cat.abilities
    const resistantToWithOtoto = style
      ? [{ effect: style, durationMultiplier: OTOTO_DEBUFF_RESISTANCE }, ...(cat.resistantTo ?? [])]
      : cat.resistantTo

    // specs/036-talentos-orbes (US1/FR-005): antepuesto igual que Ototo Corps (research.md Decisión 3).
    const debuffResistanceTalent = owned?.talents?.debuffResistance
    const resistantTo = debuffResistanceTalent
      ? [
          {
            effect: debuffResistanceTalent.effect,
            durationMultiplier: getDebuffResistanceMultiplier(debuffResistanceTalent.points),
          },
          ...(resistantToWithOtoto ?? []),
        ]
      : resistantToWithOtoto

    // specs/036-talentos-orbes (US3/FR-004/FR-007): antepuesto igual que la Resistencia a Debuff (research.md Decisión 3) —
    // necesario porque resolveAbilityMultiplier (src/engine/combat.ts) devuelve la primera Ability que coincide.
    const orbTalent = owned?.talents?.orb
    const abilities = orbTalent
      ? [
          {
            kind: 'TraitTargeting' as const,
            targetClassifications: [orbTalent.classification],
            damageMultiplier: getOrbDamageMultiplier(orbTalent.points),
          },
          ...(abilitiesWithOtoto ?? []),
        ]
      : abilitiesWithOtoto

    const unit: BattleUnit = {
      instanceId: `${catId}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      catId,
      team: 'Player',
      x: 0,
      width: cat.width,
      hp: boostedStats.hp,
      maxHp: boostedStats.hp,
      damage: boostedStats.damage,
      attackIntervalSeconds: cat.attackIntervalSeconds,
      attackCooldownRemaining: 0,
      // specs/017-objetos-de-batalla (US2/FR-008): "Aceleración de Velocidad" consumida, simétrica jugador/enemigo.
      speed: cat.speed * unitSpeedMultiplier,
      state: 'Moving',
      attackType: cat.attackType,
      attackRange: cat.attackRange,
      attackMinRange: cat.attackMinRange,
      areaRadius: cat.areaRadius,
      classification: cat.classification,
      specialClassification: cat.specialClassification,
      abilities,
      immuneEffects: cat.immuneEffects,
      // specs/040-dinero-extra-inmunidades (FR-005).
      immuneAbilities: cat.immuneAbilities,
      appliesEffect: cat.appliesEffect,
      curseRemainingSeconds: 0,
      resistantTo,
      hitsPerSequence: cat.hitsPerSequence,
      criticalChance: cat.criticalChance,
      // specs/038-catalogo-habilidades-avanzado (FR-003): inicializado desde Ability.Shield si el gato lo declara.
      shieldRemainingHp: abilities?.find((ability) => ability.kind === 'Shield')?.shieldHp,
    }

    // specs/031-mejoras-de-base (US3/FR-008): "Investigación" reduce el cooldown de redespliegue, sin bajar del piso.
    const researchLevel = useMetaStore.getState().baseUpgrades.research ?? 0
    const effectiveCooldown = Math.max(MIN_UNIT_COOLDOWN_SECONDS, cat.cooldownSeconds - getResearchCooldownReduction(researchLevel))

    set({
      energy: { ...energy, current: energy.current - effectiveCost },
      deployCooldowns: fromConveyor ? deployCooldowns : { ...deployCooldowns, [catId]: effectiveCooldown },
      units: [...units, unit],
      deployedCatIds: deployedCatIds.includes(catId) ? deployedCatIds : [...deployedCatIds, catId],
      conveyor: fromConveyor ? { ...conveyor, cards: conveyor.cards.filter((_, index) => index !== conveyor.cards.indexOf(catId)) } : conveyor,
    })
    // specs/033-misiones-catnip-challenges (US2/FR-002): progreso de la misión de despliegue.
    useMetaStore.getState().recordMissionProgress('unitsDeployed', 1)
    return true
  },

  activateSpecialCannon: () => {
    const { specialCannon, units, laneLength, rules } = get()
    if (specialCannon.rechargeRemaining > 0 || rules?.noCannon) return false

    // specs/041-cabezas-de-canon (FR-003/FR-006/FR-007, research.md Decisión 6): la cabeza activa se lee al disparar, igual que
    // `deployUnit` lee Base/Estilo al desplegar — nunca se copia al estado efímero. El efecto es adicional al daño, que no cambia.
    const cannonHead = useMetaStore.getState().ototoBuildings.cannonHead
    const headSpec = cannonHead ? getCannonHeadSpec(cannonHead) : undefined

    const playerBaseExtent = getPlayerBaseExtent(laneLength)
    const nextUnits = units
      .map((unit) => {
        if (unit.team !== 'Enemy' || !withinRange1D(playerBaseExtent, unit, specialCannon.areaRadius)) return unit
        const hp = Math.max(0, unit.hp - specialCannon.damage)
        const damaged = { ...unit, hp, state: hp <= 0 ? ('Dead' as const) : unit.state }
        // Solo los enemigos alcanzados que sobreviven reciben el efecto secundario (los derrotados se descartan abajo).
        return hp > 0 && headSpec ? applyCannonHead(damaged, headSpec, laneLength) : damaged
      })
      .filter((unit) => unit.state !== 'Dead')

    set({
      units: nextUnits,
      specialCannon: { ...specialCannon, rechargeRemaining: specialCannon.rechargeDurationSeconds },
    })
    return true
  },

  boostEnergyRegen: (cost, increment) => {
    const { energy } = get()
    if (energy.current < cost) return false
    set({ energy: { ...energy, current: energy.current - cost, regenPerSecond: energy.regenPerSecond + increment } })
    return true
  },

  setSpeedMultiplier: (value) => set({ speedMultiplier: value }),

  setPaused: (value) => set({ paused: value }),

  reset: () => set({ ...IDLE_STATE, specialCannon: { ...SPECIAL_CANNON_DEFAULTS } }),
}))
