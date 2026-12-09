import { cannonPowerOf } from '../../data/cannonPowers'
import { useMetaStore } from '../../state/useMetaStore'

/** Poder equipado: el de la cabeza de cañón construida en el Cuerpo Ototo, o el disparo normal. */
export function useEquippedPower() {
  return cannonPowerOf(useMetaStore((state) => state.ototoBuildings.cannonHead))
}
