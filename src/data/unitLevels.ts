import { SAGA_ARCS } from './sagaArcs'

/** specs/051 (FR-001, FR-002). Crecimiento de vida y daño por nivel efectivo (nivel + `+N`). */
export const LEVEL_STAT_GROWTH = 0.05
export const MAX_EFFECTIVE_LEVEL = 60

export const effectiveLevelOf = (owned: { level: number; plusLevel?: number } | undefined): number =>
  Math.min(MAX_EFFECTIVE_LEVEL, (owned?.level ?? 1) + (owned?.plusLevel ?? 0))

export const getLevelMultiplier = (effectiveLevel: number): number => 1 + LEVEL_STAT_GROWTH * (effectiveLevel - 1)

/** FR-007. Coste de subir desde `currentLevel`; nunca mayor que la curva anterior (`100 × nivel`). */
export const upgradeCost = (currentLevel: number): number => Math.min(1000, currentLevel * 100)

export const UPGRADE_CAP_BASE = 10

/** FR-006. Arcos que amplían el tope, de menor a mayor. */
export const UPGRADE_CAP_STEPS: readonly { arcId: string; cap: number }[] = [
  { arcId: 'arco-2-imperio-de-los-gatos', cap: 20 },
  { arcId: 'arco-imperio-de-los-gatos-cap1', cap: 30 },
  { arcId: 'arco-imperio-de-los-gatos-cap2', cap: 40 }, // specs/063
  { arcId: 'arco-imperio-de-los-gatos-cap3', cap: 50 }, // specs/072
]

/** El mayor de los escalones otorgados, sin importar el orden en que se completaron los arcos. */
export const upgradeCapOf = (grantedArcRewardIds: readonly string[]): number =>
  UPGRADE_CAP_STEPS.reduce((cap, step) => (grantedArcRewardIds.includes(step.arcId) ? Math.max(cap, step.cap) : cap), UPGRADE_CAP_BASE)

/** FR-008. Siguiente ampliación disponible, o `undefined` si ya no queda ninguna. */
export function nextCapStep(grantedArcRewardIds: readonly string[]): { arcName: string; cap: number } | undefined {
  const current = upgradeCapOf(grantedArcRewardIds)
  const step = UPGRADE_CAP_STEPS.find(({ cap }) => cap > current)
  return step && { cap: step.cap, arcName: SAGA_ARCS.find(({ id }) => id === step.arcId)?.name ?? step.arcId }
}
