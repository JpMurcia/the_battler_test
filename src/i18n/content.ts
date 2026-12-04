import { useMetaStore } from '../state/useMetaStore'
import type { Locale } from './translations'

/**
 * specs/054 (FR-003). Nombres y descripciones cortas del contenido (gatos, enemigos, etapas, objetos, misiones…)
 * en los cuatro idiomas. Los datos siguen escritos en español y la clave es ese texto, así que los datos, las pruebas
 * y el guardado no cambian. Un texto sin entrada se muestra tal cual. Los relatos de la galería quedan fuera.
 */
type Other = [en: string, zh: string, fr: string]

const COLUMN: Record<Exclude<Locale, 'es'>, 0 | 1 | 2> = { en: 0, zh: 1, fr: 2 }

const CONTENT: Record<string, Other> = {
  // Gatos
  'Gato Básico': ['Basic Cat', '基础猫', 'Chat de base'],
  'Gato Tanque': ['Tank Cat', '坦克猫', 'Chat tank'],
  'Gato Veloz': ['Swift Cat', '迅捷猫', 'Chat véloce'],
  'Gato Pesado': ['Heavy Cat', '重击猫', 'Chat lourd'],
  'Gato Solar': ['Solar Cat', '太阳猫', 'Chat solaire'],
  'Gato Blindado': ['Armored Cat', '装甲猫', 'Chat blindé'],
  'Gato Escarcha': ['Frost Cat', '冰霜猫', 'Chat de givre'],
  'Gato Debilitador': ['Weakener Cat', '弱化猫', 'Chat affaiblisseur'],
  'Gato Grillete': ['Shackle Cat', '镣铐猫', 'Chat entrave'],
  'Gato Guardián Antizombi': ['Zombie Ward Cat', '驱尸守卫猫', 'Chat gardien anti-zombie'],
  'Gato Triple Golpe': ['Triple Strike Cat', '三连击猫', 'Chat triple coup'],
  'Gato Afortunado': ['Lucky Cat', '幸运猫', 'Chat chanceux'],
  'Gato Golpe Certero': ['True Strike Cat', '精准一击猫', 'Chat coup précis'],
  'Gato Cazazombis': ['Zombie Hunter Cat', '猎尸猫', 'Chat chasseur de zombies'],
  'Gato Cazametal': ['Metal Hunter Cat', '猎金属猫', 'Chat chasseur de métal'],
  'Gato Escudo': ['Shield Cat', '盾牌猫', 'Chat bouclier'],
  'Gato Invocador': ['Summoner Cat', '召唤猫', 'Chat invocateur'],
  'Gato Enfurecido': ['Enraged Cat', '狂怒猫', 'Chat enragé'],
  'Gato Escurridizo': ['Slippery Cat', '闪避猫', 'Chat insaisissable'],
  'Gato Superviviente': ['Survivor Cat', '幸存猫', 'Chat survivant'],
  'Gato Empujón': ['Shove Cat', '击退猫', 'Chat bousculeur'],
  'Gato Cobrador': ['Collector Cat', '收账猫', 'Chat percepteur'],
  'Gato Ancla': ['Anchor Cat', '船锚猫', 'Chat ancre'],
  'Gato Eclipse': ['Eclipse Cat', '日食猫', 'Chat éclipse'],
  'Gato Supremo': ['Supreme Cat', '至尊猫', 'Chat suprême'],
  'Gato Errante del Vacío': ['Voidwalker Cat', '虚空漫游猫', 'Chat errant du vide'],
  'Gato Ídolo Estelar': ['Star Idol Cat', '星光偶像猫', 'Chat idole des étoiles'],
  'Gato Recluta': ['Recruit Cat', '新兵猫', 'Chat recrue'],
  'Gato Yunque': ['Anvil Cat', '铁砧猫', 'Chat enclume'],
  'Gato Sigiloso': ['Stealth Cat', '潜行猫', 'Chat furtif'],
  'Gato Cuchilla': ['Blade Cat', '利刃猫', 'Chat lame'],
  'Gato Cornamenta': ['Antler Cat', '鹿角猫', 'Chat bois-de-cerf'],
  'Gato Centinela': ['Sentinel Cat', '哨兵猫', 'Chat sentinelle'],
  'Gato Coloso': ['Colossus Cat', '巨像猫', 'Chat colosse'],
  'Gato Deidad': ['Deity Cat', '神明猫', 'Chat divin'],
  'Gato Escamado': ['Scaled Cat', '鳞甲猫', 'Chat écaillé'],
  'Gato Forzudo': ['Strongcat', '大力猫', 'Chat costaud'],
  'Gato Migratorio': ['Migrant Cat', '候鸟猫', 'Chat migrateur'],
  'Gato Verdoso': ['Greenish Cat', '青绿猫', 'Chat verdâtre'],
  'Gato Veterano': ['Veteran Cat', '老兵猫', 'Chat vétéran'],
  'Gato Anfibio': ['Amphibious Cat', '两栖猫', 'Chat amphibie'],
  'Gato Muro': ['Wall Cat', '城墙猫', 'Chat mur'],
  'Gato a Distancia': ['Ranged Cat', '远程猫', 'Chat à distance'],
  'Gato Titán': ['Titan Cat', '泰坦猫', 'Chat titan'],
  // Enemigos
  'Perro Básico': ['Basic Dog', '基础狗', 'Chien de base'],
  'Serpiente Roja': ['Red Snake', '赤蛇', 'Serpent rouge'],
  'Hipopótamo Flotante': ['Floating Hippo', '浮空河马', 'Hippo flottant'],
  'Behemot Gris': ['Grey Behemoth', '灰色巨兽', 'Béhémoth gris'],
  Boxeador: ['Boxer', '拳击手', 'Boxeur'],
  Carmesí: ['Crimson', '绯红', 'Cramoisi'],
  'Cavernícola Garrochista': ['Pole-vault Caveman', '撑竿穴居人', 'Homme des cavernes perchiste'],
  Embestida: ['Rammer', '冲撞兽', 'Bélier'],
  'Emperador Volador': ['Flying Emperor', '飞行皇帝', 'Empereur volant'],
  Escudero: ['Squire', '持盾侍从', 'Écuyer'],
  'Foca Blindada': ['Armored Seal', '装甲海豹', 'Phoque blindé'],
  'Instructor Feroz': ['Fierce Drill Sergeant', '凶猛教官', 'Instructeur féroce'],
  'La Máscara': ['The Mask', '面具', 'Le Masque'],
  Merodeador: ['Prowler', '潜伏者', 'Rôdeur'],
  Planeador: ['Glider', '滑翔者', 'Planeur'],
  Rondador: ['Circler', '巡游者', 'Tournoyeur'],
  'Saltarín Alado': ['Winged Hopper', '飞翼跳跃者', 'Sauteur ailé'],
  Triturador: ['Grinder', '粉碎者', 'Broyeur'],
  Turba: ['Mob', '暴民', 'Foule'],
  'Unicornio de Guerra': ['War Unicorn', '战争独角兽', 'Licorne de guerre'],
  // Etapas, sagas y eventos
  'Imperio de los Gatos': ['Cat Empire', '猫之帝国', 'Empire des chats'],
  'Capítulo 1': ['Chapter 1', '第1章', 'Chapitre 1'],
  'Nivel 1': ['Level 1', '第1关', 'Niveau 1'],
  'Nivel 2: Hacia el Futuro': ['Level 2: Into the Future', '第2关：迈向未来', 'Niveau 2 : Vers le futur'],
  'Nivel Semilla (Demo)': ['Seed Level (Demo)', '种子关卡（演示）', 'Niveau graine (démo)'],
  'Imperio de los Gatos — Arco 1': ['Cat Empire — Arc 1', '猫之帝国 — 第1篇', 'Empire des chats — Arc 1'],
  'Imperio de los Gatos — Arco 2': ['Cat Empire — Arc 2', '猫之帝国 — 第2篇', 'Empire des chats — Arc 2'],
  'Imperio de los Gatos — Capítulo 1': ['Cat Empire — Chapter 1', '猫之帝国 — 第1章', 'Empire des chats — Chapitre 1'],
  'Set Imperio de los Gatos': ['Cat Empire set', '猫之帝国套组', 'Ensemble Empire des chats'],
  'Set Imperio de los Gatos — Capítulo 1': ['Cat Empire set — Chapter 1', '猫之帝国套组 — 第1章', 'Ensemble Empire des chats — Chapitre 1'],
  'Etapas de Fantasía': ['Fantasy Stages', '幻想关卡', 'Étapes fantastiques'],
  'Etapas de Fantasía: Fase Especial': ['Fantasy Stages: Special Phase', '幻想关卡：特别阶段', 'Étapes fantastiques : phase spéciale'],
  'Festival de Tesoros': ['Treasure Festival', '宝物节', 'Festival des trésors'],
  'Banner Estándar': ['Standard Banner', '标准卡池', 'Bannière standard'],
  // Objetos, misiones, expediciones y mejoras
  'Aceleración de Velocidad': ['Speed Boost', '加速', 'Accélération'],
  'Energía Extra': ['Extra Energy', '额外能量', 'Énergie bonus'],
  'Radar de Tesoro': ['Treasure Radar', '宝物雷达', 'Radar à trésor'],
  'Completa 1 etapa': ['Clear 1 stage', '通关1个关卡', 'Termine 1 étape'],
  'Despliega 10 unidades': ['Deploy 10 units', '部署10个单位', 'Déploie 10 unités'],
  'Derrota 20 enemigos': ['Defeat 20 enemies', '击败20个敌人', 'Bats 20 ennemis'],
  'Expedición corta': ['Short expedition', '短途远征', 'Expédition courte'],
  'Expedición media': ['Medium expedition', '中途远征', 'Expédition moyenne'],
  'Expedición larga': ['Long expedition', '长途远征', 'Expédition longue'],
  Base: ['Foundation', '地基', 'Fondation'],
  Estilo: ['Style', '风格', 'Style'],
  'Cabeza de Cañón': ['Cannon head', '炮头', 'Tête de canon'],
  'Potencia de Cañón': ['Cannon power', '大炮威力', 'Puissance du canon'],
  'Alcance de Cañón': ['Cannon range', '大炮射程', 'Portée du canon'],
  'Recarga de Cañón': ['Cannon recharge', '大炮充能', 'Recharge du canon'],
  'Defensa de Base': ['Base defense', '基地防御', 'Défense de la base'],
  Investigación: ['Research', '研究', 'Recherche'],
  Contabilidad: ['Accounting', '会计', 'Comptabilité'],
  Energía: ['Energy', '能量', 'Énergie'],
  Retroceso: ['Knockback', '击退', 'Recul'],
  Debilitar: ['Weaken', '削弱', 'Affaiblir'],
  Congelar: ['Freeze', '冰冻', 'Geler'],
  Ralentizar: ['Slow', '减速', 'Ralentir'],
  Maldecir: ['Curse', '诅咒', 'Maudire'],
  'Núcleo Original': ['Original Core', '初始核心', 'Noyau originel'],
  'Especialistas de Control': ['Control Specialists', '控制专家', 'Spécialistes du contrôle'],
  // Buzón
  'Mapa de Etapas Visual': ['Visual Stage Map', '可视化关卡地图', 'Carte des étapes illustrée'],
  'Reskin Cyber-Modern': ['New look', '全新外观', 'Nouveau style'],
  'Lleva la combinación exacta de gatos a la batalla y activa bonificaciones pasivas de equipo.': [
    'Bring the exact combination of cats into battle to activate passive team bonuses.',
    '带上指定的猫咪组合出战，即可激活被动队伍加成。',
    'Emmène la combinaison exacte de chats au combat pour activer des bonus d’équipe passifs.',
  ],
  'Nuevo sistema de gacha completo: banners, tasas de rareza, Almacén de cápsulas e intercambio por XP o NP.': [
    'A complete new capsule system: banners, rarity rates, a capsule Storage and trades for XP or NP.',
    '全新扭蛋系统：卡池、稀有度概率、扭蛋仓库，以及兑换XP或NP。',
    'Un nouveau système de capsules complet : bannières, taux de rareté, réserve de capsules et échange contre XP ou NP.',
  ],
  'La selección de nivel ahora es un mapa navegable, con nodos por etapa y panel de detalle.': [
    'Level select is now a map you can explore, with a node per stage and a detail panel.',
    '关卡选择现在是可浏览的地图，每个关卡一个节点，并附有详情面板。',
    'La sélection de niveau est maintenant une carte à parcourir, avec un nœud par étape et un panneau de détail.',
  ],
  'Nueva identidad visual en las 12 pantallas del juego y en la escena de batalla, con sprites reales.': [
    'A new look for every screen and the battle, with original hand-built characters.',
    '所有画面与战斗都换上了新外观，角色均为原创绘制。',
    'Un nouveau style pour tous les écrans et le combat, avec des personnages originaux.',
  ],
}

/** Nombres que llevan un sufijo o un número: se traduce la parte fija. */
const PATTERNS: [RegExp, (m: RegExpMatchArray, locale: Exclude<Locale, 'es'>) => string][] = [
  [/^(.+) \(Semilla\)$/, (m, l) => `${localizeContent(m[1], l)} ${{ en: '(Seed)', zh: '（种子）', fr: '(graine)' }[l]}`],
  [
    /^Imperio de los Gatos — Cap\. (\d+), Etapa (\d+)$/,
    (m, l) => ({ en: `Cat Empire — Ch. ${m[1]}, Stage ${m[2]}`, zh: `猫之帝国 — 第${m[1]}章 第${m[2]}关`, fr: `Empire des chats — Ch. ${m[1]}, étape ${m[2]}` })[l],
  ],
]

export function localizeContent(text: string, locale: Locale): string {
  if (locale === 'es') return text
  const entry = CONTENT[text]
  if (entry) return entry[COLUMN[locale]]
  for (const [pattern, build] of PATTERNS) {
    const match = text.match(pattern)
    if (match) return build(match, locale)
  }
  return text
}

const LOCALES: Locale[] = ['es', 'en', 'zh', 'fr']

/** Idioma elegido en Ajustes, leído sin suscripción: para funciones auxiliares fuera de un componente. */
export function currentLocale(): Locale {
  const language = useMetaStore.getState().settings.language
  return (LOCALES as string[]).includes(language) ? (language as Locale) : 'es'
}

/** Texto de contenido en el idioma elegido. Úsese dentro de componentes que ya se re-renderizan al cambiar de idioma. */
export function tn<T extends string | undefined>(text: T): T {
  return (text === undefined ? text : localizeContent(text, currentLocale())) as T
}
