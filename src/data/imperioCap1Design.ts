import type { ProceduralDesign } from './seedData'

/**
 * specs/028-ajustes-combate-mapa-disenos (US3/FR-010/FR-012). Diseño procedural propio para cada una de las 30
 * unidades nuevas de `specs/027-capitulo-1-imperio-gatos` (14 `cat-*` jugables + 16 `enemy-*`, ver ese spec §
 * data-model.md), consumido por `UnitSprite.tsx` (research.md Decisión 4) igual que `SEED_UNITS`/`SEED_ENEMIES`
 * ya hacen para el catálogo semilla. `size` replica el `width` de cada `Cat` en `src/data/cats.ts`. `primaryColor`
 * es único por unidad, así que ninguna combinación forma+rasgo+color se repite entre las 30 (FR-012) sin importar
 * cuántas compartan `baseShape`/`distinctiveFeature` — el rasgo se elige por arquetipo (research.md Decisión 5):
 * tanque → 'horns', anti-Flotante/aéreo → 'wings', defensivo → 'shield', agresivo/área → 'spikes', rápido → 'tail'.
 */
export const IMPERIO_CAP1_DESIGNS: Record<string, ProceduralDesign> = {
  // — 14 Cat jugables —
  'cat-recluta': { primaryColor: 0x5d7a94, baseShape: 'circle', size: 16, distinctiveFeature: 'none' },
  'cat-yunque': { primaryColor: 0x565f6b, baseShape: 'rect', size: 26, distinctiveFeature: 'shield' },
  'cat-sigiloso': { primaryColor: 0x5b3f94, baseShape: 'poly', size: 14, distinctiveFeature: 'tail' },
  // specs/042-unidades-mundo-cartoon (FR-005): antes 0xdc2626, duplicado exacto de `seed-enemy-red-snake` (research.md Decisión 8).
  'cat-cuchilla': { primaryColor: 0xa5512f, baseShape: 'poly', size: 20, distinctiveFeature: 'spikes' },
  'cat-forzudo': { primaryColor: 0x7d4519, baseShape: 'rect', size: 32, distinctiveFeature: 'horns' },
  'cat-verdoso': { primaryColor: 0x3f8a45, baseShape: 'circle', size: 16, distinctiveFeature: 'wings' },
  // specs/042-unidades-mundo-cartoon (FR-005): antes 0xfacc15 (= --bc-gold, color de información) → tono apagado.
  'cat-deidad': { primaryColor: 0x9c8a3c, baseShape: 'circle', size: 20, distinctiveFeature: 'crest' },
  'cat-cornamenta': { primaryColor: 0xad6a24, baseShape: 'poly', size: 15, distinctiveFeature: 'horns' },
  'cat-migratorio': { primaryColor: 0x3d82a8, baseShape: 'circle', size: 18, distinctiveFeature: 'wings' },
  'cat-centinela': { primaryColor: 0x475569, baseShape: 'rect', size: 20, distinctiveFeature: 'shield' },
  'cat-anfibio': { primaryColor: 0x2a8a7e, baseShape: 'poly', size: 18, distinctiveFeature: 'fin' },
  'cat-escamado': { primaryColor: 0x1f7a58, baseShape: 'rect', size: 24, distinctiveFeature: 'spikes' },
  'cat-coloso': { primaryColor: 0x2a3a55, baseShape: 'rect', size: 34, distinctiveFeature: 'horns' },
  'cat-veterano': { primaryColor: 0x7d766f, baseShape: 'circle', size: 16, distinctiveFeature: 'none' },

  // — 16 Cat de enemigo —
  'enemy-merodeador': { primaryColor: 0x8a4640, baseShape: 'circle', size: 16, distinctiveFeature: 'fangs' },
  'enemy-escudero': { primaryColor: 0x9c5f24, baseShape: 'rect', size: 18, distinctiveFeature: 'shield' },
  'enemy-triturador': { primaryColor: 0x5f8a24, baseShape: 'poly', size: 14, distinctiveFeature: 'fangs' },
  'enemy-rondador': { primaryColor: 0xa05024, baseShape: 'circle', size: 16, distinctiveFeature: 'tail' },
  'enemy-turba': { primaryColor: 0xa07c2c, baseShape: 'poly', size: 18, distinctiveFeature: 'spikes' },
  'enemy-planeador': { primaryColor: 0x4f8690, baseShape: 'circle', size: 22, distinctiveFeature: 'wings' },
  // specs/042-unidades-mundo-cartoon (FR-005): antes 0xf472b6 (= --bc-pink, color de información) → tono apagado.
  'enemy-saltarin-alado': { primaryColor: 0x9c4a76, baseShape: 'poly', size: 20, distinctiveFeature: 'wings' },
  'enemy-behemot-gris': { primaryColor: 0x6c737e, baseShape: 'rect', size: 30, distinctiveFeature: 'horns' },
  'enemy-carmesi': { primaryColor: 0x8a2424, baseShape: 'rect', size: 26, distinctiveFeature: 'fangs' },
  'enemy-emperador-volador': { primaryColor: 0x6c46a8, baseShape: 'circle', size: 26, distinctiveFeature: 'crest' },
  'enemy-foca-blindada': { primaryColor: 0x2c4482, baseShape: 'circle', size: 30, distinctiveFeature: 'shield' },
  'enemy-boxeador': { primaryColor: 0x74302a, baseShape: 'rect', size: 32, distinctiveFeature: 'spikes' },
  'enemy-embestida': { primaryColor: 0xa46024, baseShape: 'poly', size: 32, distinctiveFeature: 'horns' },
  'enemy-instructor-feroz': { primaryColor: 0x5c2420, baseShape: 'rect', size: 34, distinctiveFeature: 'fangs' },
  'enemy-unicornio-guerra': { primaryColor: 0xa8924a, baseShape: 'poly', size: 36, distinctiveFeature: 'horns' },
  'enemy-la-mascara': { primaryColor: 0x2a2430, baseShape: 'rect', size: 44, distinctiveFeature: 'crest' },
}
