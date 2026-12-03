import { buildCat, fill, ink, LINE, oval, rays, shape, STEEL, tube, turn, WOOD, type CatArt, type CatSpec } from './catKit.ts'

/** Dibujo que una forma suma a su gato; nunca cambia pelaje, proporciones ni el objeto que ya llevaba. */
export type FormPiece = Partial<Record<'hatBack' | 'hat' | 'bib' | 'back' | 'nearItem' | 'item', string>>
export interface CatForms {
  second: FormPiece
  true: FormPiece
}

const pad = (color: string) => shape('M72 196Q76 164 112 168Q128 182 120 206Q92 214 72 196Z', color) + shape('M228 196Q224 164 188 168Q172 182 180 206Q208 214 228 196Z', color)
const flower = (x: number, y: number, color: string, r = 9) =>
  fill([0, 72, 144, 216, 288].map((a) => oval(x + r * Math.sin((a * Math.PI) / 180), y - r * Math.cos((a * Math.PI) / 180), r * 0.9, r * 0.9)).join(''), LINE) +
  fill([0, 72, 144, 216, 288].map((a) => oval(x + r * Math.sin((a * Math.PI) / 180), y - r * Math.cos((a * Math.PI) / 180), r * 0.58, r * 0.58)).join(''), color) +
  fill(oval(x, y, r * 0.5, r * 0.5), '#e8c24a')
const bubble = (x: number, y: number, r: number, color: string) => shape(oval(x, y, r, r), color, 3, -3) + fill(oval(x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.22), '#f4f8e8')
const tree = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">${shape('M-6 0V-18H6V0Z', WOOD, 2, -2)}${shape('M0 -78L26 -14H-26Z', '#4f7a3a')}</g>`

/** specs/043, tanda 4: motivos tomados del relato de cada forma (`src/data/presentation/allies.ts`). La verdadera conserva la pieza anterior. */
export const CAT_FORMS: Record<string, CatForms> = {
  'cat-yunque': {
    // Le templaron el lomo.
    second: { back: shape('M60 214Q28 180 44 136L64 150L76 122L96 146L118 124L124 206Z', STEEL), bib: pad('#8d99a3') },
    // Sobre él se forjó la puerta de la Ciudadela.
    true: { hat: shape('M84 78V30Q88 -14 150 -16Q212 -14 216 30V76Q150 46 84 78Z', '#8a5f3c') + ink('M118 58V0M150 50V-10M182 56V0', '#5c3c22', 7) + ink('M88 34H212', '#4a525c', 12) + shape(oval(150, 34, 13, 13), '#d8ad4a', 3, -3) },
  },
  'cat-sigiloso': {
    // La sombra se jubiló: lleva capa.
    second: { back: shape('M106 176Q44 196 10 276Q34 268 46 286Q66 266 88 284Q104 268 128 276L132 188Z', '#3a3448'), bib: shape('M96 178Q150 206 204 178L208 198Q150 228 92 198Z', '#3a3448') },
    true: { hat: shape('M70 100Q70 40 150 38Q230 40 230 98Q150 66 70 100Z', '#2c2838') + shape('M150 -24Q108 -10 112 34Q118 58 150 60Q182 58 190 34Q192 -10 150 -24Q176 2 168 28Q150 40 132 28Q124 2 150 -24Z', '#c9c0d8', 3, -3), nearItem: turn(shape('M78 236L80 168L92 120L104 168L106 236Z', '#b8c2ca', 4, 0) + shape('M70 230H114V242H70Z', '#a33a3a', 3, -3), -28, 92, 236) },
  },
  'cat-cuchilla': {
    second: { back: turn(tube('M70 200V128', '#5c3f28', 10) + shape(oval(70, 92, 50, 48), '#4a4f58') + ink(oval(70, 92, 33, 31), '#6a717c', 6), -24, 100, 210), bib: pad('#98a4ae') + shape('M128 188Q150 178 172 188L174 216Q150 228 126 216Z', '#98a4ae', 3, -3) },
    true: { hat: shape('M96 66Q70 30 98 10Q104 -22 138 -18Q160 -38 184 -16Q216 -16 212 14Q228 40 204 64Q150 44 96 66Z', '#f2efe6') + shape('M96 78V56Q150 36 206 54V76Q150 54 96 78Z', '#e0d8c8', 3, -3) + ink('M128 44V10M152 40V2M178 42V10', '#b8b0a0', 5), nearItem: turn(tube('M92 250V216', '#5c3f28', 10) + shape('M54 120H112V212Q84 222 54 212Z', '#b4bec6') + fill(oval(68, 138, 6, 6), LINE), -22, 92, 236) },
  },
  'cat-forzudo': {
    // Levantó la carpa entera.
    second: { back: shape('M96 170Q30 196 8 280Q30 270 48 284Q70 268 94 282L132 190Z', '#b8403a') + fill('M80 188Q44 222 34 274Q44 274 48 282L58 272Q66 226 98 190ZM106 192Q84 236 82 272L94 280L108 270Z', '#efe6d0') },
    // Sostiene una torre.
    true: { hatBack: shape('M106 60L112 -38H100V-84H118V-70H136V-84H164V-70H182V-84H200V-38H188L194 60Z', '#8a8478') + fill('M140 10V-14Q150 -28 160 -14V10Z', LINE) + ink('M116 -30H184M112 22H132M172 34H190', '#5a554c', 6), hat: shape('M92 70Q150 34 210 68V86Q150 58 92 88Z', '#8c2f3a') },
  },
  'cat-verdoso': {
    // Burbujea cuando está contento.
    second: { back: bubble(50, 150, 22, '#9fcf5a') + bubble(24, 102, 15, '#9fcf5a') + bubble(66, 88, 11, '#9fcf5a') + tube('M96 190Q70 150 78 112', '#4f7a3a', 6) + shape('M70 116Q66 82 80 76Q94 82 88 116Z', '#7a5636', 3, -3) },
    // Crecen flores donde escupe.
    true: { hat: ink('M84 78Q150 34 218 76', LINE, 17) + ink('M84 78Q150 34 218 76', '#4f7a3a', 8) + flower(92, 66, '#e08aa4', 13) + flower(126, 46, '#f2ead8', 14) + flower(166, 42, '#e0b050', 14) + flower(204, 60, '#e08aa4', 13), bib: flower(100, 214, '#f2ead8', 10) + flower(202, 206, '#e08aa4', 10) },
  },
  'cat-cornamenta': {
    // En mayo, flores.
    second: { hatBack: flower(74, -24, '#e08aa4', 15) + flower(46, -14, '#f2ead8', 12) + flower(228, -24, '#e08aa4', 15) + flower(256, -14, '#f2ead8', 12) + flower(88, 18, '#e0b050', 11) + flower(216, 18, '#e0b050', 11) },
    // El bosque lo sigue.
    true: { back: shape('M104 178Q56 168 24 196Q34 204 20 218Q34 226 12 246Q34 250 24 270Q50 264 56 284Q78 266 98 282Q110 268 128 272L134 190Z', '#4f7a3a') + ink('M98 194Q58 220 44 258M112 214Q92 244 88 266', '#35542a', 6), hatBack: tube('M66 2Q40 -30 36 -62M236 2Q262 -30 266 -62', '#8f7452', 9) },
  },
  'cat-migratorio': {
    second: { back: shape('M120 176Q72 148 34 120Q50 118 40 102Q62 108 64 92Q94 116 134 168Z', '#c8d4dc') + ink('M60 120L104 152', '#8fa3b0', 6), bib: shape('M104 178Q150 206 196 178L200 200Q150 224 100 200Z', '#a33a3a') + shape('M108 194Q70 216 50 250Q72 246 80 264Q104 240 124 206Z', '#a33a3a', 4, -4) },
    // La grulla le cedió la punta.
    true: { hat: shape('M150 54Q128 12 88 -14Q122 -14 142 12Q134 -28 154 -62Q170 -28 164 12Q184 -14 216 -18Q180 10 166 54Z', '#eef2f4') + shape(oval(157, 46, 14, 13), '#a33a3a', 3, -3) },
  },
  'cat-centinela': {
    // La torre le hizo un hueco con su forma.
    second: { back: shape('M38 284V142H56V126H74V142H92V126H110V142H124V284Z', '#8a8478') + ink('M40 180H120M40 222H120M78 144V178M62 182V220M98 182V220', '#5a554c', 6) },
    true: { hat: tube('M150 10V-70', WOOD, 8) + shape('M154 -72Q190 -86 224 -66Q206 -52 224 -34Q190 -50 154 -30Z', '#a33a3a') + shape(oval(150, 28, 24, 20), '#f2ead8', 3, -3) + fill(oval(153, 28, 11, 13), '#c9843a') + fill(oval(154, 28, 5, 8), LINE), nearItem: ink('M88 236V212', LINE, 8) + shape('M66 236H112L106 284H72Z', '#4a4f58', 3, -3) + fill('M78 246H100L97 274H81Z', '#f0c85a') },
  },
  'cat-anfibio': {
    // Respira con calma.
    second: { nearItem: shape('M88 168Q146 170 146 222Q146 276 88 278Q34 276 32 222L78 216L34 206Q44 170 88 168Z', '#5f9a44') + ink('M88 222L122 192M88 222L126 244M88 222L86 262', '#3f6a2c', 5) + flower(60, 262, '#e8a4bc', 10) },
    // El delta cambia cuando él lo pide.
    true: { back: shape('M120 200Q70 190 44 128Q36 92 60 74Q50 108 82 118Q60 60 106 48Q92 84 126 110Q140 160 132 200Z', '#5fa8c0') + ink('M64 128Q84 168 116 184M98 94Q104 124 124 146', '#d8ecf0', 6), hat: shape('M112 58L104 12L130 32L150 -2L172 30L196 10L190 56Q150 40 112 58Z', '#c8a85a') + fill(oval(150, 34, 8, 8), '#5fa8c0') },
  },
  'cat-escamado': {
    // Las escamas crecieron.
    second: { back: shape('M108 180L72 160L80 188L38 182L62 208L18 214L54 232L16 250L60 254L36 278L96 270L132 190Z', '#b8692f'), bib: pad('#2f9468') + ink('M88 184Q96 194 104 184M196 184Q204 194 212 184', '#14523a', 5) },
    // Lo invitan a sus cumpleaños.
    true: { back: shape('M112 190Q92 110 8 84Q22 104 10 122Q30 126 26 146Q46 146 46 166Q68 164 76 184Z', '#c9643a') + ink('M100 178Q72 130 24 98M84 172L44 150', '#7a3420', 6), hat: [[112, 46], [150, 38], [188, 44]].map(([x, y]) => shape(`M${x - 7} ${y}V${y - 46}H${x + 7}V${y}Z`, '#f2ead8', 2, -2) + shape(`M${x} ${y - 78}Q${x + 16} ${y - 56} ${x} ${y - 48}Q${x - 16} ${y - 56} ${x} ${y - 78}Z`, '#e8b04a', 2, -2)).join('') },
  },
  'cat-coloso': {
    // Anda despacio: le creció un bosque encima.
    second: { back: tree(46, 166, 1) + tree(84, 150, 0.8), bib: tree(98, 178, 0.75) + tree(206, 180, 0.75) },
    // Las nubes le tapan los pies.
    true: { hat: shape('M60 58Q44 34 70 24Q80 0 108 14Q130 -8 152 14Q178 -6 196 16Q224 4 232 28Q254 42 234 58Q150 36 60 58Z', '#e4e8ee') + ink('M96 36Q110 26 122 36M176 34Q190 24 204 34', '#a8b2c0', 6), bib: shape('M54 286Q30 284 38 266Q44 248 68 256Q84 240 106 254Q128 240 150 256Q174 240 196 254Q216 240 234 258Q260 252 264 270Q264 286 246 288Z', '#e4e8ee') },
  },
  'cat-garrochista': {
    // Inventó la puntería.
    second: { back: turn(shape('M40 120H92V222Q66 232 40 222Z', '#7a5230') + tube('M54 122V70M70 122V58M84 122V74', WOOD, 5) + shape('M54 52L64 78H44ZM70 38L80 66H60ZM84 56L94 82H74Z', '#8a8f94', 2, -2), -16, 70, 180), bib: ink('M112 178Q150 214 190 178', '#4a3424', 6) + fill('M122 192l12 -3l-2 22ZM144 202l12 0l-6 24ZM168 190l11 4l-8 20Z', '#efe6d0') + ink('M122 192l12 -3l-2 22ZM144 202h12l-6 24ZM168 190l11 4l-8 20Z', LINE, 4) },
    // Las paredes van por el tomo nueve.
    true: { hat: shape('M94 62Q44 52 34 4Q32 -26 52 -34Q58 8 104 34Z', '#efe6d0') + shape('M204 58Q254 48 264 0Q264 -30 244 -36Q238 6 194 32Z', '#efe6d0') + shape('M88 78Q84 24 150 18Q214 22 212 76Q150 44 88 78Z', '#7a5230') + fill(oval(124, 46, 8, 9) + oval(176, 44, 8, 9), LINE) + ink('M150 30V48', '#efe6d0', 6), bib: ink('M112 246L124 232L136 246M146 250Q158 236 170 250M180 244V228M174 234H186', '#8c2f2a', 6) },
  },
  'seed-cat-titan': {
    // Los cartógrafos se lo agradecieron con un puente.
    second: { back: shape('M14 284V222Q30 180 74 176Q118 180 130 222V284H104V236Q74 196 42 236V284Z', '#8a8478') + ink('M20 222L42 232M48 186L58 204M96 186L90 204', '#5a554c', 6), bib: shape('M96 172Q98 152 116 152Q136 152 138 172Z', '#b8503a', 3, -3) + shape('M110 172H124V190H110Z', '#efe6d0', 2, -2) },
    // Donde echa raíces nadie pasa hambre.
    true: { hat: shape('M66 70Q28 60 44 28Q34 -10 76 -18Q90 -62 130 -46Q156 -76 186 -48Q226 -54 232 -14Q266 -2 254 30Q268 60 230 70Q150 36 66 70Z', '#5f8a3a') + [[84, 22], [122, -14], [166, -22], [206, 4], [224, 40], [150, 18]].map(([x, y]) => shape(oval(x, y, 13, 13), '#c8503a', 3, -3)).join(''), bib: tube('M92 262Q60 262 44 284M208 262Q240 262 256 284M150 268V288', '#6f4e32', 8) },
  },
  'legend-cat-eclipse': {
    // Dos parpadeos seguidos: dos lunas.
    second: { back: shape('M40 96Q-6 108 -2 158Q10 198 56 190Q24 176 24 144Q22 114 40 96Z', '#d8d0e8') + fill(oval(60, 136, 6, 6) + oval(38, 144, 4, 4), '#e8dca8'), bib: shape('M120 244Q150 258 180 244L184 262Q150 274 116 262Z', '#c9983a', 3, -3) },
    // Guarda la luz de todos los días que ha apagado.
    true: { hatBack: shape(rays(150, 104, 18, 158, 124), '#e0b040') + shape(oval(150, 104, 112, 106), '#f0d88a') },
  },
  'legend-cat-supreme': {
    // Convirtió la corona en campana.
    second: { nearItem: shape(oval(54, 276, 13, 11), '#8a6a3c', 2, -2) + shape('M4 266Q20 242 18 214Q24 178 54 174Q86 178 92 214Q90 242 106 266Q56 282 4 266Z', '#d8ad4a') + ink('M22 238Q56 250 88 238', '#a8802c', 6) },
    // La ciudad da un paso detrás de él.
    true: { back: tube('M44 286V-30', WOOD, 9) + shape('M44 -34H-34L-16 14L-38 62H44Z', '#8c2f3a') + shape('M-12 34V8H-2V18H8V8H18V18H26V8H34V34Z', '#e0b040', 2, -2), bib: pad('#c9a43a') },
  },
}

/** Gato con las piezas de su forma. */
export function buildCatForm(spec: CatSpec, form: 'Second' | 'True'): CatArt {
  const forms = CAT_FORMS[spec.id]
  if (!forms) return buildCat(spec)
  const pieces = form === 'True' ? [forms.second, forms.true] : [forms.second]
  const join = (key: keyof FormPiece, base: string | undefined, under = false) => {
    const added = pieces.map((piece) => piece[key] ?? '').join('')
    return (under ? added + (base ?? '') : (base ?? '') + added) || undefined
  }
  return buildCat({
    ...spec,
    hatBack: join('hatBack', spec.hatBack, true),
    hat: join('hat', spec.hat),
    bib: join('bib', spec.bib),
    back: join('back', spec.back, true),
    nearItem: join('nearItem', spec.nearItem),
    item: join('item', spec.item) ?? spec.item,
  })
}
