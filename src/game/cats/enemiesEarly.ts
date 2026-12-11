import { LINE, STEEL, fill, ink, oval, rays, shade, shape, tube } from './catKit.ts'
import { biped, eye, mouth, paw, type EnemySpec } from './enemyKit.ts'

/**
 * Enemigos propios de las primeras etapas: relevan a los gatos aliados que hoy hacen de rival (niveles 1 y 2 y dos
 * eventos), según la hoja aprobada `docs/design/early-enemies-sheet.html` (specs/078).
 */
const BONE = '#f2ead8'

const quadLegs = (fur: string) => ({
  legFar: paw(196, shade(fur, 0.86), 218, 16),
  legNear: paw(172, fur, 218, 17),
  armFar: paw(112, shade(fur, 0.86), 218, 16),
  armNear: paw(88, fur, 218, 17),
})

export const EARLY_ENEMIES: EnemySpec[] = [
  {
    // Releva a Gato Básico.
    id: 'enemy-chucho', fur: '#8a6a4a', body: 'biped',
    ...biped({
      fur: '#8a6a4a', cloth: '#6a3a3a', girth: 0.95, reach: 22,
      tail: tube('M112 248Q60 246 56 196Q58 176 74 172', '#8a6a4a', 16),
      item: tube('M208 232L246 160', '#7a5636', 14) + shape(oval(250, 150, 20, 26), '#7a5636', 4, -4) + fill(oval(244, 142, 4, 4) + oval(258, 158, 4, 4), BONE),
    }),
    head: (f) =>
      shape('M92 74Q56 66 48 132Q60 156 88 132Z', '#5c4430') +
      shape('M80 112Q78 58 148 56Q214 58 220 112Q220 176 150 180Q82 176 80 112Z', '#8a6a4a') +
      shape('M150 128Q172 108 222 120Q250 132 244 152Q222 176 168 170Q142 156 150 128Z', '#d8bf9a', 4, -4) + fill(oval(238, 128, 12, 9), LINE) +
      eye(f, 136, 104, 12) + eye(f, 188, 100, 11, -1) + mouth(f, 198, 154, 16) +
      shape('M184 66Q232 56 236 108Q222 122 204 100Z', '#5c4430', 4, -4),
  },
  {
    // Releva a Gato Tanque: muro.
    id: 'enemy-tortuga-muralla', fur: '#5a7a4a', body: 'quad',
    parts: {
      ...quadLegs('#7a9a5a'),
      tail: shape('M60 220L20 238L62 246Z', '#7a9a5a'),
      back: '',
      body:
        shape('M40 232Q42 96 138 92Q232 96 236 232Q140 256 40 232Z', '#8a8274') +
        ink('M52 190H224M70 146H208M104 190V236M176 190V236M138 146V190M96 146V106M180 146V106M70 190V146M208 190V146', shade('#8a8274', 0.6), 7) +
        shape('M34 228Q138 262 242 228V246Q138 276 34 246Z', '#5a7a4a', 3, -3),
    },
    head: (f) =>
      shape('M204 190Q196 128 244 122Q292 126 292 170Q288 214 240 214Q212 214 204 190Z', '#7a9a5a') + eye(f, 238, 158, 11) + eye(f, 272, 154, 9, -1) + mouth(f, 262, 192, 16) +
      shape('M208 140Q216 104 252 106Q286 108 290 142Q250 128 208 140Z', STEEL, 4, -4),
    pivots: { head: { x: 220, y: 200 }, body: { x: 140, y: 240 } },
  },
  {
    // Releva a Gato Veloz: lanza y corre.
    id: 'enemy-comadreja', fur: '#b07a3a', body: 'quad',
    parts: {
      ...quadLegs('#b07a3a'),
      tail: tube('M70 204Q16 200 20 146Q26 122 46 124', '#b07a3a', 22) + tube('M22 140Q26 122 46 124', '#3a2a20', 22),
      back: shape('M150 164Q100 150 60 168Q92 176 82 192Q122 192 152 182Z', '#c83a3a', 3, -3),
      body: shape('M58 214Q70 166 142 168Q212 166 224 200Q214 234 140 232Q70 238 58 214Z', '#b07a3a') + fill('M92 220Q140 236 200 216Q170 240 122 234Z', '#f0dcb8'),
    },
    head: (f) =>
      shape('M180 118L186 76L214 108Z', '#b07a3a', 3, -3) + shape('M238 106L268 78L264 122Z', '#b07a3a', 3, -3) +
      shape('M172 150Q174 102 224 102Q266 104 270 140L298 156Q286 180 240 184Q180 186 172 150Z', '#b07a3a') + fill('M214 160Q260 150 292 158Q270 180 232 178Z', '#f0dcb8') + fill(oval(296, 156, 8, 7), LINE) +
      fill('M178 128Q226 108 270 130L264 146Q226 130 184 148Z', '#3a2a20') + eye(f, 208, 134, 10) + eye(f, 248, 132, 9, -1) + mouth(f, 258, 170, 13),
    pivots: { head: { x: 200, y: 176 } },
  },
  {
    // Releva a Gato Pesado.
    id: 'enemy-jabali', fur: '#6a4a44', body: 'quad',
    parts: {
      ...quadLegs('#6a4a44'),
      tail: tube('M52 176Q22 168 30 142', '#6a4a44', 7),
      back: shape('M70 120L84 82L104 112L122 70L142 108L166 72L178 118Z', '#3a2a28', 4, -4),
      body: shape('M40 190Q46 100 140 100Q236 106 238 196Q228 248 138 250Q46 246 40 190Z', '#6a4a44') + ink('M70 160Q86 140 108 138', shade('#6a4a44', 1.25), 9),
    },
    head: (f) =>
      shape('M174 108L170 62L212 94Z', '#6a4a44', 3, -3) + shape('M240 96L280 70L272 122Z', '#6a4a44', 3, -3) +
      shape('M156 164Q158 94 224 94Q286 98 288 168Q282 224 224 224Q160 222 156 164Z', '#7c5a52') +
      shape(oval(262, 178, 32, 28), '#c48a7a', 4, -4) + fill(oval(252, 176, 6, 10) + oval(276, 176, 6, 10), LINE) + eye(f, 206, 138, 11) + eye(f, 250, 132, 9, -1) + (f === 'effort' ? mouth(f, 224, 206, 22) : '') +
      shape('M222 210Q196 208 192 168Q214 182 232 196Z', BONE, 2, -2) + shape('M284 204Q304 192 300 160Q286 180 274 194Z', BONE, 2, -2),
    pivots: { head: { x: 190, y: 190 } },
  },
  {
    // Releva a Gato Solar: a distancia.
    id: 'enemy-lagarto-solar', fur: '#a84a2a', body: 'biped',
    ...biped({
      fur: '#c8662a', cloth: '#a84a2a', girth: 0.9, reach: 30, bib: fill('M122 182Q150 170 178 182Q192 232 150 258Q108 232 122 182Z', '#f4c25a'),
      tail: tube('M116 252Q54 276 34 232Q28 204 52 196', '#c8662a', 18),
      item: tube('M208 244V130', '#7a5636', 10) + shape(rays(208, 106, 10, 34, 20), '#f4c25a', 3, -3) + shape(oval(208, 106, 13, 13), '#f08a24', 2, -2),
    }),
    head: (f) =>
      shape(rays(146, 112, 13, 94, 64), '#f4a82a', 5, -5) +
      shape('M92 116Q94 64 152 66Q208 68 224 112L250 130Q236 168 170 172Q96 170 92 116Z', '#c8662a') + fill('M150 146Q200 140 246 132Q232 164 178 168Z', '#f4c25a') +
      eye(f, 134, 108, 13) + eye(f, 188, 104, 12, -1) + mouth(f, 206, 150, 18) + fill(oval(236, 126, 4, 3), LINE),
  },
  {
    // Releva a Gato Blindado.
    id: 'enemy-armadillo', fur: '#7a6a7a', body: 'biped',
    ...biped({
      fur: '#a8909a', cloth: '#7a6a7a', girth: 1.14, reach: 40,
      back: shape('M60 258Q34 150 108 108Q168 96 192 150L150 262Z', '#6a5a72') + ink('M62 228Q112 214 150 232M58 192Q112 172 170 190M76 152Q122 132 182 150', shade('#6a5a72', 0.6), 8),
      tail: tube('M104 256Q60 272 36 258', '#a8909a', 14),
      item: shape(oval(222, 222, 40, 52), STEEL) + shape(oval(222, 222, 20, 28), '#c9a43a', 3, -3) + fill(oval(222, 190, 5, 5) + oval(222, 256, 5, 5), LINE),
    }),
    head: (f) =>
      shape('M96 80L92 34Q118 46 128 76Z', '#a8909a', 3, -3) + shape('M188 74L214 32Q228 56 220 90Z', '#a8909a', 3, -3) +
      shape('M88 118Q88 68 150 68Q208 70 220 112L252 150Q238 172 200 168Q92 180 88 118Z', '#a8909a') +
      eye(f, 136, 114, 11) + eye(f, 188, 112, 10, -1) + mouth(f, 214, 152, 15) + fill(oval(248, 148, 8, 7), LINE) +
      shape('M80 104Q82 50 152 48Q220 52 224 100Q152 80 80 104Z', STEEL) + ink('M152 50V86', '#c9a43a', 8),
  },
]
