import { LINE, fill, ink, oval, rays, shade, shape, tube } from './catKit.ts'
import { eye, mouth, type EnemyBody, type EnemySpec, type Face } from './enemyKit.ts'

/**
 * specs/075. Enemigos del Archipiélago de Verano y de los eventos, desde la hoja aprobada
 * (`docs/design/archipelago-enemies-sheet.html`). La hoja dibuja mirando a la izquierda; los enemigos del juego miran
 * a la derecha, así que cada pieza y cada pivote se reflejan sobre el lienzo de 300.
 */
type Pt = { x: number; y: number }
type Parts = EnemySpec['parts']

const BONE = '#f2ead8'
const MIRROR = 'matrix(-1 0 0 1 300 0)'
const at = (x: number, y: number): Pt => ({ x, y })

interface SheetEnemy {
  id: string
  /** Color de la ficha y del diseño de respaldo: el del dibujo, apagado como el resto de pelajes (043 FR-002). */
  fur: string
  body: EnemyBody
  parts: Parts
  head: (face: Face) => string
  pivots: Partial<Record<keyof Parts | 'head', Pt>>
  /** Escala desde los pies (150, 290); la Calabacita es el Calabazón pequeño. */
  scale?: number
}

function fromSheet({ id, fur, body, parts, head, pivots, scale = 1 }: SheetEnemy): EnemySpec {
  const transform = scale === 1 ? MIRROR : `${MIRROR} translate(150 290) scale(${scale}) translate(-150 -290)`
  const wrap = (svg: string) => (svg ? `<g transform="${transform}">${svg}</g>` : '')
  const place = ({ x, y }: Pt): Pt => at(300 - (150 + (x - 150) * scale), 290 + (y - 290) * scale)
  return {
    id,
    fur,
    body,
    head: (face) => wrap(head(face)),
    parts: Object.fromEntries(Object.entries(parts).map(([key, svg]) => [key, wrap(svg ?? '')])),
    pivots: Object.fromEntries(Object.entries(pivots).map(([key, point]) => [key, place(point!)])),
  }
}

/** Ojo saltón del cangrejo, sobre su antena. */
const stalkEye = (f: Face, x: number, y: number) => fill(oval(x, y, 16, 16), '#f4e6b8') + ink(oval(x, y, 16, 16), LINE, 6) + (f === 'blink' ? ink(`M${x - 10} ${y + 2}Q${x} ${y + 8} ${x + 10} ${y + 2}`, LINE, 6) : fill(oval(x - 2, y + 2, 7, 9), LINE))

const crabRed = '#d9542f'
const crabLeg = (x: number, i: number) => {
  const d = `M${x} 230Q${x + (i < 2 ? -24 : 24)} 250 ${x + (i < 2 ? -18 : 18)} 286`
  return ink(d, LINE, 18) + ink(d, shade(crabRed), 9)
}
const crabClaw = (x: number, flip: number) =>
  shape(`M${x} 170Q${x - 60 * flip} 150 ${x - 70 * flip} 104Q${x - 30 * flip} 86 ${x - 16 * flip} 120Q${x - 6 * flip} 96 ${x + 18 * flip} 108Q${x + 20 * flip} 150 ${x} 170Z`, crabRed, 6 * flip, -6)

const pumpkin = '#f08a24'
const pumpkinHead = (f: Face) =>
  shape('M70 120Q64 60 150 58Q236 60 230 120Q232 180 150 182Q68 180 70 120Z', pumpkin) +
  ink('M110 62Q100 120 112 178M190 62Q200 120 188 178M150 58V182', shade(pumpkin, 0.7), 6) +
  shape('M142 60Q140 30 164 22L170 30Q154 38 156 60Z', '#4a7a2a', 3, -3) +
  (f === 'blink' ? ink('M98 112L126 108M174 108L202 112', '#2a1a10', 8) : fill('M96 100L126 96L112 124ZM174 96L204 100L188 124Z', '#2a1a10') + fill(oval(112, 108, 4, 4) + oval(188, 108, 4, 4), '#ffd24a')) +
  (f === 'effort' ? fill('M92 140Q150 196 208 140L194 170L176 158L164 180L150 164L136 180L124 158L106 170Z', '#2a1a10') : fill('M96 144Q150 176 204 144L190 160L176 150L164 164L150 152L136 164L124 150L110 160Z', '#2a1a10'))
const pumpkinParts: Parts = {
  legFar: tube('M178 250V288', '#3a2f4a', 14),
  legNear: tube('M120 250V288', '#3a2f4a', 14),
  body: shape('M94 252Q88 180 150 176Q214 180 206 252Z', '#4a3a6a'),
  armFar: tube('M200 196Q240 190 256 220', '#c9a24a', 10) + fill('M248 210L256 222L264 214', '#c9a24a'),
  armNear: tube('M100 196Q60 190 44 220', '#c9a24a', 10) + fill('M36 214L44 222L52 210', '#c9a24a'),
}
const pumpkinPivots = { legFar: at(178, 250), legNear: at(120, 250), body: at(150, 262), armFar: at(200, 196), armNear: at(100, 196), head: at(150, 176) }

export const SEA_ENEMIES: EnemySpec[] = [
  // Muro barato: aguanta y pellizca.
  fromSheet({
    id: 'enemy-cangrejo-tenaza', fur: '#a8452a', body: 'crawl',
    parts: {
      back: [70, 110, 190, 230].map(crabLeg).join(''),
      armFar: crabClaw(236, -1),
      body: shape('M50 214Q56 150 150 146Q244 150 250 214Q244 250 150 254Q56 250 50 214Z', crabRed) + ink('M92 226Q150 244 208 226', shade(crabRed, 0.6), 7),
      armNear: crabClaw(70, 1),
    },
    head: (f) => ink('M120 150L108 110M176 150L188 110', LINE, 10) + stalkEye(f, 106, 104) + stalkEye(f, 190, 104) + mouth(f, 150, 196, 16),
    pivots: { back: at(150, 240), armFar: at(236, 170), body: at(150, 250), armNear: at(70, 170), head: at(150, 150) },
  }),
  // Voladora rápida: roba y huye.
  fromSheet({
    id: 'enemy-gaviota-ladrona', fur: '#6a7682', body: 'wing',
    parts: {
      back: shape('M180 150Q250 70 296 92Q262 116 250 160Z', '#8d99a3'),
      legFar: tube('M164 250V286', '#f0a030', 6),
      legNear: tube('M136 250V286', '#f0a030', 6),
      body: shape('M86 196Q90 136 150 132Q214 134 226 186Q210 244 150 250Q96 248 86 196Z', '#eef2f6') + shape('M150 196Q186 182 204 204Q184 226 150 214Z', '#8a5a2a', 3, -3) + ink('M160 196L196 212', '#c9a43a', 6),
      armNear: shape('M96 170Q34 120 8 150Q44 166 70 210Z', '#8d99a3', 5, -5) + fill('M20 152L8 150L18 162ZM34 140L26 132L40 142Z', LINE),
    },
    head: (f) => shape('M90 128Q92 72 140 70Q186 74 188 124Q170 148 136 148Q100 146 90 128Z', '#eef2f6') + eye(f, 112, 104, 11) + (f === 'effort' ? shape('M80 104L14 104L82 120Z', '#f0a030', 3, -3) + shape('M80 124L18 140L82 136Z', '#f0a030', 3, -3) : shape('M80 110L18 122L82 134Z', '#f0a030', 3, -3) + fill('M30 122L80 124L80 128Z', '#c04a2a')),
    pivots: { back: at(200, 150), legFar: at(164, 250), legNear: at(136, 250), body: at(150, 200), armNear: at(92, 176), head: at(140, 146) },
  }),
  // Flota y escupe tinta que ralentiza.
  fromSheet({
    id: 'enemy-pulpo-tintero', fur: '#6e3a88', body: 'float',
    parts: {
      legFar: [110, 190].map((x, i) => tube(`M${x} 200Q${x + (i ? -20 : 20)} 240 ${x} 270Q${x - 14} 284 ${x + 6} 290`, shade('#8a4aa8', 0.85), 16)).join(''),
      legNear: [70, 150, 230].map((x, i) => tube(`M${x} 200Q${x + (i === 1 ? 20 : -20)} 240 ${x} 270Q${x - 14} 284 ${x + 6} 290`, '#8a4aa8', 16)).join(''),
      body: shape('M60 170Q54 60 150 54Q246 60 240 170Q230 214 150 216Q70 214 60 170Z', '#8a4aa8') + fill(oval(110, 80, 14, 10) + oval(190, 100, 10, 8) + oval(150, 64, 8, 6), shade('#8a4aa8', 1.2)),
      item: shape(oval(36, 230, 22, 18), '#1e1a2a', 3, -3) + fill(oval(30, 224, 6, 4), '#4a4060'),
    },
    head: (f) => eye(f, 112, 140, 15) + eye(f, 186, 140, 13, -1) + mouth(f, 150, 186, 12),
    pivots: { legFar: at(150, 206), legNear: at(150, 206), body: at(150, 190), item: at(70, 200), head: at(150, 150) },
  }),
  // Lento; sus púas paran los primeros golpes.
  fromSheet({
    id: 'enemy-erizo-coral', fur: '#a84a62', body: 'crawl',
    parts: {
      tail: shape(rays(150, 210, 18, 108, 70), '#2a2f5a', 6, -6),
      legNear: tube('M96 270V288M204 270V288', '#2a2f5a', 8),
      body: shape(oval(150, 212, 74, 66), '#e86a8a') + fill(oval(120, 186, 12, 8) + oval(180, 236, 10, 7), shade('#e86a8a', 1.15)),
    },
    head: (f) => eye(f, 124, 204, 13) + eye(f, 178, 204, 12, -1) + mouth(f, 150, 240, 14),
    pivots: { tail: at(150, 210), legNear: at(150, 270), body: at(150, 270), head: at(150, 214) },
  }),
  // Ataca en grupo con su gancho de abordaje.
  fromSheet({
    id: 'enemy-rata-corsaria', fur: '#5f574e', body: 'biped',
    parts: {
      tail: tube('M196 236Q262 250 270 200Q272 170 250 160', '#d9a08a', 8),
      legFar: tube('M172 250V288', shade('#3a3a46', 0.86), 14),
      legNear: tube('M124 250V288', '#3a3a46', 14),
      body: shape('M100 252Q96 176 150 170Q208 176 204 252Z', '#2a4f8a') + fill('M104 204Q150 220 200 204V220Q150 236 104 220Z', '#e8e0cc'),
      armNear: tube('M108 196Q72 210 60 190', '#7c7266', 12) + ink('M64 186Q40 196 38 176Q40 160 56 164', '#a8b0b8', 9),
    },
    head: (f) =>
      shape('M84 120Q82 70 150 66Q210 70 216 118Q212 168 150 170Q96 168 84 120Z', '#7c7266') + shape(oval(206, 74, 22, 20), '#7c7266', 3, -3) + fill(oval(206, 74, 11, 10), '#d9a08a') +
      shape('M78 112L38 128L80 140Z', '#7c7266', 3, -3) + fill(oval(42, 128, 7, 7), LINE) + eye(f, 112, 104, 11) + fill(oval(160, 104, 14, 13), LINE) + ink('M146 94L222 70', LINE, 6) + mouth(f, 104, 146, 12) +
      shape('M80 84Q150 20 222 82Q186 72 150 72Q112 72 80 84Z', '#b83a3a', 4, -4) + fill(oval(236, 74, 8, 12), '#b83a3a'),
    pivots: { tail: at(196, 236), legFar: at(172, 250), legNear: at(124, 250), body: at(150, 262), armNear: at(108, 196), head: at(150, 170) },
  }),
  // Jefe del Archipiélago: el ancla barre la orilla.
  fromSheet({
    id: 'enemy-capitan-ancla', fur: '#2a3858', body: 'biped',
    parts: {
      legFar: tube('M190 250V288', shade('#2a2f3a', 0.86), 22),
      legNear: tube('M118 250V288', '#2a2f3a', 22),
      body: shape('M60 256Q50 150 150 140Q252 150 244 256Z', '#24345a') + fill('M140 150H160V250H140Z', '#c9a43a') + fill(oval(150, 180, 6, 6) + oval(150, 214, 6, 6), '#f2d26a'),
      item: tube('M256 150V262', '#6a747e', 12) + shape('M226 262Q256 296 286 262L276 254Q256 274 236 254Z', '#8d99a3', 3, -3) + shape(oval(256, 142, 16, 16), '#8d99a3', 3, -3) + fill(oval(256, 142, 7, 7), LINE),
    },
    head: (f) => {
      const tusks = 'M86 140Q80 182 92 196Q100 178 104 146ZM120 142Q118 186 128 198Q136 180 136 146Z'
      return (
        shape('M60 110Q58 50 150 46Q244 50 242 112Q240 168 150 172Q62 168 60 110Z', '#8a6a52') + (f === 'effort' ? mouth(f, 110, 152, 24) : '') + shape('M74 132Q100 112 150 128Q120 150 74 132Z', '#e0d4c0', 3, -3) +
        fill(tusks, BONE) + ink(tusks, LINE, 5) + eye(f, 104, 96, 12) + eye(f, 168, 96, 11, -1) + shape('M78 116Q96 100 120 112Q100 130 78 116Z', '#5a4030', 2, -2) +
        shape('M50 56Q150 -10 252 56Q212 44 150 44Q90 44 50 56Z', '#1e1e28') + shape('M70 54Q150 0 232 54L220 66Q150 40 82 66Z', '#1e1e28', 3, -3) + fill('M138 26L162 26L150 42Z', BONE)
      )
    },
    pivots: { legFar: at(190, 250), legNear: at(118, 250), body: at(150, 262), item: at(256, 160), head: at(150, 150) },
  }),
  // Halloween: al caer deja una Calabacita.
  fromSheet({ id: 'enemy-calabazon', fur: '#a0581f', body: 'biped', parts: pumpkinParts, head: pumpkinHead, pivots: pumpkinPivots }),
  fromSheet({ id: 'enemy-calabacita', fur: '#98602a', body: 'biped', parts: pumpkinParts, head: pumpkinHead, pivots: pumpkinPivots, scale: 0.62 }),
  // Navidad: lanza bolas que congelan.
  fromSheet({
    id: 'enemy-muneco-escarcha', fur: '#5a7a96', body: 'crawl',
    parts: {
      tail: shape('M190 140L222 196L204 200L184 150Z', '#c83a3a', 3, -3),
      armFar: tube('M202 160Q236 150 254 128', '#6a4a2a', 6),
      body: shape(oval(150, 238, 72, 52), '#f1f6fc') + shape(oval(150, 158, 54, 44), '#f1f6fc') + fill(oval(150, 152, 6, 6) + oval(150, 176, 6, 6) + oval(150, 232, 6, 6), '#2a2f3a') + shape('M96 132Q150 150 204 132L206 150Q150 170 94 150Z', '#c83a3a', 3, -3),
      armNear: tube('M98 160Q60 140 40 120', '#6a4a2a', 6) + shape(oval(38, 116, 14, 14), '#cfe6ff', 2, -2),
    },
    head: (f) =>
      shape(oval(150, 90, 44, 40), '#f1f6fc') + eye(f, 128, 84, 10) + eye(f, 168, 84, 9, -1) + shape('M126 100L70 108L126 112Z', '#f08a24', 2, -2) +
      (f === 'effort' ? fill(oval(146, 124, 12, 8), '#2a2f3a') : fill(oval(124, 122, 3, 3) + oval(136, 126, 3, 3) + oval(150, 128, 3, 3) + oval(164, 126, 3, 3), '#2a2f3a')) +
      shape('M108 56H192V64H108Z', '#2a2f3a', 2, -2) + shape('M120 60V18H180V60Z', '#2a2f3a') + fill('M120 46H180V54H120Z', '#2a8a4a'),
    pivots: { tail: at(192, 144), armFar: at(202, 160), body: at(150, 280), armNear: at(98, 160), head: at(150, 128) },
  }),
  // Primavera: vuela y debilita con su polen.
  fromSheet({
    id: 'enemy-abejorro-polen', fur: '#8a7a2a', body: 'wing',
    parts: {
      back: shape('M150 110Q170 40 230 50Q236 100 176 132Z', '#d8eefc', 4, -4),
      legFar: tube('M180 252V282', '#2a2230', 5),
      legNear: tube('M130 252V282', '#2a2230', 5),
      body:
        shape('M80 190Q82 128 160 124Q236 128 240 190Q236 250 160 254Q84 250 80 190Z', '#f2c43a') + fill('M150 128Q138 190 152 252L174 252Q160 190 172 126ZM206 140Q192 190 204 242L222 230Q212 190 222 150Z', '#2a2230') +
        shape('M236 186L268 192L236 200Z', '#2a2230', 2, -2) + fill(oval(52, 214, 6, 6) + oval(36, 234, 5, 5) + oval(60, 246, 4, 4), '#f6e07a'),
      armNear: shape('M120 116Q90 46 40 60Q40 110 104 134Z', '#d8eefc', 4, -4),
    },
    head: (f) => ink('M70 124Q56 92 40 88M98 122Q104 90 120 80', LINE, 6) + fill(oval(40, 86, 8, 8) + oval(122, 78, 8, 8), '#2a2230') + shape(oval(84, 164, 48, 44), '#f2c43a') + eye(f, 72, 156, 12) + eye(f, 108, 156, 10, -1) + mouth(f, 84, 186, 12),
    pivots: { back: at(162, 124), legFar: at(180, 252), legNear: at(130, 252), body: at(160, 190), armNear: at(112, 126), head: at(100, 170) },
  }),
]
