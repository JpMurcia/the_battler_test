import type { Cat, EvolutionStage } from '../../data/cats'
import { effectiveLevelOf, nextCapStep, upgradeCapOf, upgradeCost } from '../../data/unitLevels'
import { useMetaStore } from '../../state/useMetaStore'
import { FORM_ORDER, formsOf } from './heroTypes'

/** Reglas de mejora ya resueltas; las decide siempre el store (FR-019). */
export function useUpgrade(cat: Cat) {
  const owned = useMetaStore((state) => state.ownedCats[cat.id])
  const currency = useMetaStore((state) => state.currency)
  const granted = useMetaStore((state) => state.grantedArcRewardIds)
  const cap = upgradeCapOf(granted)
  const items = useMetaStore((state) => state.evolutionItems[cat.id] ?? 0)
  const level = owned?.level ?? 1
  const stage: EvolutionStage = owned?.evolutionStage ?? 'Base'
  const cost = upgradeCost(level)
  const nextStage = formsOf(cat)[FORM_ORDER.indexOf(stage) + 1]
  const nextForm = nextStage === 'Second' ? cat.evolutions?.second : nextStage === 'True' ? cat.evolutions?.true : undefined
  const requiredItems = nextForm?.requiredItemCount ?? 0
  const canEvolve = owned !== undefined && nextForm !== undefined && level >= nextForm.requiredLevel && items >= requiredItems
  const atCap = level >= cap
  return { level, effectiveLevel: effectiveLevelOf(owned), capStep: nextCapStep(granted), plus: owned?.plusLevel ?? 0, stage, cap, cost, currency, items, nextStage, nextForm, requiredItems, canEvolve, atCap, canLevel: !atCap && currency >= cost }
}

export type UpgradeState = ReturnType<typeof useUpgrade>
