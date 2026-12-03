import { type CatSpec, EDGE, LINE, STEEL, WOOD, fill, ink, oval, rays, shape, tube, turn } from './catKit.ts'

/** specs/050: las doce unidades iniciales. */
export const STARTER_CATS: CatSpec[] = [
  {
    id: 'basic-cat', earsOver: true, reach: 10, fur: '#9a7c50', pale: '#ecdcb8', eyes: 'round', cloth: '#d8cdb4', trim: '#a0522d',
    hatBack: shape('M106 66Q92 16 124 14Q132 -8 152 2Q174 -8 182 14Q212 16 196 66Z', '#e8e0cc') ,
    hat: shape('M88 78Q150 48 212 76L208 50Q150 26 92 52Z', '#e8e0cc'),
    bib: shape('M122 186H182Q192 236 186 268Q150 274 118 266Q112 226 122 186Z', '#f0e9d8') + ink('M124 236Q152 246 184 236', '#a0522d', 7),
    item: turn(tube('M208 262V120', WOOD, 11) + shape('M176 118Q172 52 208 48Q246 52 240 118Q208 132 176 118Z', '#b98a55') + ink('M196 70V106M220 70V106', '#8a6238', 5), 26, 208, 222),
  },
  {
    id: 'tank-cat', reach: 42, fur: '#6b7078', pale: '#b9bcc0', eyes: 'sleepy', mark: 'spots', cloth: '#54493f', trim: '#a08a5e', girth: 1.5,
    item: '',
    nearItem: '',
    bib: '',
    tail: 'M92 252Q42 262 36 222Q34 194 54 186',
  },
  {
    id: 'speed-cat', fur: '#b8692a', pale: '#f0d2a2', eyes: 'happy', mark: 'stripes', cloth: '#4a6670', trim: '#a33a3a', girth: 0.82,
    bib: shape('M100 178Q150 200 200 176Q208 196 196 204Q150 220 104 204Z', '#a8403a'),
    back: tube('M104 192Q60 176 14 196', '#a8403a', 18) + tube('M104 200Q66 204 34 228', '#a8403a', 14),
    tail: 'M116 246Q70 258 40 250Q22 244 18 262',
    nearItem: ink('M98 178L178 244', LINE, 16) + ink('M98 178L178 244', '#5c3f28', 7) + shape('M152 226H214Q220 250 210 274H156Q146 250 152 226Z', '#8a6238') + shape('M158 224L166 204L206 208L210 228Z', '#ece4d0') + ink('M152 240Q184 258 214 240', LINE, 6),
    item: turn(shape('M204 198H258V234H204Z', '#f0e8d4') + ink('M206 200L231 220L256 200', LINE, 6) + fill(oval(231, 222, 7, 7), '#a8403a'), -14, 208, 222),
  },
  {
    id: 'heavy-cat', reach: 8, fur: '#63402f', pale: '#b48a68', eyes: 'fierce', cloth: '#8c8468', trim: '#4a3a2a', girth: 1.4,
    bib: ink('M112 176L124 264M188 176L178 264', '#3f3428', 12) + shape('M92 238Q150 256 210 238V260Q150 276 92 260Z', '#3f3428'),
    back: shape('M44 196Q10 172 8 120Q10 84 34 78L22 56Q44 44 66 56L60 78Q96 96 98 146Q98 188 78 204Z', '#d9cdb0') + ink('M30 80Q46 86 62 78', '#7a5636', 9) + ink('M30 130L58 126M32 150L54 148', '#a39578', 7),
    item: shape('M192 198Q236 184 250 210Q258 240 232 250Q200 256 190 234Z', '#c7b48a') + ink('M216 206V222M232 206V222', LINE, 5) + shape('M180 208Q196 200 204 212L200 246Q186 248 178 238Z', '#8c7a52'),
  },
  {
    id: 'solar-cat', reach: 62, fur: '#a8862e', pale: '#f2e2b0', eyes: 'round', mark: 'mask', cloth: '#c9bda0', trim: '#a8452a',
    hat: shape('M76 88Q148 50 226 86L224 72Q150 34 80 70Z', '#8f3f2a') + shape(oval(176, 62, 15, 15), '#e2b84a', 4, -4),
    bib: shape('M112 176Q150 206 188 176L198 194Q150 230 102 194Z', '#8f3f2a') + ink('M150 214V262', '#8f3f2a', 12),
    item: tube('M208 284V96', '#7a4a2a', 11) + shape(rays(208, 58, 10, 58, 36), '#e0b040') + shape(oval(208, 58, 26, 26), '#d4762c', 6, -6),
  },
  {
    id: 'armored-cat', earsOver: true, reach: 26, fur: '#8f4a34', pale: '#e0b494', eyes: 'sleepy', cloth: '#8f4a34', trim: STEEL, girth: 1.3,
    hatBack: '',
    hat: shape('M78 92Q80 34 150 32Q222 34 224 92Q190 76 180 78L182 112L168 112L166 78Q120 74 78 92Z', STEEL) + shape('M132 36L150 2L168 36Z', '#8f4a34') + fill(oval(98, 76, 5, 5) + oval(130, 62, 5, 5) + oval(206, 74, 5, 5), LINE),
    bib: shape('M98 180Q150 168 204 180Q220 212 204 236Q150 246 96 236Q82 212 98 180Z', STEEL) + ink('M150 178V238', LINE, 6) + fill(oval(112, 198, 5, 5) + oval(190, 198, 5, 5) + oval(112, 222, 5, 5) + oval(190, 222, 5, 5), LINE) + fill('M118 250Q150 258 182 250Q172 266 150 266Q128 266 118 250Z', '#e0b494'),
    item: turn(tube('M208 252V168', WOOD, 11) + shape('M172 120H252V172H172Z', '#6e7880') + ink('M190 122V170M234 122V170', LINE, 6), 30, 208, 222),
    nearItem: '',
  },
  {
    id: 'frost-cat', earsOver: true, reach: 22, fur: '#4f8ca3', pale: '#e4f0f2', eyes: 'round', mark: 'mask', cloth: '#6a7fa0', trim: '#e4f0f2',
    hat: shape('M100 78Q100 22 150 18Q200 22 206 76Q150 50 100 78Z', '#8c4652') + ink('M122 30L118 60M150 24V56M180 30L184 58', '#6a3240', 7) + shape('M74 92Q150 54 228 90Q232 72 222 66Q150 36 80 68Q70 76 74 92Z', '#e8e2d4') + shape(oval(150, 12, 24, 22), '#e8e2d4'),
    bib: shape('M106 176Q150 196 194 176Q204 192 194 202Q150 218 106 202Q96 190 106 176Z', '#8c4652') + shape('M116 200L144 208L136 256L108 248Z', '#8c4652'),
    item: turn(shape('M206 214Q176 170 194 112Q206 82 216 82Q230 84 238 112Q252 170 222 214L240 246L208 238L182 248Z', '#a9d6de') + fill(oval(218, 112, 7, 7), LINE) + ink('M196 136Q216 146 236 134M194 164Q214 174 236 162', '#6ba3b4', 7) + fill('M200 178L208 196L214 178Z', '#f4fbfc'), 34, 208, 222),
  },
  {
    id: 'weaken-cat', reach: 8, fur: '#75598f', pale: '#d8cbe0', eyes: 'sleepy', mark: 'patch', cloth: '#54463f', trim: '#b59a5a',
    hat: `<g fill="#dfe9ea" fill-opacity=".45">` + `<path d="${oval(146, 120, 29, 27)}" ${EDGE}/><path d="${oval(208, 120, 24, 27)}" ${EDGE}/></g>` + ink('M175 116H184M117 116L82 106', LINE, 9),
    bib: shape('M112 174L150 212L188 174L198 190L156 240H144L102 190Z', '#b59a5a'),
    item: shape('M128 204Q164 190 188 212Q214 190 262 204V262Q214 250 188 270Q164 250 128 262Z', '#7a3f3a') + fill('M140 202Q166 196 188 216V256Q164 240 140 250ZM250 202Q212 196 188 216V256Q212 240 250 250Z', '#f0e6cc') + ink('M188 214V258', LINE, 6) + ink('M150 214L176 222M150 230L176 238M202 222L238 212M202 238L238 228', '#8a7a5c', 5),
  },
  {
    id: 'slow-cat', earsOver: true, reach: 8, fur: '#4a5f7d', pale: '#b4c0cc', eyes: 'sleepy', cloth: '#b8a888', trim: '#3a3a3a', 
    bib: ink('M106 196Q150 206 194 196M104 222Q150 234 198 222M104 248Q150 258 198 248', '#6a5c48', 12),
    hat: shape('M84 78Q92 34 150 32Q210 34 218 74Q150 52 84 78Z', '#b8a888') + ink('M96 62Q150 38 208 60', '#6a5c48', 9),
    backPivot: { x: 162, y: 250 },
    back: ink('M124 270Q96 290 74 262', LINE, 22) + ink('M124 270Q96 290 74 262', STEEL, 8) + shape(oval(40, 244, 38, 38), '#474c56') + fill(oval(48, 228, 9, 6), '#8d99a3'),
    tail: 'M116 244Q70 238 66 196Q66 172 84 168',
    item: ink('M208 222L236 198', LINE, 16) + shape('M236 154a32 32 0 1 1 -1 0ZM236 170a16 16 0 1 0 1 0Z', STEEL) + turn(shape('M228 214H242V274H268V262H254V252H264V240H242Z', '#b59a4a'), -14, 236, 214),
  },
  {
    id: 'zombie-ward-cat', reach: 8, fur: '#3d3350', pale: '#a89cb4', eyes: 'fierce', cloth: '#4f3a2e', trim: '#b59a4a',
    hatBack: shape('M54 150Q44 46 150 44Q256 46 244 152Q236 192 150 196Q62 192 54 150Z', '#5a6b4f'),
    hat: '',
    back: shape('M104 176Q50 214 36 276Q70 270 96 282Q150 268 206 282Q216 268 222 276Q216 214 192 176Z', '#5a6b4f'),
    bib: shape('M104 174Q150 196 196 174L200 192Q150 218 100 192Z', '#5a6b4f') + shape(oval(150, 202, 11, 11), '#b59a4a', 3, -3),
    tail: 'M108 256Q56 270 40 232Q34 204 52 196',
    item: tube('M208 252L238 128', WOOD, 10) + ink('M238 128Q252 108 264 130', LINE, 11) + shape('M240 132H288V140L292 196H236L240 140Z', '#f2d680') + fill('M264 150Q280 172 264 188Q248 172 264 150Z', '#cf6a2c') + shape('M234 188H294V204H234ZM242 130L252 112H276L286 130Z', '#4a4a52'),
  },
  {
    id: 'triple-strike-cat', reach: 20, fur: '#3a3a42', pale: '#e9e6de', eyes: 'happy', mark: 'tuxedo', cloth: '#e0dccf', trim: '#8c3f52', girth: 0.9,
    bib: shape('M106 222Q150 240 194 222L198 252Q150 264 104 252Z', '#8c3f52') + shape('M112 244L96 292L118 284L130 250Z', '#8c3f52') + ink('M150 182V216', '#8c3f52', 8),
    hat: shape('M204 64Q232 30 264 44Q252 66 232 72Q258 86 250 104Q222 100 204 72Z', '#8c3f52'),
    item: [34, 64, 94].map((a) => turn(shape('M198 204L201 96L209 66L217 96L220 204Z', '#c3ccd2', 4, 0) + shape('M188 200H230V210H188Z', '#b59a4a', 3, -3), a, 208, 222)).join(''),
    tail: 'M114 248Q58 250 54 198Q54 156 24 152',
  },
  {
    id: 'lucky-cat', earsOver: true, reach: 14, fur: '#4b7d4a', pale: '#e2e8c4', eyes: 'happy', cloth: '#6a3d5a', trim: '#c9a43a',
    hat: shape('M116 62Q110 4 150 4Q190 4 184 62Q150 72 116 62Z', '#4a3550') + shape('M114 46Q150 58 186 46V64Q150 74 114 64Z', '#b8923a') + shape('M28 72Q60 48 96 62Q150 80 206 62Q246 48 276 72Q236 100 150 98Q66 100 28 72Z', '#4a3550'),
    bib: shape('M112 174L150 214L188 174L196 192L158 230H142L104 192Z', '#b8923a') + fill(oval(150, 246, 6, 6), '#b8923a'),
    item: shape(oval(250, 186, 46, 46), '#c9a43a') + ink(oval(250, 186, 29, 29), '#8a6a20', 6) + fill('M228 200V170L240 180H260L272 170V200Q250 216 228 200Z', '#8a6a20'),
  },
]

// El Tanque lleva su muro: escudo grande sujeto por delante.
const TANK_WALL =
  shape('M176 132H196V146H212V132H234V146H250V132H272V286H176Z', '#8a8478') +
  ink('M178 180H270M178 218H270M178 254H270M214 182V216M240 220V252M204 220V252M226 256V284', '#4e4a42', 6)
STARTER_CATS[1].item = TANK_WALL
STARTER_CATS[1].bib = shape('M84 232Q150 250 216 232V256Q150 272 84 256Z', '#a08a5e')
