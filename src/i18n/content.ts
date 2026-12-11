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
  'Capítulo 2': ['Chapter 2', '第2章', 'Chapitre 2'],
  'Capítulo 3': ['Chapter 3', '第3章', 'Chapitre 3'],
  'Capítulo 4': ['Chapter 4', '第4章', 'Chapitre 4'],
  'Imperio de los Gatos — Capítulo 4': ['Cat Empire — Chapter 4', '猫之帝国 — 第4章', 'Empire des chats — Chapitre 4'],
  'Set Imperio de los Gatos — Capítulo 4': ['Cat Empire set — Chapter 4', '猫之帝国套组 — 第4章', 'Ensemble Empire des chats — Chapitre 4'],
  'Nivel 1': ['Level 1', '第1关', 'Niveau 1'],
  'Nivel 2: Hacia el Futuro': ['Level 2: Into the Future', '第2关：迈向未来', 'Niveau 2 : Vers le futur'],
  'Nivel Semilla (Demo)': ['Seed Level (Demo)', '种子关卡（演示）', 'Niveau graine (démo)'],
  'Imperio de los Gatos — Arco 1': ['Cat Empire — Arc 1', '猫之帝国 — 第1篇', 'Empire des chats — Arc 1'],
  'Imperio de los Gatos — Arco 2': ['Cat Empire — Arc 2', '猫之帝国 — 第2篇', 'Empire des chats — Arc 2'],
  'Imperio de los Gatos — Capítulo 1': ['Cat Empire — Chapter 1', '猫之帝国 — 第1章', 'Empire des chats — Chapitre 1'],
  'Set Imperio de los Gatos': ['Cat Empire set', '猫之帝国套组', 'Ensemble Empire des chats'],
  'Set Imperio de los Gatos — Capítulo 1': ['Cat Empire set — Chapter 1', '猫之帝国套组 — 第1章', 'Ensemble Empire des chats — Chapitre 1'],
  'Imperio de los Gatos — Capítulo 2': ['Cat Empire — Chapter 2', '猫之帝国 — 第2章', 'Empire des chats — Chapitre 2'],
  'Set Imperio de los Gatos — Capítulo 2': ['Cat Empire set — Chapter 2', '猫之帝国套组 — 第2章', 'Ensemble Empire des chats — Chapitre 2'],
  'Imperio de los Gatos — Capítulo 3': ['Cat Empire — Chapter 3', '猫之帝国 — 第3章', 'Empire des chats — Chapitre 3'],
  'Set Imperio de los Gatos — Capítulo 3': ['Cat Empire set — Chapter 3', '猫之帝国套组 — 第3章', 'Ensemble Empire des chats — Chapitre 3'],
  'Etapas de Fantasía': ['Fantasy Stages', '幻想关卡', 'Étapes fantastiques'],
  'Etapas de Fantasía: Fase Especial': ['Fantasy Stages: Special Phase', '幻想关卡：特别阶段', 'Étapes fantastiques : phase spéciale'],
  'Festival de Tesoros': ['Treasure Festival', '宝物节', 'Festival des trésors'],
  'Noche de Luna Felina': ['Feline Moon Night', '猫月之夜', 'Nuit de la Lune féline'],
  'Noche de Luna Felina: Fase Especial': ['Feline Moon Night: Special Phase', '猫月之夜：特别阶段', 'Nuit de la Lune féline : phase spéciale'],
  'Aniversario Felino': ['Feline Anniversary', '猫咪周年庆', 'Anniversaire félin'],
  // specs/064: lugares del Mundo Felino
  'Puerto Bigote': ['Whisker Harbor', '胡须港', 'Port Moustache'],
  'Bosque Ovillo': ['Yarnball Woods', '毛线球森林', 'Bois Pelote'],
  'Dunas del Arenero': ['Litterbox Dunes', '猫砂沙丘', 'Dunes de la Litière'],
  'Montes Cascabel': ['Jingle Bell Peaks', '铃铛山', 'Monts Grelot'],
  'Ciudad Lata': ['Tin Can City', '罐头城', 'Ville Conserve'],
  'Fortaleza de la Máscara': ["The Mask's Fortress", '面具要塞', 'Forteresse du Masque'],
  'Jornada de Energía': ['Energy Day', '能量日', "Journée de l'énergie"],
  'Ruta de Suministros': ['Supply Route', '补给之路', "Route d'approvisionnement"],
  'Ruta de Suministros: Fase Especial': ['Supply Route: Special Phase', '补给之路：特别阶段', "Route d'approvisionnement : phase spéciale"],
  'Desafío del Coloso': ['Colossus Challenge', '巨像挑战', 'Défi du Colosse'],
  'Desafío del Coloso: Fase Especial': ['Colossus Challenge: Special Phase', '巨像挑战：特别阶段', 'Défi du Colosse : phase spéciale'],
  'Noche de Faroles': ['Lantern Night', '灯笼之夜', 'Nuit des lanternes'],
  'Noche de Faroles: Fase Especial': ['Lantern Night: Special Phase', '灯笼之夜：特别阶段', 'Nuit des lanternes : phase spéciale'],
  'Festival de Primavera': ['Spring Festival', '春日祭', 'Festival du printemps'],
  'Festival de Primavera: Fase Especial': ['Spring Festival: Special Phase', '春日祭：特别阶段', 'Festival du printemps : phase spéciale'],
  // specs/075
  'Nieve de Cascabel': ['Jingle Snow', '铃铛雪', 'Neige des grelots'],
  'Nieve de Cascabel: Fase Especial': ['Jingle Snow: Special Phase', '铃铛雪：特别阶段', 'Neige des grelots : phase spéciale'],
  'Archipiélago de Verano': ['Summer Archipelago', '夏日群岛', "Archipel d'été"],
  'Set Archipiélago de Verano': ['Summer Archipelago set', '夏日群岛套组', "Ensemble Archipel d'été"],
  'Faro Concha': ['Seashell Lighthouse', '贝壳灯塔', 'Phare Coquillage'],
  'Cala Espuma': ['Foam Cove', '泡沫湾', "Crique d'Écume"],
  'Dunas Salinas': ['Salt Dunes', '盐沙丘', 'Dunes Salines'],
  'Bahía del Ancla': ['Anchor Bay', '船锚湾', "Baie de l'Ancre"],
  'Cangrejo Tenaza': ['Pincer Crab', '钳子蟹', 'Crabe Tenaille'],
  'Gaviota Ladrona': ['Thief Gull', '小偷海鸥', 'Mouette Voleuse'],
  'Pulpo Tintero': ['Inkwell Octopus', '墨水章鱼', 'Poulpe Encrier'],
  'Erizo Coral': ['Coral Urchin', '珊瑚海胆', 'Oursin Corail'],
  'Rata Corsaria': ['Corsair Rat', '海盗鼠', 'Rat Corsaire'],
  'Capitán Ancla': ['Captain Anchor', '船锚船长', 'Capitaine Ancre'],
  'Calabazón': ['Big Pumpkin', '大南瓜', 'Grosse Citrouille'],
  'Calabacita': ['Little Pumpkin', '小南瓜', 'Petite Citrouille'],
  'Chucho Gruñón': ['Grumpy Mutt', '暴躁土狗', 'Cabot Grognon'],
  'Tortuga Muralla': ['Wall Tortoise', '城墙乌龟', 'Tortue Rempart'],
  'Comadreja Ratera': ['Pilfering Weasel', '偷儿鼬鼠', 'Belette Chapardeuse'],
  'Jabalí Bruto': ['Brute Boar', '蛮力野猪', 'Sanglier Brutal'],
  'Lagarto Solar': ['Sun Lizard', '太阳蜥蜴', 'Lézard Solaire'],
  'Armadillo Acorazado': ['Armored Armadillo', '重甲犰狳', 'Tatou Cuirassé'],
  'Muñeco Escarcha': ['Frost Snowman', '冰霜雪人', 'Bonhomme Givre'],
  'Abejorro Polen': ['Pollen Bumblebee', '花粉熊蜂', 'Bourdon Pollen'],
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
  // specs/058: novedades de noviembre y diciembre
  'En tu celular, con copia de seguridad': ['On your phone, with backups', '装进手机，还能备份', 'Sur ton téléphone, avec sauvegarde'],
  'Instálalo como app y juega sin conexión. En Configuración puedes guardar una copia de tu partida y cargarla en otro dispositivo.': [
    'Install it as an app and play offline. In Settings you can save a backup of your progress and load it on another device.',
    '可以安装为应用并离线游玩。在设置中可以保存进度备份，并在其他设备上载入。',
    'Installe-le comme une appli et joue hors connexion. Dans Configuration, tu peux enregistrer une copie de ta partie et la charger sur un autre appareil.',
  ],
  'Torres de batalla': ['Battle towers', '战斗塔楼', 'Tours de combat'],
  'La atalaya felina y la guarida enemiga se agrietan, humean y tiemblan con cada golpe. El cañón muestra su carga.': [
    'The cat watchtower and the enemy lair crack, smoke and shake with every hit. The cannon shows its charge.',
    '猫咪瞭望塔和敌方巢穴受到攻击时会开裂、冒烟、震动。大炮会显示充能进度。',
    'La tour des chats et le repaire ennemi se fissurent, fument et tremblent à chaque coup. Le canon montre sa charge.',
  ],
  'Música y efectos': ['Music and sound effects', '音乐与音效', 'Musique et effets sonores'],
  'Una melodía para el lobby, otra para la batalla y efectos para cada golpe, cápsula y botón. Ajusta el volumen en Configuración.': [
    'One tune for the lobby, another for battle, and effects for every hit, capsule and button. Adjust the volume in Settings.',
    '大厅和战斗各有一首配乐，每次攻击、扭蛋和按钮都有音效。可在设置中调节音量。',
    'Une mélodie pour le salon, une autre pour le combat et des effets pour chaque coup, capsule et bouton. Règle le volume dans Configuration.',
  ],
  'Juega en cuatro idiomas': ['Play in four languages', '支持四种语言', 'Joue en quatre langues'],
  'Español, inglés, chino y francés: botones, gatos, enemigos, etapas y misiones. El botón Atrás del celular ya cierra ventanas.': [
    'Spanish, English, Chinese and French: buttons, cats, enemies, stages and missions. Your phone’s Back button now closes windows.',
    '西班牙语、英语、中文和法语：按钮、猫咪、敌人、关卡和任务全部翻译。手机的返回键现在可以关闭窗口。',
    'Espagnol, anglais, chinois et français : boutons, chats, ennemis, étapes et missions. Le bouton Retour du téléphone ferme désormais les fenêtres.',
  ],
  'Progresión reajustada': ['Rebalanced progression', '成长重新平衡', 'Progression rééquilibrée'],
  'El nivel mejora vida y daño, el tope sube a 30 tras el Capítulo 1 y se abren los talentos. Las 48 etapas se reajustaron.': [
    'Level now raises health and damage, the cap rises to 30 after Chapter 1 and talents unlock. All 48 stages were retuned.',
    '等级会提升生命和伤害，通关第1章后等级上限升至30并开放天赋。全部48个关卡已重新调整。',
    'Le niveau augmente la vie et les dégâts, le plafond passe à 30 après le chapitre 1 et les talents se débloquent. Les 48 étapes ont été réajustées.',
  ],
  '65 personajes dibujados a mano': ['65 hand-drawn characters', '65个手绘角色', '65 personnages dessinés à la main'],
  'Cada gato y cada enemigo tiene dibujo propio, animado por piezas, y cada forma se nota a simple vista.': [
    'Every cat and enemy has its own drawing, animated piece by piece, and every form is easy to tell apart.',
    '每只猫和每个敌人都有专属造型，按部件制作动画，每种形态一眼就能认出。',
    'Chaque chat et chaque ennemi a son propre dessin, animé pièce par pièce, et chaque forme se reconnaît d’un coup d’œil.',
  ],
  'Galería de personajes': ['Character gallery', '角色图鉴', 'Galerie des personnages'],
  'Consulta a tus aliados y enemigos con su ficha animada, sus formas, sus relatos y escenas que se desbloquean al subir de nivel.': [
    'Browse your allies and enemies with animated profiles, forms, stories and scenes that unlock as they level up.',
    '查看盟友和敌人的动态档案、形态、故事，以及随等级提升解锁的场景。',
    'Consulte tes alliés et tes ennemis avec leur fiche animée, leurs formes, leurs récits et des scènes qui se débloquent en montant de niveau.',
  ],
  'Nuevo lobby y tres temas': ['New lobby and three themes', '全新大厅与三种主题', 'Nouveau salon et trois thèmes'],
  'Un lobby con escena animada que puedes personalizar y tres estilos visuales para elegir en Configuración.': [
    'A lobby with an animated scene you can customise, and three visual styles to choose from in Settings.',
    '大厅带有可自定义的动态场景，并可在设置中选择三种视觉风格。',
    'Un salon avec une scène animée personnalisable et trois styles visuels à choisir dans Configuration.',
  ],
  'Batallas más vivas': ['Livelier battles', '更生动的战斗', 'Des combats plus vivants'],
  'Los gatos reaccionan a los golpes, caen con estilo, aparecen con un salto y retroceden al ser empujados. Todo se ve bien en cualquier pantalla.': [
    'Cats react to hits, fall with style, pop in with a jump and stagger back when knocked. Everything scales to any screen.',
    '猫咪会对攻击做出反应、帅气倒下、跳跃登场，被击退时会后仰。任何屏幕都能完美显示。',
    'Les chats réagissent aux coups, tombent avec style, apparaissent d’un bond et reculent quand on les repousse. Tout s’adapte à chaque écran.',
  ],
  'Mapa de Etapas Visual': ['Visual Stage Map', '可视化关卡地图', 'Carte des étapes illustrée'],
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
}

/** Nombres que llevan un sufijo o un número: se traduce la parte fija. */
const PATTERNS: [RegExp, (m: RegExpMatchArray, locale: Exclude<Locale, 'es'>) => string][] = [
  [/^(.+) \(Semilla\)$/, (m, l) => `${localizeContent(m[1], l)} ${{ en: '(Seed)', zh: '（种子）', fr: '(graine)' }[l]}`],
  [
    /^Imperio de los Gatos — Cap\. (\d+), Etapa (\d+)$/,
    (m, l) => ({ en: `Cat Empire — Ch. ${m[1]}, Stage ${m[2]}`, zh: `猫之帝国 — 第${m[1]}章 第${m[2]}关`, fr: `Empire des chats — Ch. ${m[1]}, étape ${m[2]}` })[l],
  ],
  // specs/075
  [/^Archipiélago de Verano — Etapa (\d+)$/, (m, l) => ({ en: `Summer Archipelago — Stage ${m[1]}`, zh: `夏日群岛 — 第${m[1]}关`, fr: `Archipel d'été — étape ${m[1]}` })[l]],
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
