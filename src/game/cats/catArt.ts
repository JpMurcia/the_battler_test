import { buildCat, type CatArt } from './catKit.ts'
import { ALLY_CATS } from './catsAllies.ts'
import { buildCatForm, CAT_FORMS } from './catForms.ts'
import { CHAPTER1_CATS } from './catsChapter1.ts'
import { ENEMIES } from './enemies.ts'
import { EARLY_ENEMIES } from './enemiesEarly.ts'
import { SEA_ENEMIES } from './enemiesSea.ts'
import { buildEnemy } from './enemyKit.ts'
import { STARTER_CATS } from './catsStarter.ts'

export { CAT_CANVAS, CAT_FEET_Y, type CatArt, type CatPart, type CatPartId } from './catKit.ts'

export const CAT_ART: Record<string, CatArt> = Object.fromEntries(
  [...[...STARTER_CATS, ...CHAPTER1_CATS, ...ALLY_CATS].map(buildCat), ...[...ENEMIES, ...SEA_ENEMIES, ...EARLY_ENEMIES].map(buildEnemy)].map((art) => [art.id, art]),
)

export type CatForm = 'Base' | 'Second' | 'True'

/** specs/043 (FR-010): las formas con dibujo propio, por clave `unidad@forma`. */
export const CAT_FORM_ART: Record<string, CatArt> = Object.fromEntries(
  [...CHAPTER1_CATS, ...ALLY_CATS]
    .filter((spec) => CAT_FORMS[spec.id])
    .flatMap((spec) => (['Second', 'True'] as const).map((form) => [`${spec.id}@${form}`, buildCatForm(spec, form)])),
)

/** Clave del dibujo de una unidad en una forma; sin dibujo propio de esa forma, el de la base. */
export function getArtKey(catId: string, form: CatForm = 'Base'): string {
  const key = `${catId}@${form}`
  return CAT_FORM_ART[key] ? key : catId
}

export const getCatArt = (key: string): CatArt | undefined => CAT_ART[key] ?? CAT_FORM_ART[key]

export type CatFace = 'neutral' | 'effort' | 'blink'

/** Dibujo completo, sin la etiqueta `<svg>`. */
export function composeCat(art: CatArt, face: CatFace = 'neutral'): string {
  return art.parts.map((part) => (face === 'neutral' ? part.svg : part[face]) ?? part.svg).join('')
}
