import { tn } from '../../i18n/content'
import type { Level } from '../../data/levels'
import { resolveUnitDesign } from '../../data/unitDesigns'

/** specs/028 (US2/FR-006). Nombre de cada `Level.region`; una región sin entrada muestra su id. */
const REGION_LABELS: Record<string, string> = {
  'imperio-de-los-gatos': 'Imperio de los Gatos',
  'imperio-de-los-gatos-cap1': 'Capítulo 1',
  'imperio-de-los-gatos-cap2': 'Capítulo 2', // specs/060
  'imperio-de-los-gatos-cap3': 'Capítulo 3', // specs/063
  'imperio-de-los-gatos-cap4': 'Capítulo 4', // specs/072
  'archipielago-de-verano': 'Archipiélago de Verano', // specs/075
}

export const regionLabel = (region: string): string => tn(REGION_LABELS[region] ?? region)

export interface LobbySaga {
  id: string
  name: string
  castCatIds: string[]
}

const CAST_SIZE = 3

/** specs/047: una saga por región, en el orden de los niveles, con hasta 3 enemigos dibujables. */
export function getLobbySagas(levels: Level[]): LobbySaga[] {
  return [...new Set(levels.map((level) => level.region))].map((id) => {
    const cats = levels.filter((level) => level.region === id).flatMap((level) => level.enemyWave.map((spawn) => spawn.catId))
    return { id, name: regionLabel(id), castCatIds: [...new Set(cats)].filter((catId) => resolveUnitDesign(catId)).slice(0, CAST_SIZE) }
  })
}

/** Saga vecina con vuelta; la propia si solo hay una. */
export function stepSaga(sagas: LobbySaga[], currentId: string, step: 1 | -1): string {
  const index = sagas.findIndex((saga) => saga.id === currentId)
  return sagas[(index + step + sagas.length) % sagas.length]?.id ?? currentId
}
