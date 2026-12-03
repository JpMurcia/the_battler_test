import { HeroGallery } from '../heroes/HeroGallery'
import type { HeroSide } from '../heroes/heroTypes'

/** specs/026, 048. Panel «Personajes»: la galería unifica las antiguas guías de gatos y enemigos. */
export function LibraryPanel({ initialSide }: { initialSide?: HeroSide }) {
  return <HeroGallery initialSide={initialSide} />
}
