import { type CatSpec, LINE, STEEL, WOOD, fill, flat, ink, oval, shape, tube, turn } from './catKit.ts'

const MOUSTACHE = (color: string) => shape('M186 150Q170 138 150 146Q136 152 130 142Q132 166 154 168Q176 168 186 156Q198 168 214 166Q232 162 232 142Q226 152 214 146Q198 138 186 150Z', color, 4, -4)

/** specs/043, tanda 1: los 15 aliados del Capítulo 1. */
export const CHAPTER1_CATS: CatSpec[] = [
  {
    // Le tocó un cazo en el reparto de cascos.
    id: 'cat-recluta', fur: '#5d7a94', pale: '#d5dee4', eyes: 'round', cloth: '#7d6a48', trim: STEEL, earsOver: true, reach: 60,
    hat: shape('M96 70Q96 22 150 20Q204 22 204 70Q150 52 96 70Z', '#8a8f94') + shape('M84 64Q150 42 216 64V78Q150 56 84 78Z', '#a5abb0') + tube('M86 52Q60 40 34 50', '#5c4434', 10),
    bib: ink('M118 178L186 262', '#4e3d28', 13) + shape('M92 240Q150 256 208 240V258Q150 272 92 258Z', '#4e3d28'),
    item: tube('M208 284V112', WOOD, 9) + shape('M208 52L228 104Q208 124 188 104Z', STEEL),
  },
  {
    // Servía de yunque cuando el yunque se rompió.
    id: 'cat-yunque', fur: '#565f6b', pale: '#aeb4ba', eyes: 'fierce', cloth: '#6a4a34', trim: STEEL, girth: 1.4, reach: 40,
    bib: shape('M104 178H196Q212 226 202 268Q150 278 98 268Q88 226 104 178Z', '#6a4a34') + ink('M112 196V250M188 196V250', '#472f20', 6),
    item: shape('M150 168H262Q264 194 232 200Q228 226 250 240V262H168V240Q190 226 186 200Q154 196 150 168Z', '#3f4650') + fill('M160 176H254Q252 182 246 184H164Z', '#707a86') + shape('M150 168Q126 166 112 178Q128 190 152 188Z', '#3f4650'),
  },
  {
    id: 'cat-sigiloso', fur: '#5b3f94', pale: '#c9bddc', eyes: 'fierce', cloth: '#2c2838', trim: '#a33a3a', girth: 0.84, reach: 16,
    hat: fill('M70 132Q110 150 150 148Q200 150 232 130Q228 168 190 180Q150 186 110 178Q76 164 70 132Z', '#2c2838') + ink('M72 132Q110 150 150 148Q200 150 230 130', LINE, 8) + ink('M74 144Q84 170 112 178Q150 186 190 178Q222 166 228 140', LINE, 8),
    back: tube('M104 178Q62 160 24 174', '#2c2838', 14) + tube('M104 186Q66 190 34 212', '#2c2838', 12),
    bib: shape('M100 218Q150 238 200 218L202 238Q150 258 98 238Z', '#a33a3a'),
    tail: 'M116 248Q76 262 48 246Q26 232 30 206',
    item: turn(shape('M202 208L200 136Q210 96 220 82Q230 120 216 208Z', '#b8c2ca', 5, 0) + shape('M188 204H230V216H188Z', '#a33a3a', 3, -3), 62, 208, 222),
  },
  {
    id: 'cat-cuchilla', fur: '#a5512f', pale: '#f0cfa8', eyes: 'happy', mark: 'stripes', cloth: '#e4dfd2', trim: '#a33a3a', reach: 24,
    hat: shape('M70 104Q100 74 150 72Q206 72 231 102Q230 70 208 58Q150 36 92 58Q70 72 70 104Z', '#3f5a7a') + shape('M80 76Q50 66 34 82Q48 90 56 104Q72 100 80 76Z', '#3f5a7a') + fill(oval(106, 72, 5, 5) + oval(150, 60, 5, 5) + oval(196, 72, 5, 5), '#e8e2d4'),
    bib: shape('M120 180H184Q194 232 188 270Q150 276 114 268Q108 226 120 180Z', '#f2efe6') + ink('M120 228H186', '#a33a3a', 8),
    item: turn(tube('M208 250V196', '#5c3f28', 12) + shape('M184 86H262V184Q222 196 192 186Z', '#b4bec6') + fill(oval(246, 106, 7, 7), LINE) + fill('M190 178Q222 188 256 178V186Q222 196 192 186Z', '#e8eef2'), 14, 208, 222),
  },
  {
    id: 'cat-forzudo', fur: '#7d4519', pale: '#d9b48a', eyes: 'round', cloth: '#7d4519', trim: '#8c2f3a', girth: 1.55, reach: 34,
    hat: MOUSTACHE('#2e2018'),
    bib: shape('M84 224Q150 244 216 224Q222 252 212 266Q150 280 88 266Q78 250 84 224Z', '#8c2f3a') + ink('M100 226Q96 194 116 176', LINE, 26) + ink('M100 226Q96 194 116 176', '#8c2f3a', 14) + shape(oval(150, 240, 14, 12), '#b59a4a', 3, -3),
    item: tube('M208 208V232', '#4a4f58', 10) + turn(tube('M152 222H262', '#8d99a3', 9) + shape(oval(146, 222, 30, 34), '#3f444e') + shape(oval(268, 222, 30, 34), '#3f444e'), -8, 208, 222),
  },
  {
    // Cayó en una marmita y se la dejó puesta.
    id: 'cat-verdoso', fur: '#3f8a45', pale: '#cfe3a8', eyes: 'sleepy', mark: 'spots', cloth: '#3c3f48', trim: '#8fbf4a', girth: 1.1, reach: 20,
    bib: shape('M84 190Q150 208 216 190Q232 238 200 268Q150 280 100 268Q68 238 84 190Z', '#3c3f48') + shape('M76 182Q150 200 224 182V200Q150 218 76 200Z', '#555a64') + shape('M100 196Q104 224 114 222Q124 220 122 200ZM150 202Q154 240 164 238Q176 234 172 202Z', '#8fbf4a', 3, -3),
    item: turn(shape('M196 190V156H190V144H228V156H222V190Q250 206 246 236Q242 258 209 258Q176 258 172 236Q170 206 196 190Z', '#c8d8d0') + fill('M180 216Q210 226 240 216Q244 250 209 252Q174 250 180 216Z', '#8fbf4a') + fill(oval(200, 234, 6, 6) + oval(220, 240, 4, 4), '#dff0a8') + flat('M196 128H222V146H196Z', '#8a5f3c'), 18, 208, 222),
  },
  {
    id: 'cat-deidad', fur: '#9c8a3c', pale: '#f2e8c4', eyes: 'sleepy', cloth: '#e4dcc8', trim: '#8c4452', reach: 26,
    hatBack: ink(oval(150, 2, 46, 13), LINE, 22) + ink(oval(150, 2, 46, 13), '#e0bc5a', 8),
    hat: fill(oval(172, 78, 10, 10), '#8c4452'),
    bib: shape('M118 176Q150 200 186 176L208 264Q150 280 92 264Z', '#e4dcc8') + shape('M116 176L190 264Q170 274 148 272L98 196Z', '#8c4452'),
    item: shape('M150 206H268Q266 246 236 254H182Q152 246 150 206Z', '#b08a4a') + shape('M172 204Q186 172 222 180Q236 186 240 200L262 182Q264 204 254 210Z', '#7fa6b0') + fill(oval(192, 192, 4, 5), LINE),
  },
  {
    id: 'cat-cornamenta', fur: '#ad6a24', pale: '#f0d8ae', eyes: 'fierce', cloth: '#5c6a3a', trim: '#7a5636', girth: 0.9, reach: 20, earsOver: true,
    hatBack: tube('M112 54Q70 26 74 -22M84 18Q58 10 48 -12M188 54Q232 26 228 -22M218 18Q244 10 254 -12', '#8f7452', 11),
    hat: shape('M78 82Q150 40 224 82L218 66Q150 30 84 66Z', '#5c6a3a') + flat('M96 66Q104 46 122 52Q116 70 96 66ZM140 50Q152 34 166 46Q156 60 140 50ZM186 56Q202 44 212 60Q198 70 186 56Z', '#7f9448'),
    bib: shape('M108 176Q150 202 192 176Q206 198 196 214Q150 234 104 214Q94 196 108 176Z', '#7a5636'),
    item: turn(tube('M208 276V118', '#7a5636', 10) + shape('M208 50L226 110Q208 126 190 110Z', '#8f7452') + shape('M214 168Q240 152 250 168Q240 184 214 178Z', '#7f9448', 3, -3), 34, 208, 222),
  },
  {
    id: 'cat-migratorio', fur: '#3d82a8', pale: '#e6eef2', eyes: 'round', mark: 'mask', cloth: '#8a5f3c', trim: '#e0d4b8', reach: 14,
    hat: shape('M76 100Q72 44 150 42Q226 44 226 94Q206 66 150 66Q98 66 76 100Z', '#7a4f2e') + shape(oval(126, 66, 21, 17), '#a9d0d8', 5, -5) + shape(oval(178, 64, 19, 16), '#a9d0d8', 5, -5) + shape('M76 94Q66 130 84 150Q96 136 94 104Z', '#7a4f2e'),
    earsOver: true,
    back: shape('M112 188Q60 150 4 158Q18 172 22 182Q8 186 4 198Q22 202 32 212Q24 222 26 232Q80 240 116 220Z', '#dfe6ea') + ink('M34 182L84 192M42 210L88 206', '#8fa3b0', 6),
    bib: shape('M112 176L150 198L188 176Q204 200 192 214Q150 222 108 214Q96 198 112 176Z', '#e0d4b8'),
    item: turn(ink('M208 250V90', LINE, 16) + shape('M208 232Q164 190 178 112Q190 70 220 48Q248 96 240 150Q234 200 208 232Z', '#e8e2d0') + ink('M210 236Q206 150 218 70M206 180L188 160M210 150L190 126M210 180L230 158M212 150L232 124', '#a88f5c', 5), 30, 208, 222),
  },
  {
    id: 'cat-centinela', fur: '#475569', pale: '#b8c0ca', eyes: 'sleepy', cloth: '#6a6258', trim: '#a33a3a', girth: 1.15, reach: 30, earsOver: true,
    hat: shape('M92 72V12H114V28H138V12H162V28H186V12H208V72Q150 54 92 72Z', '#8a8478') + ink('M96 46H204M124 46V62M172 46V62', '#5a554c', 6),
    bib: shape('M98 182Q150 196 202 182V252Q150 268 98 252Z', '#8c3f3a') + shape('M134 208V190H142V200H158V190H166V208V240H134Z', '#d8b860', 3, -3),
    item: turn(tube('M150 222H262', WOOD, 13) + tube('M240 172Q268 196 262 222Q268 248 240 272', '#4a4f58', 8) + ink('M240 172L186 222L240 272', '#e8e2d0', 4) + shape('M262 212L296 222L262 232Z', STEEL, 3, -3), -6, 208, 222),
  },
  {
    id: 'cat-anfibio', fur: '#2a8a7e', pale: '#d0ead8', eyes: 'round', cloth: '#b8a85a', trim: '#6a9a3a', reach: 66,
    hat: shape('M72 94Q74 34 150 34Q226 36 228 92Q150 56 72 94Z', '#6a8f3a') + shape(oval(112, 30, 25, 25), '#7fa548') + shape(oval(186, 28, 25, 25), '#7fa548') + fill(oval(118, 28, 12, 14) + oval(192, 26, 12, 14), '#f4f0dc') + fill(oval(122, 28, 6, 9) + oval(196, 26, 6, 9), LINE),
    earsOver: false,
    hatBack: shape('M80 90L40 46Q42 30 58 32L112 60Z', '#2a8a7e') + shape('M214 88L252 42Q266 34 268 50L232 96Z', '#2a8a7e'),
    bib: shape('M104 214Q150 232 196 214Q206 250 194 264Q150 276 106 264Q94 250 104 214Z', '#7fa548') + fill(oval(124, 244, 8, 7) + oval(168, 248, 7, 6), '#5a7a34'),
    tail: 'M112 248Q62 270 34 246Q24 230 40 218',
    item: tube('M208 284V112', '#8a6a3c', 9) + shape('M166 60L178 70V104H198V50L208 34L218 50V104H238V70L250 60V124Q208 140 166 124Z', '#c8a85a'),
  },
  {
    // Disfraz de dragón con la cremallera atascada.
    id: 'cat-escamado', fur: '#1f7a58', pale: '#d8e0a8', eyes: 'happy', cloth: '#1f7a58', trim: '#c9843a', girth: 1.3, reach: 22, earsOver: true,
    hatBack: shape('M56 120L34 94L62 84L48 54L80 52L80 20L108 36L126 2L150 28L174 2L192 36L214 22L222 56Z', '#b8692f'),
    hat: shape('M70 108Q66 46 150 44Q232 46 230 100Q226 78 206 70Q150 52 98 72Q76 84 70 108Z', '#2f9468') + fill(oval(132, 58, 6, 4) + oval(172, 56, 6, 4), LINE) + flat('M108 70L116 92L126 68ZM144 64L152 86L162 64ZM182 66L190 88L200 70Z', '#f0ead2'),
    bib: shape('M118 178H186Q200 230 184 268Q150 276 118 268Q104 226 118 178Z', '#d8c878') + ink('M116 204H190M112 228H194M114 250H190', '#a8944a', 6) + ink('M150 180V220', STEEL, 6) + fill(oval(150, 222, 7, 8), '#c9c0a0'),
    tail: 'M104 256Q50 276 26 240Q14 214 24 190',
    item: turn(tube('M208 254V150', '#8a5f3c', 9) + shape('M208 164Q164 150 172 104Q186 116 190 96Q186 66 214 40Q214 72 232 84Q240 74 240 62Q262 116 232 152Q222 162 208 164Z', '#c9643a') + shape('M208 156Q188 144 196 120Q208 126 212 100Q234 124 222 148Z', '#e8b84a', 3, -3), 28, 208, 222),
  },
  {
    // La cumbre le cabe encima.
    id: 'cat-coloso', fur: '#2a3a55', pale: '#8f9cb0', eyes: 'sleepy', cloth: '#4a4a44', trim: '#8a8478', girth: 1.65, reach: 48,
    hatBack: shape('M96 64L120 10L138 26L154 -22L176 12L188 2L208 64Z', '#6f7378'),
    hat: fill('M132 18L154 -18L172 8L162 22L152 10L142 26Z', '#eef2f4') + ink('M154 -22L138 26L120 10M154 -22L176 12', LINE, 9),
    back: shape('M54 196L34 168L60 148L78 164L98 142L116 176L108 206Z', '#6f7378'),
    bib: shape('M78 180Q100 160 122 178Q116 206 92 206Z', '#6f7378') + shape('M178 178Q202 160 224 180Q212 206 186 206Z', '#6f7378') + shape('M74 238Q150 258 226 238L222 262Q150 280 78 262Z', '#5c4a38') + fill(oval(120, 254, 7, 5) + oval(182, 254, 7, 5), '#b8ae98'),
    item: turn(tube('M208 262V176', WOOD, 13) + shape('M164 176L154 118L176 78L222 70L258 98L262 154L240 182Z', '#7f8288') + ink('M176 112L200 130L194 158M232 96L240 124', '#54585e', 7), 18, 208, 222),
  },
  {
    id: 'cat-veterano', fur: '#7d766f', pale: '#e8e2d8', eyes: 'sleepy', mark: 'tuxedo', cloth: '#4f5c48', trim: '#b59a4a', reach: 52,
    hat: MOUSTACHE('#e8e2d8') + shape('M60 84Q96 30 156 36Q214 34 244 78Q200 62 150 66Q104 66 60 84Z', '#4f5c48') + shape('M86 58Q94 14 150 14Q204 14 214 54Q150 36 86 58Z', '#4f5c48') + shape(oval(168, 40, 11, 11), '#b59a4a', 3, -3) + ink('M128 92L142 108', '#8f4748', 5),
    hatBack: shape('M86 70L66 22Q70 8 84 14L124 48Z', '#7d766f') + shape('M190 46L226 12Q238 8 238 24L228 78Z', '#7d766f'),
    bib: ink('M150 180V262', '#2f3a2c', 6) + [[118, 206], [134, 206], [118, 226], [134, 226]].map(([x, y]) => shape(oval(x, y, 8, 8), y > 210 ? STEEL : '#b59a4a', 2, -2)).join('') + shape('M98 244Q150 260 204 244V260Q150 276 98 260Z', '#5c4434'),
    item: turn(tube('M208 250V168', '#3a3c42', 10) + shape(oval(208, 118, 52, 50), '#3a3c42') + fill(oval(208, 118, 34, 32), '#565a62') + fill('M186 116Q192 96 212 102Q232 104 228 124Q218 140 200 134Q186 130 186 116Z', '#f4f0e4') + fill(oval(208, 118, 9, 8), '#d8a83a'), 22, 208, 222),
  },
  {
    id: 'cat-garrochista', fur: '#8f7a3a', pale: '#ead8a8', eyes: 'round', cloth: '#a8743a', trim: '#4a3424', girth: 0.95, reach: 30, earsOver: true,
    hat: shape('M84 80L76 50L98 58L104 28L128 46L146 18L164 46L188 26L194 56L220 50L214 78Q150 46 84 80Z', '#4f3826') + shape('M112 42Q104 30 116 26Q122 16 130 26L180 44Q192 38 194 50Q200 60 186 62Q180 66 176 58L128 40Q118 50 112 42Z', '#ece4cc', 3, -3),
    bib: shape('M108 176L196 206L204 250L188 242L176 268L154 252L132 272L118 250L100 258Q96 220 108 176Z', '#b8843f') + fill(oval(130, 214, 9, 7) + oval(166, 230, 10, 8) + oval(128, 244, 8, 6) + oval(184, 216, 6, 5), '#5c3f24'),
    item: turn(tube('M208 300V48', '#8a6a3c', 8) + shape('M208 -14L228 34L214 54H200L188 34Z', '#8a8f94') + ink('M196 56H220M198 68H218', '#d8c8a0', 6), 40, 208, 222),
  },
]
