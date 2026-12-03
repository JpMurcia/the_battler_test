import { type CatSpec, LINE, STEEL, WOOD, fill, ink, oval, rays, shape, tube, turn } from './catKit.ts'

const LEAF = '#5f8a3a'

/** specs/043, tanda 2: aliados de habilidades, semilla, legendarios y colaboración. */
export const ALLY_CATS: CatSpec[] = [
  {
    // Afina campanas de un martillazo.
    id: 'massive-strike-cat', fur: '#6b3a4a', pale: '#e0b8bc', eyes: 'fierce', cloth: '#4a4450', trim: '#c9a43a', girth: 1.25, reach: 34, earsOver: true,
    hat: shape('M102 74Q110 62 112 36Q116 4 150 2Q184 4 188 36Q190 62 200 74Q150 58 102 74Z', '#c08f34') + shape(oval(150, -4, 11, 9), '#c08f34', 3, -3),
    bib: ink('M112 180L130 264M188 180L172 264', '#2e2a34', 11) + shape('M136 214Q140 194 150 192Q162 194 166 214L172 226H130Z', '#d8ad4a', 3, -3) + fill(oval(150, 230, 6, 6), LINE),
    item: turn(tube('M208 262V132', WOOD, 12) + shape('M150 62H266V138H150Z', '#8a5f3c') + ink('M172 64V136M244 64V136', '#d8ad4a', 10), 14, 208, 222),
  },
  {
    id: 'zombie-hunter-cat', fur: '#5e6b2a', pale: '#d8deb0', eyes: 'fierce', cloth: '#4a3a30', trim: '#8a3a34', reach: 26, earsOver: true,
    hat: shape('M40 86Q90 46 150 48Q214 46 262 82Q226 72 206 74Q150 56 94 76Q66 74 40 86Z', '#3e2f28') + shape('M108 60L116 8Q136 18 150 6Q168 18 184 8L196 60Q150 44 108 60Z', '#3e2f28') + shape('M111 44Q150 28 193 44L196 60Q150 44 108 60Z', '#8a3a34', 3, -3),
    back: shape('M104 178Q70 220 62 270Q100 262 124 274L126 190Z', '#4a3a30') + turn(shape('M36 186H104V204H36Z', '#e8dcc0', 3, -3) + shape(oval(36, 195, 10, 13), '#d2c29c', 3, -3), -30, 70, 196),
    bib: ink('M104 188L194 258', '#8a3a34', 13) + fill(oval(128, 206, 6, 6) + oval(152, 226, 6, 6) + oval(176, 246, 6, 6), '#d8d2c0'),
    item: turn(shape('M198 206L194 84L208 46L222 84L218 206Z', '#c2ccd4') + shape('M174 200H242V214H174Z', '#8a3a34', 3, -3) + tube('M208 214V250', '#3e2f28', 8), 30, 208, 222),
  },
  {
    id: 'metal-hunter-cat', fur: '#5a6470', pale: '#c4ccd2', eyes: 'happy', cloth: '#a0682c', trim: '#d8a23a', reach: 30, earsOver: true,
    hat: ink('M72 92Q150 54 230 90', LINE, 24) + ink('M72 92Q150 54 230 90', '#4a3424', 12) + shape(oval(128, 44, 25, 24), '#d8a23a') + shape(oval(176, 43, 23, 23), '#d8a23a') + fill(oval(130, 43, 14, 14) + oval(178, 42, 12, 13), '#2e4a4a'),
    bib: shape('M116 182H184V268H116Z', '#7a4c20') + ink('M116 186L104 174M184 186L194 174', LINE, 9) + shape('M96 232Q150 250 204 232V252Q150 268 96 252Z', '#4a3424') + fill(oval(122, 250, 6, 6) + oval(176, 250, 6, 6), STEEL),
    item: turn(shape('M194 250V140Q164 122 168 86Q174 66 190 60V96L208 108L226 96V60Q244 68 248 88Q250 122 222 140V250Q208 264 194 250Z', '#98a4ae') + fill(oval(208, 236, 7, 7), LINE), 26, 208, 222),
  },
  {
    // La puerta sigue con él.
    id: 'shield-cat', fur: '#4a6d8c', pale: '#d0dce6', eyes: 'round', mark: 'mask', cloth: '#6a5c4c', trim: '#c9a43a', girth: 1.1, reach: 40,
    item: shape('M156 150Q210 96 264 150V286H156Z', '#9a6a3a') + ink('M184 134V282M210 122V282M236 134V282', '#6a4624', 6) + ink('M160 176H260M160 250H260', '#4a4e56', 12) + shape(oval(246, 214, 8, 8), '#d8ad4a', 2, -2),
    bib: shape('M100 236Q150 254 200 236V256Q150 270 100 256Z', '#4a3a2c'),
  },
  {
    id: 'summoner-cat', fur: '#5b4a8a', pale: '#dcd2ee', eyes: 'round', cloth: '#3a4a6a', trim: '#e8e2d0', reach: 28, earsOver: true,
    hat: shape('M100 72Q108 8 168 -42Q154 8 202 70Q150 52 100 72Z', '#3a4a6a') + shape('M70 82Q150 46 232 80Q232 94 224 98Q150 66 78 98Q68 92 70 82Z', '#3a4a6a') + fill(rays(146, 34, 5, 13, 5), '#e8d48a') + ink('M100 76Q150 56 204 74', '#e8e2d0', 7),
    bib: shape('M118 176Q150 200 186 176L206 264Q150 280 94 264Z', '#3a4a6a') + ink('M132 238H168V214Q150 200 132 214Z', '#e8e2d0', 5) + fill(oval(162, 228, 3, 3), '#e8e2d0'),
    item: turn(shape('M190 238V92Q190 74 208 74Q226 74 226 92V238Z', '#ece8dc') + shape('M190 190H226V238H190Z', '#8c4a5a', 3, -3), 28, 208, 222),
  },
  {
    // Paciente hasta la mitad.
    id: 'strengthen-cat', fur: '#8a4a2a', pale: '#e8bc8a', eyes: 'fierce', mark: 'stripes', cloth: '#5a2a24', trim: '#d8762c', girth: 1.2, reach: 26, earsOver: true,
    hat: shape('M106 70Q96 34 118 14Q122 32 132 34Q132 0 158 -22Q156 10 172 22Q180 14 180 0Q202 34 196 68Q150 50 106 70Z', '#cf5a28') + shape('M128 58Q126 36 146 18Q148 36 160 42Q168 36 168 30Q178 46 172 56Q150 46 128 58Z', '#e8b04a', 3, -3),
    bib: shape('M96 226Q150 244 204 226Q210 250 198 266Q150 278 102 266Q90 250 96 226Z', '#4a4e56') + ink('M122 236L116 260M150 242V268M178 236L186 258', '#d8762c', 6),
    item: shape('M180 180Q220 156 254 176Q276 196 264 232Q244 262 206 254Q176 244 172 214Q172 192 180 180Z', '#4f4a4c') + ink('M206 178Q214 198 204 218M238 178Q244 204 232 232', '#d8762c', 7) + shape('M168 212Q184 202 196 212L190 250Q176 250 166 242Z', '#38343a', 3, -3),
  },
  {
    // Fue blanco del lanzador de cuchillos.
    id: 'dodge-cat', fur: '#6e5f8c', pale: '#e4dcee', eyes: 'happy', cloth: '#c9bca0', trim: '#a33a3a', girth: 0.88, reach: 26, earsOver: true,
    hat: shape('M96 68Q80 30 42 34Q24 40 22 58Q40 52 54 66Q66 78 88 82Z', '#a33a3a') + shape('M204 66Q222 24 258 30Q276 38 276 56Q258 50 246 62Q232 76 214 80Z', '#3f7a74') + shape('M92 82Q150 50 210 80Q204 46 150 44Q98 46 92 82Z', '#c9a43a') + shape(oval(22, 62, 10, 10), '#d8b84a', 2, -2) + shape(oval(276, 60, 10, 10), '#d8b84a', 2, -2),
    bib: shape(oval(150, 222, 45, 40), '#efe8d6') + ink(oval(150, 222, 27, 24), '#a33a3a', 9) + fill(oval(150, 222, 9, 8), '#a33a3a'),
    tail: 'M116 246Q70 262 44 234Q30 208 50 186Q66 172 74 190',
    item: [20, 58].map((a) => turn(shape('M200 198L203 112L210 84L217 112L220 198Z', '#c2ccd4', 4, 0) + shape('M192 196H228V206H192Z', '#a33a3a', 2, -2), a, 208, 222)).join(''),
  },
  {
    id: 'survivor-cat', fur: '#6f6a3a', pale: '#e2dcb4', eyes: 'sleepy', cloth: '#5a7a8a', trim: '#a33a3a', girth: 1.1, reach: 44, earsOver: true,
    hat: shape('M82 88Q90 50 150 46Q212 48 220 84Q150 56 82 88Z', '#b8a06a') + ink('M110 60L104 78M136 52V68M166 52V68M194 60L200 76', '#8a7444', 6) + ink('M136 92L150 106M150 92L136 106', '#8f4748', 5),
    bib: shape('M150 184Q226 186 230 226Q226 266 150 268Q74 266 70 226Q74 186 150 184ZM150 210Q116 212 112 226Q116 240 150 242Q184 240 188 226Q184 212 150 210Z', '#efe8d6') + shape('M74 208L108 220L108 236L74 246Q66 226 74 208Z', '#b0443a', 3, -3) + shape('M226 208L192 220V236L226 246Q234 226 226 208Z', '#b0443a', 3, -3) + shape('M136 186H164L160 211H140Z', '#b0443a', 3, -3),
    item: turn(tube('M208 290V120', '#8a5f3c', 10) + shape('M208 126Q180 112 182 64Q190 30 208 26Q226 30 234 64Q236 112 208 126Z', '#b0804a') + ink('M208 48V108', '#7a5430', 5), 14, 208, 222),
  },
  {
    // Portero educado y firme.
    id: 'knockback-cat', fur: '#82583a', pale: '#e8cba4', eyes: 'sleepy', cloth: '#2e3038', trim: '#e8e2d4', girth: 1.45, reach: 40,
    hat: shape('M118 102H166Q170 122 160 132Q144 138 128 130Q116 120 118 102Z', '#22242c', 4, -4) + shape('M186 102H226Q230 120 220 130Q206 136 194 128Q184 118 186 102Z', '#22242c', 4, -4) + ink('M166 106H186M118 106L84 98', LINE, 9) + ink('M128 110H144M196 110H210', '#7f8894', 5),
    bib: shape('M122 176L150 232L180 176Z', '#e8e2d4') + shape('M150 196L122 182V212ZM150 196L180 182V212Z', '#a33a3a', 3, -3) + fill(oval(150, 244, 5, 5) + oval(150, 260, 5, 5), '#8d99a3'),
    item: shape('M176 236Q164 206 178 176Q184 170 192 176L194 196V142Q200 130 212 136L214 188L218 130Q228 118 238 130L236 190L244 142Q256 134 262 148L258 198L270 176Q284 176 280 194Q272 236 246 258Q200 264 176 236Z', '#e8e2d4') + ink('M196 224Q222 238 250 222', '#a8a08c', 6),
  },
  {
    id: 'wallet-cat', fur: '#2f5f4f', pale: '#cfe0cc', eyes: 'round', cloth: '#7a3f4a', trim: '#c9a43a', reach: 18, earsOver: true,
    hat: shape('M74 100Q110 72 150 72Q212 74 252 112Q214 104 184 102Q120 92 74 100Z', '#5f8a4a') + ink('M74 96Q150 62 230 96', LINE, 20) + ink('M74 96Q150 62 230 96', '#3a3430', 9),
    bib: shape('M118 176L150 206L184 176L194 190L166 264H134L106 190Z', '#e8e0cc') + shape('M144 200H158L164 248L151 258L138 248Z', '#c9a43a', 3, -3),
    nearItem: shape('M62 190H118V258H62Z', '#4a3a2c') + fill('M72 198H108V250H72Z', '#efe6cc') + ink('M78 212H102M78 224H102M78 236H94', '#8a7a5c', 4),
    item: shape('M196 156Q186 140 196 132H240Q250 140 240 156Q280 186 274 232Q264 262 218 262Q174 262 166 232Q160 186 196 156Z', '#b8945a') + ink('M192 158Q218 168 244 158', '#6a4a28', 9) + shape(oval(220, 214, 24, 24), '#d8b03a', 4, -4) + ink('M220 202V226', '#8a6a20', 6),
  },
  {
    id: 'anchor-cat', fur: '#3a4a5c', pale: '#c0ccd6', eyes: 'fierce', cloth: '#dcd8cc', trim: '#3a5a8a', girth: 1.4, reach: 42, earsOver: true,
    hat: shape('M104 60Q100 22 150 20Q202 22 198 58Q150 44 104 60Z', '#e4e0d4') + shape('M88 70Q150 40 214 68V84Q150 58 88 86Z', '#3a5a8a'),
    bib: ink('M92 206Q150 220 208 206M88 230Q150 244 212 230M92 252Q150 264 208 252', '#3a5a8a', 10) + shape('M110 176L150 214L192 176L206 194L164 226H138L94 194Z', '#3a5a8a'),
    back: ink('M58 180Q30 220 66 252Q92 268 112 250', LINE, 20) + ink('M58 180Q30 220 66 252Q92 268 112 250', STEEL, 7),
    item: shape('M196 258V148H176V128H196V114Q184 106 184 92Q186 72 208 72Q230 72 232 92Q232 106 220 114V128H240V148H220V258Q252 250 256 218L238 224L262 182L286 220L270 220Q264 284 208 286Q152 284 146 220L130 220L154 182L178 224L160 218Q164 250 196 258Z', '#5a646e') + fill(oval(208, 92, 9, 9), LINE),
  },
  {
    // Salió de un surco con las orejas por delante.
    id: 'seed-cat-basic', fur: '#b5842a', pale: '#f4e2ae', eyes: 'happy', cloth: '#6a8f3f', trim: LEAF, reach: 20,
    hatBack: tube('M150 56Q146 24 152 -2', LEAF, 8) + shape('M152 2Q110 12 96 -20Q134 -38 152 2Z', '#7fae4a') + shape('M152 2Q188 4 206 -30Q164 -44 152 2Z', '#7fae4a'),
    bib: shape('M106 178Q150 206 194 178L212 210L192 206L196 246L176 232L152 264L126 234L104 248L108 206L88 212Z', '#6a9a44'),
    item: turn(shape('M190 214Q184 160 196 108Q208 88 222 108Q234 160 226 214Q208 228 190 214Z', '#d0782e') + ink('M194 140H208M210 168H226M194 192H210', '#9a4f1c', 6) + shape('M208 104Q176 92 180 58Q200 62 208 84Q210 54 230 46Q238 62 222 84Q240 74 254 84Q240 108 208 104Z', '#6a9a44'), 34, 208, 222),
  },
  {
    id: 'seed-cat-wall', fur: '#6b7280', pale: '#d0d4da', eyes: 'sleepy', cloth: LEAF, trim: '#c47a8a', girth: 1.55, reach: 44, earsOver: true,
    hat: shape('M88 78Q76 56 98 48Q100 26 124 34Q136 14 154 30Q176 16 184 36Q206 32 206 54Q224 64 212 80Q150 50 88 78Z', '#4f7a34') + fill(oval(126, 46, 7, 7) + oval(172, 44, 7, 7), '#e0a0b0'),
    bib: shape('M72 196Q84 170 112 180Q132 164 152 178Q174 164 190 180Q218 172 228 198Q242 222 228 244Q222 268 194 262Q172 278 150 264Q126 278 106 262Q80 268 72 242Q58 220 72 196Z', '#4f7a34') + fill(oval(100, 206, 8, 8) + oval(150, 222, 8, 8) + oval(196, 206, 8, 8) + oval(124, 248, 8, 8) + oval(180, 248, 8, 8), '#e0a0b0') + fill(oval(100, 206, 3, 3) + oval(150, 222, 3, 3) + oval(196, 206, 3, 3) + oval(124, 248, 3, 3) + oval(180, 248, 3, 3), '#f0d878'),
    item: shape('M158 286V164L174 142L190 164V286ZM194 286V164L210 142L226 164V286ZM230 286V164L246 142L262 164V286Z', '#b88a54') + shape('M150 186H270V204H150ZM150 246H270V264H150Z', '#96683a', 3, -3),
  },
  {
    id: 'seed-cat-ranged', fur: '#2b8a99', pale: '#d4ecec', eyes: 'fierce', cloth: '#7a5a3a', trim: LEAF, girth: 0.92, reach: 36, earsOver: true,
    hat: shape('M76 92Q96 60 124 70Q138 48 158 64Q184 50 194 70Q220 66 228 90Q150 62 76 92Z', '#5f8a3a') + [[112, 62], [128, 50], [128, 72], [144, 60]].map(([x, y]) => shape(oval(x, y, 10, 10), '#6a3a78', 3, -3)).join(''),
    bib: ink('M106 182L190 256', '#4f7a34', 14) + shape('M130 196Q146 186 152 204Q142 216 130 196ZM158 222Q174 212 180 230Q168 242 158 222Z', '#7fae4a', 2, -2),
    item: turn(shape('M198 252V172Q172 156 168 100H186Q190 138 208 148Q226 138 230 100H248Q246 156 218 172V252Z', '#8a6038') + ink('M177 100Q196 132 208 128Q222 132 239 100', LINE, 11) + ink('M177 100Q196 132 208 128Q222 132 239 100', '#c8b48a', 4) + shape(oval(208, 122, 14, 14), '#5f8a3a', 3, -3), 22, 208, 222),
  },
  {
    // El reino se construyó a su alrededor.
    id: 'seed-cat-titan', fur: '#a33a3a', pale: '#ecc4a8', eyes: 'sleepy', cloth: '#6a4a30', trim: LEAF, girth: 1.65, reach: 48, earsOver: true,
    hat: shape('M84 80Q58 66 72 44Q68 18 96 18Q104 -10 132 -2Q150 -24 172 -6Q200 -12 206 14Q232 18 228 44Q240 64 216 78Q150 48 84 80Z', '#4f7a34') + fill(oval(112, 26, 8, 10) + oval(160, 12, 8, 10) + oval(194, 34, 8, 10), '#b8863a'),
    bib: shape('M72 184Q110 168 150 178Q192 168 228 184Q238 226 222 266Q150 280 78 266Q62 226 72 184Z', '#6f4e32') + ink('M104 190Q98 228 108 262M196 190Q204 228 194 262M150 186V206', '#49321f', 7) + ink(oval(150, 232, 22, 18), '#49321f', 6) + fill(oval(150, 232, 8, 6), '#49321f'),
    item: turn(shape('M188 254L180 130Q166 96 176 60L194 88L208 40L226 84L250 62Q256 104 238 132L228 254Q208 264 188 254Z', '#7a5636') + ink('M206 120V230', '#51371f', 6) + shape('M236 96Q262 74 280 92Q270 118 240 112Z', '#6a9a44', 3, -3), 16, 208, 222),
  },
  {
    // Guardián del instante en que el sol parpadea.
    id: 'legend-cat-eclipse', fur: '#2e2a4a', pale: '#b8b0d0', eyes: 'fierce', cloth: '#4a4470', trim: '#e0b040', girth: 1.1, reach: 84,
    hat: fill('M150 92Q164 70 178 92Q164 84 150 92Z', '#e0b040') + shape('M76 92Q150 52 228 90L226 76Q150 38 80 76Z', '#c9983a', 4, -4),
    back: shape('M106 178Q44 208 22 272Q52 262 70 276Q96 262 126 276L130 190Z', '#4a4470') + fill(oval(66, 244, 5, 5) + oval(92, 222, 4, 4) + oval(96, 256, 4, 4), '#e8dca8'),
    bib: shape('M112 176Q150 206 190 176L202 194Q150 232 98 194Z', '#c9983a') + shape(oval(150, 214, 15, 15), '#1f1c34', 3, -3),
    item: tube('M208 288V112', '#5a5478', 10) + shape(rays(208, 56, 14, 66, 48), '#e0b040') + shape(oval(208, 56, 42, 42), '#1f1c34', 6, -6) + fill('M178 40Q186 22 206 20Q186 34 184 56Z', '#5a5478'),
  },
  {
    // Dejó la corona y se fue a defender la muralla.
    id: 'legend-cat-supreme', fur: '#6a4a1f', pale: '#ecd6a0', eyes: 'fierce', mark: 'mask', cloth: '#8a8f98', trim: '#c9a43a', girth: 1.4, reach: 40,
    hatBack: shape('M52 132L30 102L58 96L44 64L74 70L76 40L104 56L122 28L150 48L178 28L196 56L224 40L228 70L256 64L244 96L270 104L248 134L262 164L230 164L222 190L150 198L78 190L72 164L38 164Z', '#8f3a2e'),
    back: shape('M96 178Q40 218 26 280Q70 270 100 282L134 190Z', '#8c2f3a'),
    bib: shape('M82 184Q150 170 218 184Q226 214 212 238Q150 252 88 238Q74 214 82 184Z', '#8a94a0') + shape('M128 196L150 188L172 196V220L150 234L128 220Z', '#c9a43a', 3, -3) + shape('M78 244Q150 262 222 244V262Q150 278 78 262Z', '#8c2f3a'),
    item: turn(shape('M190 206L184 78L208 30L232 78L226 206Z', '#c8d2da') + ink('M208 70V190', '#8d99a3', 6) + shape('M160 200H256V218H160Z', '#c9a43a', 3, -3) + tube('M208 218V254', '#5c2a30', 10), 22, 208, 222),
  },
  {
    // Aún no entiende la lluvia.
    id: 'collab-cat-voidwalker', fur: '#4f2e4a', pale: '#d4b8d0', eyes: 'round', mark: 'patch', cloth: '#2a2438', trim: '#5f9aa0', reach: 72,
    hatBack: shape('M58 148Q52 44 150 42Q250 44 242 148Q234 192 150 196Q66 192 58 148Z', '#2a2438'),
    back: shape('M104 178Q54 206 36 258L58 250L62 278L84 260L100 284L128 262V190Z', '#2a2438') + ink('M70 232L84 226M92 250L106 244', '#5f9aa0', 5),
    bib: shape('M104 174Q150 198 196 174L202 194Q150 222 98 194Z', '#2a2438') + shape('M140 204L158 202L166 226L150 236L136 224Z', '#5f9aa0', 3, -3),
    item: tube('M208 252V96', '#4a4a52', 7) + ink('M208 250Q208 274 228 268', LINE, 17) + ink('M208 250Q208 274 228 268', '#8a5f3c', 8) + shape('M140 102Q146 24 208 20Q284 24 296 106Q276 92 256 106Q232 90 208 106Q186 90 166 104Q152 92 140 102Z', '#4a8088') + ink('M208 24Q178 56 166 102M208 24Q240 56 256 104', '#2a5258', 6) + shape('M208 22V2', '#4a4a52'),
  },
  {
    id: 'collab-cat-star-idol', fur: '#8c5a7a', pale: '#f4dce6', eyes: 'happy', cloth: '#e8d8dc', trim: '#e0b040', girth: 0.95, reach: 34,
    hat: shape('M206 66Q170 48 176 22Q200 24 210 48Q224 20 252 26Q252 54 218 66Q246 80 236 100Q212 96 206 66Z', '#b04a72') + shape(rays(212, 62, 5, 18, 8), '#e8c24a', 3, -3) + ink('M80 108Q74 52 120 44', LINE, 18) + ink('M80 108Q74 52 120 44', '#4a4456', 8) + shape(oval(82, 122, 19, 25), '#4a4456'),
    back: shape('M112 190Q66 160 22 176Q36 190 34 200Q18 208 20 222Q40 220 48 230Q50 244 62 246Q96 236 118 214Z', '#f0e4ee'),
    bib: shape('M112 182Q150 198 188 182L192 218H108Z', '#b04a72') + shape('M104 216Q150 232 196 216L216 258Q196 250 188 266Q168 254 150 270Q132 254 112 266Q104 250 84 258Z', '#e6b8cc') + shape(rays(150, 204, 5, 14, 6), '#e8c24a', 2, -2),
    item: turn(shape('M194 250L188 140H228L222 250Q208 260 194 250Z', '#4a4456') + shape(oval(208, 112, 36, 36), '#b4bcc8') + ink('M180 104H236M184 124H232M200 80V146M220 82V144', '#7a8490', 5), 36, 208, 222),
  },
]
