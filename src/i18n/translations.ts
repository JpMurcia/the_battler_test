export type Locale = 'es' | 'en' | 'zh' | 'fr'

type TranslationEntry = { es: string } & Partial<Record<Exclude<Locale, 'es'>, string>>

export function translate<K extends string>(
  dict: Record<K, TranslationEntry>,
  key: K,
  locale: Locale,
): string {
  const entry = dict[key]
  return entry[locale] ?? entry.es
}

export type TranslationKey =
  | 'ui.close'
  | 'ui.back'
  | 'ui.cancel'
  | 'ui.confirm'
  | 'ui.skip'
  | 'ui.retry'
  | 'gacha.credits'
  | 'gacha.roll'
  | 'gacha.storage'
  | 'gacha.banners'
  | 'gacha.single'
  | 'gacha.multi'
  | 'gacha.missing'
  | 'gacha.missingUnit'
  | 'gacha.rates'
  | 'gacha.ratesNote'
  | 'gacha.winnable'
  | 'gacha.opening'
  | 'gacha.result'
  | 'gacha.new'
  | 'gacha.continue'
  | 'gacha.again'
  | 'gacha.error'
  | 'gacha.actionError'
  | 'gacha.activate'
  | 'gacha.activateAll'
  | 'gacha.activatedCount'
  | 'gacha.activateNew'
  | 'gacha.activatePlus'
  | 'gacha.exchange'
  | 'gacha.exchangeWarn'
  | 'gacha.done.activated'
  | 'gacha.done.exchanged'
  | 'gacha.empty'
  | 'gacha.tagline.uberfest'
  | 'gacha.tagline.epicfest'
  | 'gacha.tagline.estandar'
  | 'map.title'
  | 'map.energy'
  | 'map.events'
  | 'map.sagas'
  | 'map.state.locked'
  | 'map.state.unlocked'
  | 'map.state.completed'
  | 'map.state.current'
  | 'map.state.event'
  | 'map.boss'
  | 'map.difficulty'
  | 'map.rewards'
  | 'map.enemies'
  | 'map.treasure'
  | 'map.obtained'
  | 'map.newCat'
  | 'map.attack'
  | 'map.block.locked'
  | 'map.block.event'
  | 'map.block.energy'
  | 'map.enemyBase'
  | 'cannon.fire'
  | 'cannon.recharging'
  | 'cannon.off'
  | 'cannon.rule'
  | 'cannon.title'
  | 'cannon.where'
  | 'cannon.power.base'
  | 'cannon.power.Knockback'
  | 'cannon.power.Weaken'
  | 'cannon.power.Freeze'
  | 'cannon.power.Slow'
  | 'cannon.power.Curse'
  | 'cannon.desc.base'
  | 'cannon.desc.Knockback'
  | 'cannon.desc.Weaken'
  | 'cannon.desc.Freeze'
  | 'cannon.desc.Slow'
  | 'cannon.desc.Curse'
  | 'pause.resumeHint'
  | 'pause.restartHint'
  | 'pause.leaveHint'
  | 'pause.restartAsk'
  | 'pause.leaveAsk'
  | 'pause.keepPlaying'
  | 'pause.music'
  | 'pause.effects'
  | 'battle.energy'
  | 'battle.playerBase'
  | 'battle.enemyBase'
  | 'battle.barrier'
  | 'battle.cannon'
  | 'battle.speed'
  | 'battle.pause'
  | 'battle.zoomIn'
  | 'battle.zoomOut'
  | 'battle.minimap'
  | 'battle.minimapValue'
  | 'battle.paused'
  | 'battle.resume'
  | 'battle.restart'
  | 'battle.leave'
  | 'battle.restartWarn'
  | 'battle.leaveWarn'
  | 'battle.deploy'
  | 'battle.cost'
  | 'battle.recharging'
  | 'battle.noEnergy'
  | 'battle.info'
  | 'battle.infoHint'
  | 'battle.role'
  | 'result.victory'
  | 'result.defeat'
  | 'result.reward'
  | 'result.defeatHint'
  | 'result.next'
  | 'result.repeat'
  | 'result.map'
  | 'result.upgrade'
  | 'result.arc'
  | 'result.set'
  | 'result.newCat'
  | 'ability.kind.TraitTargeting'
  | 'ability.kind.Neutral'
  | 'ability.kind.TraitResistance'
  | 'ability.kind.MassiveDamage'
  | 'ability.kind.TraitKiller'
  | 'ability.kind.Shield'
  | 'ability.kind.SummonOnDeath'
  | 'ability.kind.Strengthen'
  | 'ability.kind.Dodge'
  | 'ability.kind.Survive'
  | 'ability.kind.Knockback'
  | 'ability.kind.ExtraMoney'
  | 'ability.immune'
  | 'role.Single'
  | 'role.Area'
  | 'role.LongRange'
  | 'role.MultiHit'
  | 'role.Critical'
  | 'role.wall'
  | 'player.create.title'
  | 'player.create.hint'
  | 'player.create.saveHint'
  | 'player.name'
  | 'player.namePlaceholder'
  | 'player.nameRule'
  | 'player.avatar'
  | 'player.start'
  | 'player.local'
  | 'player.full'
  | 'player.pick.title'
  | 'player.pick.hint'
  | 'player.now'
  | 'player.new'
  | 'player.close'
  | 'player.switch'
  | 'player.switchShort'
  | 'player.hello'
  | 'player.rename'
  | 'player.renameSave'
  | 'player.renameCancel'
  | 'code.heading'
  | 'code.hint'
  | 'code.label'
  | 'code.redeem'
  | 'code.done'
  | 'code.invalid'
  | 'code.used'
  | 'code.expired'
  | 'code.failed'
  | 'code.count'
  | 'rule.heading'
  | 'rule.rarity'
  | 'rule.maxCost'
  | 'rule.maxDeployed'
  | 'rule.once'
  | 'rule.noCannon'
  | 'rule.fragileBase'
  | 'rule.energy'
  | 'rule.startFull'
  | 'rule.timeLimit'
  | 'rule.enemySpeed'
  | 'rule.enemyStrength'
  | 'rule.playerDamage'
  | 'rule.playerHp'
  | 'rule.fixedTeam'
  | 'rule.conveyor'
  | 'rule.enrage'
  | 'rule.survival'
  | 'rule.blocked'
  | 'mode.title'
  | 'mode.tab.daily'
  | 'mode.daily.title'
  | 'mode.daily.lead'
  | 'mode.daily.done'
  | 'mode.daily.next'
  | 'mode.dailyDone'
  | 'mode.alreadyDone'
  | 'mode.reward'
  | 'mode.unlockHint'
  | 'mode.play'
  | 'mode.locked'
  | 'mode.noEnergy'
  | 'mode.backToChallenges'
  | 'mode.timeLeft'
  | 'mode.tab.stars'
  | 'mode.star.play'
  | 'mode.star.new'
  | 'mode.noReward'
  | 'mode.stars.lead'
  | 'mode.stars.total'
  | 'mode.stars.none'
  | 'mode.chapter'
  | 'mode.tab.tower'
  | 'mode.tower.lead'
  | 'mode.tower.floor'
  | 'mode.tower.done'
  | 'mode.tower.milestones'
  | 'mode.tower.cleared'
  | 'mode.tab.rewards'
  | 'mode.login.title'
  | 'mode.login.day'
  | 'mode.login.claimed'
  | 'mode.claim'
  | 'mode.ach.title'
  | 'ach.wins'
  | 'ach.cats'
  | 'ach.evolved'
  | 'ach.treasures'
  | 'ach.stars'
  | 'ach.towerFloor'
  | 'ach.enemiesSeen'
  | 'mode.tab.arena'
  | 'mode.tab.survival'
  | 'mode.arena.lead'
  | 'mode.arena.week'
  | 'mode.arena.best'
  | 'mode.arena.multiplier'
  | 'mode.arena.risks'
  | 'mode.arena.score'
  | 'mode.record'
  | 'mode.survival.lead'
  | 'mode.survival.best'
  | 'mode.survival.time'
  | 'mode.ranking'
  | 'mode.ranking.empty'
  | 'battle.fury'
  | 'map.bossPhases'
  | 'map.season.summer'
  | 'mode.tab.expedition'
  | 'mode.exp.lead'
  | 'mode.exp.best'
  | 'mode.exp.stage'
  | 'mode.exp.start'
  | 'mode.exp.choose'
  | 'mode.exp.blessings'
  | 'mode.exp.quit'
  | 'mode.exp.cleared'
  | 'mode.exp.done'
  | 'mode.exp.over'
  | 'blessing.claws'
  | 'blessing.fur'
  | 'blessing.catnip'
  | 'blessing.breakfast'
  | 'blessing.gunpowder'
  | 'blessing.walls'
  | 'blessing.mud'
  | 'blessing.fear'
  | 'mode.tab.conveyor'
  | 'mode.tab.puzzles'
  | 'mode.tab.board'
  | 'mode.conveyor.lead'
  | 'mode.conveyor.cleared'
  | 'mode.puzzle.lead'
  | 'mode.puzzle.stars'
  | 'mode.board.lead'
  | 'mode.board.lap'
  | 'mode.board.dice'
  | 'mode.board.laps'
  | 'mode.board.start'
  | 'mode.board.extraDie'
  | 'mode.board.roll'
  | 'mode.board.rolled'
  | 'mode.board.die'
  | 'title.play'
  | 'title.continue'
  | 'menu.heading'
  | 'menu.levels'
  | 'menu.gacha'
  | 'menu.upgrade'
  | 'menu.settings'
  | 'settings.heading'
  | 'settings.musicVolume'
  | 'settings.sfxVolume'
  | 'settings.language'
  | 'settings.theme'
  | 'settings.apply'
  | 'settings.back'
  | 'lobby.prep'
  | 'lobby.heroes'
  | 'lobby.treasures'
  | 'lobby.quickAccess'
  | 'lobby.ready'
  | 'lobby.rankComplete'
  | 'lobby.formation'
  | 'lobby.editFormation'
  | 'lobby.emptyTeam'
  | 'lobby.noCombos'
  | 'lobby.workshop'
  | 'lobby.previousSaga'
  | 'lobby.nextSaga'
  | 'lobby.greet'
  | 'lobby.customize'
  | 'lobby.noHeroes'
  | 'lobby.mode'
  | 'lobby.mode.hero'
  | 'lobby.mode.diorama'
  | 'lobby.backdrop'
  | 'lobby.backdrop.ciudadela'
  | 'lobby.backdrop.marcas'
  | 'lobby.backdrop.cielo'
  | 'lobby.hero'
  | 'heroes.allies'
  | 'heroes.enemies'
  | 'heroes.filters'
  | 'heroes.trait'
  | 'heroes.ability'
  | 'heroes.any'
  | 'heroes.state'
  | 'heroes.state.all'
  | 'heroes.state.owned'
  | 'heroes.state.team'
  | 'heroes.mode.and'
  | 'heroes.mode.or'
  | 'heroes.sort'
  | 'heroes.clear'
  | 'heroes.none'
  | 'heroes.of'
  | 'heroes.level'
  | 'heroes.locked'
  | 'heroes.unseen'
  | 'heroes.new'
  | 'hero.pose.idle'
  | 'hero.pose.attack'
  | 'hero.pose.hit'
  | 'hero.pose.spawn'
  | 'hero.poses'
  | 'hero.forms'
  | 'hero.form.Base'
  | 'hero.form.Second'
  | 'hero.form.True'
  | 'hero.formLocked'
  | 'hero.tab.stats'
  | 'hero.tab.story'
  | 'hero.tab.gallery'
  | 'hero.tab.extras'
  | 'hero.stat.hp'
  | 'hero.stat.damage'
  | 'hero.stat.dps'
  | 'hero.stat.range'
  | 'hero.stat.min'
  | 'hero.stat.speed'
  | 'hero.stat.cost'
  | 'hero.stat.cooldown'
  | 'hero.stat.attackType'
  | 'hero.abilities'
  | 'hero.immune'
  | 'hero.baseData'
  | 'hero.toLobby'
  | 'hero.inLobby'
  | 'hero.addTeam'
  | 'hero.removeTeam'
  | 'hero.teamFull'
  | 'hero.teamEmpty'
  | 'hero.upgrade'
  | 'hero.upgradeReady'
  | 'hero.levelUp'
  | 'hero.nextLevel'
  | 'hero.maxLevel'
  | 'hero.notEnough'
  | 'hero.balance'
  | 'hero.opensScene'
  | 'hero.opensForm'
  | 'hero.raiseCap'
  | 'hero.capReached'
  | 'hero.awakened'
  | 'hero.leveled'
  | 'hero.newScene'
  | 'hero.cap'
  | 'hero.evolveTo'
  | 'hero.requiresLevel'
  | 'hero.requiresItems'
  | 'hero.allForms'
  | 'hero.storyLocked'
  | 'hero.noStory'
  | 'hero.noScenes'
  | 'hero.noExtras'
  | 'hero.variants'
  | 'hero.inTeam'
  | 'hero.owned'
  | 'hero.missing'
  | 'hero.energyBonus'
  | 'scene.image'
  | 'scene.animation'
  | 'scene.comic'
  | 'scene.previous'
  | 'scene.next'
  | 'scene.play'
  | 'scene.pause'
  | 'scene.panel'
  | 'trait.Red'
  | 'trait.Floating'
  | 'trait.Black'
  | 'trait.Angel'
  | 'trait.Alien'
  | 'trait.Zombie'
  | 'trait.Relic'
  | 'trait.Traitless'
  | 'trait.Typeless'
  | 'trait.Colossus'
  | 'trait.Behemoth'
  | 'trait.Sage'
  | 'trait.Metal'
  | 'trait.Witch'
  | 'trait.EvaAngel'
  | 'ability.Weaken'
  | 'ability.Freeze'
  | 'ability.Slow'
  | 'ability.Curse'
  | 'ability.Critical'
  | 'ability.MultiHit'
  | 'ability.Single'
  | 'ability.Area'
  | 'ability.LongRange'
  | 'shop.have'
  | 'shop.evolution'
  | 'shop.item.speed-boost'
  | 'shop.item.extra-energy'
  | 'shop.item.treasure-radar'
  | 'missions.claimed'
  | 'missions.renew'
  | 'missions.ongoing'
  | 'treasures.missing'
  | 'treasures.bonus'
  | 'treasures.granted'
  | 'gacha.storageHint'
  | 'gacha.isNew'
  | 'gacha.isDuplicate'
  | 'gacha.levelPlus'
  | 'gacha.obtained'
  | 'gacha.featuredTag'
  | 'heroes.anyRarity'
  | 'heroes.anyAbility'
  | 'heroes.undiscovered'
  | 'hero.strongVs'
  | 'hero.noTarget'
  | 'hero.noAbilities'
  | 'ability.desc.None'
  | 'ability.desc.Neutral'
  | 'ability.desc.TraitTargeting'
  | 'ability.desc.TraitResistance'
  | 'ability.desc.MassiveDamage'
  | 'ability.desc.TraitKiller'
  | 'ability.desc.Shield'
  | 'ability.desc.SummonOnDeath'
  | 'ability.desc.Strengthen'
  | 'ability.desc.Dodge'
  | 'ability.desc.Survive'
  | 'ability.desc.Knockback'
  | 'ability.desc.ExtraMoney'
  | 'ability.desc.Weaken'
  | 'ability.desc.Freeze'
  | 'ability.desc.Slow'
  | 'ability.desc.Curse'
  | 'ability.desc.Immune'
  | 'attack.desc.Single'
  | 'attack.desc.Area'
  | 'attack.desc.LongRange'
  | 'attack.desc.MultiHit'
  | 'attack.desc.Critical'
  | 'panel.materials'
  | 'expedition.camp'
  | 'expedition.back'
  | 'expedition.onWay'
  | 'expedition.choose'
  | 'expedition.loot'
  | 'expedition.group'
  | 'workshop.foundation'
  | 'workshop.style'
  | 'workshop.cannonHead'
  | 'workshop.missing'
  | 'workshop.hint'
  | 'workshop.building'
  | 'workshop.done'
  | 'profile.portrait'
  | 'profile.nextRank'
  | 'profile.cats'
  | 'profile.stages'
  | 'profile.treasures'
  | 'profile.evolved'
  | 'profile.scenes'
  | 'profile.path'
  | 'profile.team'
  | 'profile.locked'
  | 'news.new'
  | 'news.open'
  | 'event.x'
  | 'event.stage'
  | 'event.left'
  | 'event.map'
  | 'event.title'
  | 'event.none'
  | 'event.soon'
  | 'map.world.title'
  | 'map.world.back'
  | 'map.world.place'
  | 'map.world.locked'
  | 'map.world.complete'
  | 'map.world.continue'
  | 'map.world.replay'
  | 'map.world.open'
  | 'map.world.opensIn'
  | 'map.season.spring'
  | 'map.season.autumn'
  | 'map.season.winter'
  | 'event.energy'
  | 'event.starts'
  | 'prep.items'
  | 'prep.upgradeHint'
  | 'prep.workshopHint'
  | 'team.saved'
  | 'team.unsaved'
  | 'team.remove'
  | 'team.pick'
  | 'settings.sound'
  | 'settings.comfort'
  | 'settings.textSize'
  | 'settings.reduceMotion'
  | 'settings.reduceMotionSystem'
  | 'settings.haptics'
  | 'toast.saved'
  | 'toast.noEnergy'
  | 'toast.reward'
  | 'save.heading'
  | 'save.hint'
  | 'save.hintApp'
  | 'save.export'
  | 'save.import'
  | 'save.exported'
  | 'save.exportedApp'
  | 'save.exportFailed'
  | 'save.confirmTitle'
  | 'save.confirmBody'
  | 'save.confirm'
  | 'save.error.notSave'
  | 'save.error.newer'
  | 'save.error.damaged'
  | 'save.error.failed'
  | 'guide.heading'
  | 'guide.step.win'
  | 'guide.step.winHint'
  | 'guide.step.upgrade'
  | 'guide.step.upgradeHint'
  | 'guide.step.capsule'
  | 'guide.step.capsuleHint'
  | 'guide.go'
  | 'guide.hide'
  | 'guide.finished'
  | 'guide.close'
  | 'guide.restart'
  | 'guide.restartHint'
  | 'guide.restarted'
  | 'tips.heading'
  | 'tips.deploy'
  | 'tips.energy'
  | 'tips.cannon'
  | 'tips.goal'
  | 'tips.start'
  | 'base.cannonPower'
  | 'base.cannonRange'
  | 'base.cannonCharge'
  | 'base.baseDefense'
  | 'base.research'
  | 'base.accounting'
  | 'base.energyCap'
  | 'app.loading'
  | 'app.loadError'
  | 'app.loadErrorHint'
  | 'app.crash'
  | 'app.crashHint'
  | 'app.toTitle'
  | 'ui.claim'
  | 'ui.claimed'
  | 'ui.claimedTag'
  | 'ui.send'
  | 'ui.build'
  | 'ui.equip'
  | 'ui.upgrade'
  | 'ui.battle'
  | 'ui.settings'
  | 'ui.levelOf'
  | 'ui.max'
  | 'ui.capNow'
  | 'panel.news'
  | 'panel.profile'
  | 'panel.missions'
  | 'panel.storage'
  | 'panel.shop'
  | 'panel.treasureMenu'
  | 'panel.team'
  | 'panel.catGuide'
  | 'panel.enemyGuide'
  | 'panel.baseUpgrades'
  | 'rank.label'
  | 'rank.user'
  | 'lobby.missionEnergy'
  | 'team.confirm'
  | 'team.complete'
  | 'team.incomplete'
  | 'team.notOwned'
  | 'team.inTeam'
  | 'team.notInTeam'
  | 'team.details'
  | 'filter.trait'
  | 'filter.ability'
  | 'filter.mode'
  | 'filter.and'
  | 'filter.or'
  | 'filter.sortLevel'
  | 'filter.clear'
  | 'workshop.chooseFor'
  | 'upgrade.characterLevel'
  | 'talent.chooseDebuff'
  | 'talent.chooseTrait'
  | 'talent.hp'
  | 'talent.damage'
  | 'talent.title'
  | 'talent.debuffRes'
  | 'talent.orb'
  | 'talent.points'
  | 'talent.addPoint'
  | 'talent.reset'
  | 'talent.resetHint'
  | 'talent.resetTitle'
  | 'talent.resetBody'
  | 'talent.resetConfirm'
  | 'upgrade.units'
  | 'shop.buy'
  | 'upgrade.base'
  | 'pwa.install.heading'
  | 'pwa.install.hint'
  | 'pwa.install.button'
  | 'pwa.install.iosShare'
  | 'pwa.install.iosAdd'
  | 'pwa.install.iosConfirm'
  | 'pwa.update.ready'
  | 'pwa.update.apply'
  | 'pwa.update.later'

export const translations: Record<TranslationKey, TranslationEntry> = {
  'ui.close': { es: 'Cerrar', en: 'Close', zh: '关闭', fr: 'Fermer' },
  'ui.back': { es: 'Volver', en: 'Back', zh: '返回', fr: 'Retour' },
  'ui.cancel': { es: 'Cancelar', en: 'Cancel', zh: '取消', fr: 'Annuler' },
  'ui.confirm': { es: 'Confirmar', en: 'Confirm', zh: '确认', fr: 'Confirmer' },
  'ui.skip': { es: 'Saltar', en: 'Skip', zh: '跳过', fr: 'Passer' },
  'ui.retry': { es: 'Reintentar', en: 'Retry', zh: '重试', fr: 'Réessayer' },
  'gacha.credits': { es: 'Créditos de Cápsula', en: 'Capsule credits', zh: '扭蛋点数', fr: 'Crédits de capsule' },
  'gacha.roll': { es: 'Tirar', en: 'Roll', zh: '抽取', fr: 'Invoquer' },
  'gacha.storage': { es: 'Almacén', en: 'Storage', zh: '仓库', fr: 'Réserve' },
  'gacha.banners': { es: 'Banners', en: 'Banners', zh: '卡池', fr: 'Bannières' },
  'gacha.single': { es: 'Tirada Simple', en: 'Single roll', zh: '单抽', fr: 'Tirage simple' },
  'gacha.multi': { es: 'Tirada x11', en: 'Roll ×11', zh: '十一连抽', fr: 'Tirage ×11' },
  'gacha.missing': { es: 'Te faltan', en: 'You need', zh: '还差', fr: 'Il manque' },
  'gacha.missingUnit': { es: 'créditos', en: 'more credits', zh: '点数', fr: 'crédits' },
  'gacha.rates': { es: 'Ver tasas', en: 'See rates', zh: '查看概率', fr: 'Voir les taux' },
  'gacha.ratesNote': { es: 'Cada gato de una rareza tiene la misma probabilidad. Solo informativo.', en: 'Every cat of a rarity is equally likely. For information only.', zh: '同稀有度的猫概率相同，仅供参考。', fr: 'Chaque chat d’une rareté a la même probabilité. À titre indicatif.' },
  'gacha.winnable': { es: 'Personajes que puedes ganar', en: 'Characters you can win', zh: '可获得的角色', fr: 'Personnages à gagner' },
  'gacha.opening': { es: 'Abriendo la cápsula', en: 'Opening the capsule', zh: '正在开启扭蛋', fr: 'Ouverture de la capsule' },
  'gacha.result': { es: 'Resultado de la tirada', en: 'Roll results', zh: '抽取结果', fr: 'Résultat du tirage' },
  'gacha.new': { es: '¡NUEVO!', en: 'NEW!', zh: '全新！', fr: 'NOUVEAU !' },
  'gacha.continue': { es: 'Continuar', en: 'Continue', zh: '继续', fr: 'Continuer' },
  'gacha.again': { es: 'Tirar otra vez', en: 'Roll again', zh: '再抽一次', fr: 'Relancer' },
  'gacha.error': { es: 'No se pudo guardar la tirada. Inténtalo de nuevo.', en: 'The roll could not be saved. Try again.', zh: '抽取保存失败，请重试。', fr: 'Le tirage n’a pas pu être enregistré. Réessayez.' },
  'gacha.actionError': { es: 'No se pudo guardar el cambio. Inténtalo de nuevo.', en: 'The change could not be saved. Try again.', zh: '更改保存失败，请重试。', fr: 'La modification n’a pas pu être enregistrée. Réessayez.' },
  'gacha.activate': { es: 'Activar', en: 'Activate', zh: '激活', fr: 'Activer' },
  'gacha.activateAll': { es: 'Activar todas', en: 'Activate all', zh: '全部激活', fr: 'Tout activer' },
  'gacha.activatedCount': { es: 'Cápsulas activadas', en: 'Capsules activated', zh: '已激活扭蛋', fr: 'Capsules activées' },
  'gacha.activateNew': { es: 'Se une a tus gatos', en: 'Joins your cats', zh: '加入你的猫队', fr: 'Rejoint vos chats' },
  'gacha.activatePlus': { es: 'Sube su nivel +', en: 'Raises its + level', zh: '提升 + 等级', fr: 'Augmente son niveau +' },
  'gacha.exchange': { es: 'Intercambiar por', en: 'Exchange for', zh: '兑换为', fr: 'Échanger contre' },
  'gacha.exchangeWarn': { es: 'Perderás esta unidad nueva. ¿Intercambiarla?', en: 'You will lose this new unit. Exchange it?', zh: '你将失去这个新角色，确定兑换吗？', fr: 'Vous perdrez cette nouvelle unité. L’échanger ?' },
  'gacha.done.activated': { es: 'Activada', en: 'Activated', zh: '已激活', fr: 'Activée' },
  'gacha.done.exchanged': { es: 'Canjeada', en: 'Exchanged', zh: '已兑换', fr: 'Échangée' },
  'gacha.empty': { es: 'Sin cápsulas pendientes.', en: 'No pending capsules.', zh: '没有待处理的扭蛋。', fr: 'Aucune capsule en attente.' },
  'gacha.tagline.uberfest': { es: 'Más probabilidad de las rarezas altas, incluida la máxima.', en: 'Higher odds for top rarities, including the rarest.', zh: '高稀有度概率提升，含最高稀有度。', fr: 'Plus de chances pour les hautes raretés, la plus rare comprise.' },
  'gacha.tagline.epicfest': { es: 'Más probabilidad de las rarezas altas.', en: 'Higher odds for top rarities.', zh: '高稀有度概率提升。', fr: 'Plus de chances pour les hautes raretés.' },
  'gacha.tagline.estandar': { es: 'La selección de siempre.', en: 'The regular selection.', zh: '常规卡池。', fr: 'La sélection habituelle.' },
  'map.title': { es: 'Selección de Nivel', en: 'Stage select', zh: '选择关卡', fr: 'Choix de l’étape' },
  'map.energy': { es: 'Energía de misión', en: 'Mission energy', zh: '任务能量', fr: 'Énergie de mission' },
  'map.events': { es: 'Eventos', en: 'Events', zh: '活动', fr: 'Événements' },
  'map.sagas': { es: 'Sagas', en: 'Sagas', zh: '章节', fr: 'Sagas' },
  'map.state.locked': { es: 'Bloqueada', en: 'Locked', zh: '未解锁', fr: 'Verrouillée' },
  'map.state.unlocked': { es: 'Disponible', en: 'Available', zh: '可挑战', fr: 'Disponible' },
  'map.state.completed': { es: 'Superada', en: 'Cleared', zh: '已通关', fr: 'Réussie' },
  'map.state.current': { es: 'Etapa actual', en: 'Current stage', zh: '当前关卡', fr: 'Étape actuelle' },
  'map.state.event': { es: 'Evento', en: 'Event', zh: '活动', fr: 'Événement' },
  'map.boss': { es: 'Jefe', en: 'Boss', zh: '首领', fr: 'Boss' },
  'map.difficulty': { es: 'Dificultad', en: 'Difficulty', zh: '难度', fr: 'Difficulté' },
  'map.rewards': { es: 'Recompensas', en: 'Rewards', zh: '奖励', fr: 'Récompenses' },
  'map.enemies': { es: 'Enemigos', en: 'Enemies', zh: '敌人', fr: 'Ennemis' },
  'map.treasure': { es: 'Tesoro', en: 'Treasure', zh: '宝物', fr: 'Trésor' },
  'map.obtained': { es: 'Obtenido', en: 'Obtained', zh: '已获得', fr: 'Obtenu' },
  'map.newCat': { es: 'Gato nuevo', en: 'New cat', zh: '新猫', fr: 'Nouveau chat' },
  'map.attack': { es: '¡Atacar!', en: 'Attack!', zh: '出击！', fr: 'À l’attaque !' },
  'map.block.locked': { es: 'Antes supera', en: 'First clear', zh: '请先通过', fr: 'Réussissez d’abord' },
  'map.block.event': { es: 'Este evento ha terminado.', en: 'This event has ended.', zh: '活动已结束。', fr: 'Cet événement est terminé.' },
  'map.block.energy': { es: 'Falta energía', en: 'Energy needed', zh: '能量不足', fr: 'Énergie manquante' },
  'map.enemyBase': { es: 'Base enemiga', en: 'Enemy base', zh: '敌方基地', fr: 'Base ennemie' },
  'cannon.fire': { es: '¡Fuego!', en: 'Fire!', zh: '开炮！', fr: 'Feu !' },
  'cannon.recharging': { es: 'Recargando', en: 'Recharging', zh: '装填中', fr: 'Rechargement' },
  'cannon.off': { es: 'Sin cañón', en: 'No cannon', zh: '无大炮', fr: 'Pas de canon' },
  'cannon.rule': { es: 'Regla de la etapa', en: 'Stage rule', zh: '关卡规则', fr: 'Règle de l’étape' },
  'cannon.title': { es: 'Poder del cañón', en: 'Cannon power', zh: '大炮能力', fr: 'Pouvoir du canon' },
  'cannon.where': { es: 'Se cambia en', en: 'Changed at', zh: '在此更换：', fr: 'Se change à :' },
  'cannon.power.base': { es: 'Descarga', en: 'Blast', zh: '轰击', fr: 'Décharge' },
  'cannon.power.Knockback': { es: 'Retroceso', en: 'Knockback', zh: '击退', fr: 'Recul' },
  'cannon.power.Weaken': { es: 'Debilitar', en: 'Weaken', zh: '削弱', fr: 'Affaiblir' },
  'cannon.power.Freeze': { es: 'Congelar', en: 'Freeze', zh: '冰冻', fr: 'Geler' },
  'cannon.power.Slow': { es: 'Ralentizar', en: 'Slow', zh: '减速', fr: 'Ralentir' },
  'cannon.power.Curse': { es: 'Maldecir', en: 'Curse', zh: '诅咒', fr: 'Maudire' },
  'cannon.desc.base': { es: 'Una bala de cañón que barre a los enemigos cercanos a tu base.', en: 'A cannonball that sweeps the enemies near your base.', zh: '一发炮弹，横扫基地附近的敌人。', fr: 'Un boulet qui balaie les ennemis près de votre base.' },
  'cannon.desc.Knockback': { es: 'Una onda que además empuja hacia atrás a los enemigos alcanzados.', en: 'A wave that also pushes the enemies it hits back.', zh: '冲击波还会把被击中的敌人击退。', fr: 'Une onde qui repousse aussi les ennemis touchés.' },
  'cannon.desc.Weaken': { es: 'Les quita fuerza: los enemigos alcanzados hacen menos daño.', en: 'Saps their strength: enemies hit deal less damage.', zh: '削弱力量：被击中的敌人伤害降低。', fr: 'Les affaiblit : les ennemis touchés font moins de dégâts.' },
  'cannon.desc.Freeze': { es: 'Los deja quietos, sin moverse ni atacar.', en: 'Leaves them frozen, unable to move or attack.', zh: '让敌人停住，无法移动或攻击。', fr: 'Les fige, sans bouger ni attaquer.' },
  'cannon.desc.Slow': { es: 'Los enemigos alcanzados avanzan más despacio.', en: 'Enemies hit move more slowly.', zh: '被击中的敌人移动更慢。', fr: 'Les ennemis touchés avancent plus lentement.' },
  'cannon.desc.Curse': { es: 'Anula sus habilidades especiales mientras dura.', en: 'Cancels their special abilities while it lasts.', zh: '持续期间使其特殊能力失效。', fr: 'Annule leurs capacités spéciales pendant sa durée.' },
  'pause.resumeHint': { es: 'Vuelve justo donde lo dejaste', en: 'Back right where you left off', zh: '回到暂停的地方', fr: 'Reprenez là où vous vous êtes arrêté' },
  'pause.restartHint': { es: 'Empieza la etapa de nuevo', en: 'Start the stage over', zh: '重新开始本关', fr: 'Recommencez l’étape' },
  'pause.leaveHint': { es: 'Vuelve al mapa', en: 'Back to the map', zh: '返回地图', fr: 'Retour à la carte' },
  'pause.restartAsk': { es: '¿Empezar de nuevo?', en: 'Start over?', zh: '要重新开始吗？', fr: 'Recommencer ?' },
  'pause.leaveAsk': { es: '¿Salir al mapa?', en: 'Leave to the map?', zh: '要返回地图吗？', fr: 'Retourner à la carte ?' },
  'pause.keepPlaying': { es: 'Seguir jugando', en: 'Keep playing', zh: '继续游戏', fr: 'Continuer à jouer' },
  'pause.music': { es: 'Música', en: 'Music', zh: '音乐', fr: 'Musique' },
  'pause.effects': { es: 'Efectos', en: 'Effects', zh: '音效', fr: 'Effets' },
  'battle.energy': { es: 'Energía', en: 'Energy', zh: '能量', fr: 'Énergie' },
  'battle.playerBase': { es: 'Base jugador', en: 'Your base', zh: '我方基地', fr: 'Votre base' },
  'battle.enemyBase': { es: 'Base enemiga', en: 'Enemy base', zh: '敌方基地', fr: 'Base ennemie' },
  'battle.barrier': { es: 'Barrera del jefe activa', en: 'Boss barrier active', zh: '首领护盾生效', fr: 'Barrière du boss active' },
  'battle.cannon': { es: 'Cañón', en: 'Cannon', zh: '大炮', fr: 'Canon' },
  'battle.speed': { es: 'Velocidad', en: 'Speed', zh: '速度', fr: 'Vitesse' },
  'battle.pause': { es: 'Pausar', en: 'Pause', zh: '暂停', fr: 'Pause' },
  'battle.zoomIn': { es: 'Acercar', en: 'Zoom in', zh: '放大', fr: 'Zoomer' },
  'battle.zoomOut': { es: 'Alejar', en: 'Zoom out', zh: '缩小', fr: 'Dézoomer' },
  'battle.minimap': { es: 'Mapa del campo', en: 'Field map', zh: '战场地图', fr: 'Carte du terrain' },
  'battle.minimapValue': { es: 'Vista al {percent} % del campo', en: 'View at {percent}% of the field', zh: '视野位于战场 {percent}%', fr: 'Vue à {percent} % du terrain' },
  'battle.paused': { es: 'Batalla en pausa', en: 'Battle paused', zh: '战斗暂停', fr: 'Combat en pause' },
  'battle.resume': { es: 'Reanudar', en: 'Resume', zh: '继续', fr: 'Reprendre' },
  'battle.restart': { es: 'Reiniciar', en: 'Restart', zh: '重新开始', fr: 'Recommencer' },
  'battle.leave': { es: 'Abandonar', en: 'Leave', zh: '放弃', fr: 'Abandonner' },
  'battle.restartWarn': { es: 'Se cobra de nuevo la energía de misión y no se devuelven los objetos usados.', en: 'Mission energy is charged again and used items are not returned.', zh: '将再次消耗任务能量，已用道具不退还。', fr: 'L’énergie de mission est à nouveau débitée et les objets utilisés ne sont pas rendus.' },
  'battle.leaveWarn': { es: 'Pierdes la energía de misión y los objetos usados en esta batalla.', en: 'You lose the mission energy and items spent on this battle.', zh: '你将失去本场消耗的任务能量和道具。', fr: 'Vous perdez l’énergie de mission et les objets utilisés.' },
  'battle.deploy': { es: 'Desplegar', en: 'Deploy', zh: '出战', fr: 'Déployer' },
  'battle.cost': { es: 'coste', en: 'cost', zh: '费用', fr: 'coût' },
  'battle.recharging': { es: 'recargando', en: 'recharging', zh: '冷却中', fr: 'en recharge' },
  'battle.noEnergy': { es: 'falta energía', en: 'not enough energy', zh: '能量不足', fr: 'énergie insuffisante' },
  'battle.info': { es: 'Información de unidades', en: 'Unit info', zh: '单位信息', fr: 'Infos des unités' },
  'battle.infoHint': { es: 'Toca un gato para ver su ficha.', en: 'Tap a cat to see its details.', zh: '点击猫查看详情。', fr: 'Touchez un chat pour voir sa fiche.' },
  'battle.role': { es: 'Rol', en: 'Role', zh: '定位', fr: 'Rôle' },
  'result.victory': { es: 'Victoria', en: 'Victory', zh: '胜利', fr: 'Victoire' },
  'result.defeat': { es: 'Derrota', en: 'Defeat', zh: '失败', fr: 'Défaite' },
  'result.reward': { es: 'Recompensa', en: 'Reward', zh: '奖励', fr: 'Récompense' },
  'result.defeatHint': { es: 'Mejora a tus gatos o cambia el equipo y vuelve a intentarlo.', en: 'Upgrade your cats or change the team and try again.', zh: '强化猫或调整队伍后再试一次。', fr: 'Améliorez vos chats ou changez d’équipe, puis réessayez.' },
  'result.next': { es: 'Siguiente', en: 'Next', zh: '下一关', fr: 'Suivante' },
  'result.repeat': { es: 'Repetir', en: 'Repeat', zh: '再来一次', fr: 'Rejouer' },
  'result.map': { es: 'Volver al mapa', en: 'Back to map', zh: '返回地图', fr: 'Retour à la carte' },
  'result.upgrade': { es: 'Mejorar equipo', en: 'Upgrade team', zh: '强化队伍', fr: 'Améliorer l’équipe' },
  'result.arc': { es: 'Arco completado', en: 'Arc completed', zh: '篇章完成', fr: 'Arc terminé' },
  'result.set': { es: 'Set de tesoros completado', en: 'Treasure set completed', zh: '宝物套装完成', fr: 'Collection de trésors complète' },
  'result.newCat': { es: 'Nuevo gato', en: 'New cat', zh: '新猫', fr: 'Nouveau chat' },
  'ability.kind.TraitTargeting': { es: 'Fuerte contra', en: 'Strong against', zh: '克制', fr: 'Fort contre' },
  'ability.kind.Neutral': { es: 'Ataque reforzado', en: 'Boosted attack', zh: '强化攻击', fr: 'Attaque renforcée' },
  'ability.kind.TraitResistance': { es: 'Resistente a', en: 'Resists', zh: '抗性', fr: 'Résiste à' },
  'ability.kind.MassiveDamage': { es: 'Golpe letal', en: 'Massive blow', zh: '致命一击', fr: 'Coup fatal' },
  'ability.kind.TraitKiller': { es: 'Cazador de', en: 'Slayer of', zh: '猎杀', fr: 'Tueur de' },
  'ability.kind.Shield': { es: 'Escudo', en: 'Shield', zh: '护盾', fr: 'Bouclier' },
  'ability.kind.SummonOnDeath': { es: 'Invoca al caer', en: 'Summons on defeat', zh: '倒下时召唤', fr: 'Invoque à sa chute' },
  'ability.kind.Strengthen': { es: 'Se fortalece herido', en: 'Stronger when hurt', zh: '受伤强化', fr: 'Plus fort blessé' },
  'ability.kind.Dodge': { es: 'Esquiva', en: 'Dodge', zh: '闪避', fr: 'Esquive' },
  'ability.kind.Survive': { es: 'Sobrevive', en: 'Survives', zh: '坚韧', fr: 'Survit' },
  'ability.kind.Knockback': { es: 'Retroceso', en: 'Knockback', zh: '击退', fr: 'Recul' },
  'ability.kind.ExtraMoney': { es: 'Energía extra', en: 'Extra energy', zh: '额外能量', fr: 'Énergie bonus' },
  'ability.immune': { es: 'Inmunidades', en: 'Immunities', zh: '免疫', fr: 'Immunités' },
  'role.Single': { es: 'Duelista', en: 'Duelist', zh: '决斗者', fr: 'Duelliste' },
  'role.Area': { es: 'Contra grupos', en: 'Crowd breaker', zh: '范围输出', fr: 'Anti-groupe' },
  'role.LongRange': { es: 'Tirador', en: 'Sharpshooter', zh: '远程射手', fr: 'Tireur' },
  'role.MultiHit': { es: 'Golpes en cadena', en: 'Chain striker', zh: '连击手', fr: 'Frappes en chaîne' },
  'role.Critical': { es: 'Crítico', en: 'Critical striker', zh: '暴击手', fr: 'Critique' },
  'role.wall': { es: 'Muro', en: 'Wall', zh: '肉盾', fr: 'Rempart' },
  'player.create.title': { es: '¡Bienvenido, recluta!', en: 'Welcome, recruit!', zh: '欢迎你，新兵！', fr: 'Bienvenue, recrue !' },
  'player.create.hint': { es: 'Elige cómo te llamarán tus gatos.', en: 'Choose what your cats will call you.', zh: '选择猫咪们对你的称呼。', fr: "Choisis comment tes chats t'appelleront." },
  'player.create.saveHint': { es: 'Ponle nombre a tu partida: tu progreso se queda contigo.', en: 'Name your save: your progress stays with you.', zh: '为你的存档命名：进度会保留。', fr: 'Nomme ta partie : ta progression est conservée.' },
  'player.name': { es: 'Nombre de jugador', en: 'Player name', zh: '玩家名称', fr: 'Nom du joueur' },
  'player.namePlaceholder': { es: 'Escribe tu nombre', en: 'Type your name', zh: '输入你的名字', fr: 'Écris ton nom' },
  'player.nameRule': { es: 'De 2 a 16 letras. Lo puedes cambiar luego en el Perfil.', en: '2 to 16 letters. You can change it later in your Profile.', zh: '2到16个字符，之后可在个人资料中修改。', fr: 'De 2 à 16 lettres. Modifiable ensuite dans le Profil.' },
  'player.avatar': { es: 'Avatar', en: 'Avatar', zh: '头像', fr: 'Avatar' },
  'player.start': { es: 'Empezar', en: 'Start', zh: '开始', fr: 'Commencer' },
  'player.local': { es: 'Se guarda en este dispositivo · sin internet', en: 'Saved on this device · no internet', zh: '保存在本设备 · 无需联网', fr: 'Enregistré sur cet appareil · sans internet' },
  'player.full': { es: 'Ya hay 4 jugadores en este dispositivo.', en: 'This device already has 4 players.', zh: '本设备已有4名玩家。', fr: 'Cet appareil a déjà 4 joueurs.' },
  'player.pick.title': { es: '¿Quién juega?', en: "Who's playing?", zh: '谁来玩？', fr: 'Qui joue ?' },
  'player.pick.hint': { es: 'Cada jugador tiene su propia partida en este dispositivo.', en: 'Each player has their own save on this device.', zh: '每位玩家在本设备上都有自己的存档。', fr: 'Chaque joueur a sa propre partie sur cet appareil.' },
  'player.now': { es: 'Ahora', en: 'Now', zh: '当前', fr: 'Actuel' },
  'player.new': { es: 'Nuevo jugador', en: 'New player', zh: '新玩家', fr: 'Nouveau joueur' },
  'player.close': { es: 'Cerrar', en: 'Close', zh: '关闭', fr: 'Fermer' },
  'player.switch': { es: 'Cambiar de jugador', en: 'Switch player', zh: '切换玩家', fr: 'Changer de joueur' },
  'player.switchShort': { es: 'Cambiar', en: 'Switch', zh: '切换', fr: 'Changer' },
  'player.hello': { es: 'Hola de nuevo', en: 'Welcome back', zh: '欢迎回来', fr: 'Bon retour' },
  'player.rename': { es: 'Cambiar nombre', en: 'Change name', zh: '修改名称', fr: 'Changer de nom' },
  'player.renameSave': { es: 'Guardar nombre', en: 'Save name', zh: '保存名称', fr: 'Enregistrer le nom' },
  'player.renameCancel': { es: 'Cancelar', en: 'Cancel', zh: '取消', fr: 'Annuler' },
  'code.heading': { es: 'Canjear código', en: 'Redeem code', zh: '兑换码', fr: 'Utiliser un code' },
  'code.hint': { es: 'Escribe un código de regalo. Cada código se canjea una vez por jugador.', en: 'Enter a gift code. Each code can be redeemed once per player.', zh: '输入礼品码。每位玩家每个码只能兑换一次。', fr: "Saisis un code cadeau. Chaque code s'utilise une fois par joueur." },
  'code.label': { es: 'Código', en: 'Code', zh: '兑换码', fr: 'Code' },
  'code.redeem': { es: 'Canjear', en: 'Redeem', zh: '兑换', fr: 'Utiliser' },
  'code.done': { es: '¡Código canjeado! Ya está en tu cuenta.', en: "Code redeemed! It's in your account.", zh: '兑换成功！已发放到你的账户。', fr: "Code utilisé ! C'est sur ton compte." },
  'code.invalid': { es: 'Código no válido. Revisa que esté bien escrito.', en: 'Invalid code. Check the spelling.', zh: '无效的兑换码，请检查拼写。', fr: "Code invalide. Vérifie l'orthographe." },
  'code.used': { es: 'Ya canjeaste este código. Cada jugador puede usarlo una vez.', en: 'You already redeemed this code. Each player can use it once.', zh: '你已兑换过此码，每位玩家只能使用一次。', fr: 'Tu as déjà utilisé ce code. Une fois par joueur.' },
  'code.expired': { es: 'Este código caducó. Estate atento a las Noticias para el próximo.', en: 'This code has expired. Watch the News for the next one.', zh: '此码已过期，请关注新闻获取下一个。', fr: 'Ce code a expiré. Surveille les Actualités pour le prochain.' },
  'code.failed': { es: 'No se pudo canjear. Inténtalo de nuevo.', en: "Couldn't redeem. Try again.", zh: '兑换失败，请重试。', fr: 'Échec. Réessaie.' },
  'code.count': { es: 'Códigos canjeados', en: 'Codes redeemed', zh: '已兑换', fr: 'Codes utilisés' },
  'rule.heading': { es: 'Reglas', en: 'Rules', zh: '规则', fr: 'Règles' },
  'rule.rarity': { es: 'Solo rareza:', en: 'Rarity only:', zh: '仅限稀有度：', fr: 'Rareté seulement :' },
  'rule.maxCost': { es: 'Coste máximo:', en: 'Max cost:', zh: '最高费用：', fr: 'Coût max :' },
  'rule.maxDeployed': { es: 'Gatos a la vez:', en: 'Cats at once:', zh: '同时出战：', fr: 'Chats à la fois :' },
  'rule.once': { es: 'Cada gato, una vez', en: 'Each cat once', zh: '每只猫仅一次', fr: 'Chaque chat une fois' },
  'rule.noCannon': { es: 'Sin cañón', en: 'No cannon', zh: '禁用大炮', fr: 'Sans canon' },
  'rule.fragileBase': { es: 'Base frágil', en: 'Fragile base', zh: '脆弱基地', fr: 'Base fragile' },
  'rule.energy': { es: 'Energía', en: 'Energy', zh: '能量', fr: 'Énergie' },
  'rule.startFull': { es: 'Empiezas con energía llena', en: 'Start with full energy', zh: '开局能量全满', fr: 'Énergie pleine au départ' },
  'rule.timeLimit': { es: 'Gana antes de', en: 'Win within', zh: '限时获胜', fr: 'Gagne en moins de' },
  'rule.enemySpeed': { es: 'Enemigos más rápidos', en: 'Faster enemies', zh: '敌人加速', fr: 'Ennemis plus rapides' },
  'rule.enemyStrength': { es: 'Enemigos más fuertes', en: 'Stronger enemies', zh: '敌人增强', fr: 'Ennemis plus forts' },
  'rule.playerDamage': { es: 'Daño de tus gatos', en: "Your cats' damage", zh: '我方伤害', fr: 'Dégâts de tes chats' },
  'rule.playerHp': { es: 'Vida de tus gatos', en: "Your cats' health", zh: '我方生命', fr: 'Vie de tes chats' },
  'rule.fixedTeam': { es: 'Equipo fijo', en: 'Fixed team', zh: '固定队伍', fr: 'Équipe imposée' },
  'rule.conveyor': { es: 'Cinta: los gatos llegan solos', en: 'Conveyor: cats arrive on their own', zh: '传送带：猫咪自动到来', fr: 'Tapis : les chats arrivent seuls' },
  'rule.enrage': { es: 'El jefe se enfurece', en: 'The boss gets enraged', zh: '首领会狂暴', fr: 'Le boss enrage' },
  'rule.survival': { es: 'Oleadas sin fin', en: 'Endless waves', zh: '无尽波次', fr: 'Vagues sans fin' },
  'rule.blocked': { es: 'La regla no lo permite', en: 'Not allowed by the rules', zh: '规则不允许', fr: 'Interdit par les règles' },
  'mode.title': { es: 'Retos', en: 'Challenges', zh: '挑战', fr: 'Défis' },
  'mode.tab.daily': { es: 'Reto del día', en: 'Daily challenge', zh: '每日挑战', fr: 'Défi du jour' },
  'mode.daily.title': { es: 'Reto del día', en: 'Daily challenge', zh: '每日挑战', fr: 'Défi du jour' },
  'mode.daily.lead': { es: 'Una etapa conocida con dos reglas nuevas cada día.', en: 'A known stage with two new rules every day.', zh: '每天一个熟悉的关卡加两条新规则。', fr: 'Une étape connue avec deux nouvelles règles chaque jour.' },
  'mode.daily.done': { es: 'Superado hoy', en: 'Cleared today', zh: '今日已完成', fr: "Réussi aujourd'hui" },
  'mode.daily.next': { es: 'nuevo reto en', en: 'new challenge in', zh: '新挑战倒计时', fr: 'nouveau défi dans' },
  'mode.dailyDone': { es: '¡Reto del día superado!', en: 'Daily challenge cleared!', zh: '每日挑战完成！', fr: 'Défi du jour réussi !' },
  'mode.alreadyDone': { es: 'Ya cobraste el premio de hoy', en: "Today's reward already claimed", zh: '今日奖励已领取', fr: 'Récompense du jour déjà reçue' },
  'mode.reward': { es: 'Premio', en: 'Reward', zh: '奖励', fr: 'Récompense' },
  'mode.unlockHint': { es: 'Gana 3 etapas de la campaña para desbloquear los retos.', en: 'Win 3 campaign stages to unlock challenges.', zh: '赢得3个战役关卡以解锁挑战。', fr: 'Gagne 3 étapes de campagne pour débloquer les défis.' },
  'mode.play': { es: 'Jugar', en: 'Play', zh: '开始', fr: 'Jouer' },
  'mode.locked': { es: 'Bloqueado', en: 'Locked', zh: '未解锁', fr: 'Verrouillé' },
  'mode.noEnergy': { es: 'Sin energía', en: 'No energy', zh: '能量不足', fr: "Pas d'énergie" },
  'mode.backToChallenges': { es: 'Volver a Retos', en: 'Back to Challenges', zh: '返回挑战', fr: 'Retour aux défis' },
  'mode.timeLeft': { es: 'Tiempo', en: 'Time', zh: '时间', fr: 'Temps' },
  'mode.tab.stars': { es: 'Estrellas', en: 'Stars', zh: '星级', fr: 'Étoiles' },
  'mode.star.play': { es: 'Jugar con estrellas', en: 'Play stars', zh: '星级挑战', fr: 'Jouer étoiles' },
  'mode.star.new': { es: '¡Nueva estrella!', en: 'New star!', zh: '获得新星！', fr: 'Nouvelle étoile !' },
  'mode.noReward': { es: 'Premio ya cobrado', en: 'Reward already claimed', zh: '奖励已领取', fr: 'Récompense déjà reçue' },
  'mode.stars.lead': { es: 'Vuelve a las etapas ganadas con enemigos más fuertes: ★2 (×1,3) y ★3 (×1,6). Premio la primera vez.', en: 'Replay won stages with stronger enemies: ★2 (×1.3) and ★3 (×1.6). Reward the first time.', zh: '以更强的敌人重玩已通关关卡：★2（×1.3）和★3（×1.6）。首次通关有奖励。', fr: 'Rejoue les étapes gagnées avec des ennemis plus forts : ★2 (×1,3) et ★3 (×1,6). Récompense la première fois.' },
  'mode.stars.total': { es: 'Estrellas', en: 'Stars', zh: '星数', fr: 'Étoiles' },
  'mode.stars.none': { es: 'Gana etapas de los capítulos 1 a 4 para jugarlas con estrellas.', en: 'Win stages in chapters 1 to 4 to play them with stars.', zh: '通关第1至4章的关卡即可进行星级挑战。', fr: 'Gagne des étapes des chapitres 1 à 4 pour les jouer en étoiles.' },
  'mode.chapter': { es: 'Capítulo', en: 'Chapter', zh: '章节', fr: 'Chapitre' },
  'mode.tab.tower': { es: 'Torre Felina', en: 'Cat Tower', zh: '猫咪塔', fr: 'Tour féline' },
  'mode.tower.lead': { es: '30 pisos que no gastan energía. Cada piso es más duro; cada 5, un premio grande.', en: '30 floors that cost no energy. Each floor is harder; every 5, a big reward.', zh: '30层，不消耗能量。每层更难；每5层有大奖。', fr: '30 étages sans énergie. Chaque étage est plus dur ; tous les 5, une grosse récompense.' },
  'mode.tower.floor': { es: 'Piso', en: 'Floor', zh: '第', fr: 'Étage' },
  'mode.tower.done': { es: '¡Torre completa!', en: 'Tower complete!', zh: '塔已通关！', fr: 'Tour terminée !' },
  'mode.tower.milestones': { es: 'Premios de la torre', en: 'Tower rewards', zh: '塔奖励', fr: 'Récompenses de la tour' },
  'mode.tower.cleared': { es: 'Piso superado:', en: 'Floor cleared:', zh: '通关层数：', fr: 'Étage réussi :' },
  'mode.tab.rewards': { es: 'Premios', en: 'Rewards', zh: '奖励', fr: 'Récompenses' },
  'mode.login.title': { es: 'Premio por días seguidos', en: 'Daily streak reward', zh: '连续登录奖励', fr: 'Récompense de série' },
  'mode.login.day': { es: 'Día', en: 'Day', zh: '第', fr: 'Jour' },
  'mode.login.claimed': { es: 'Cobrado', en: 'Claimed', zh: '已领取', fr: 'Reçu' },
  'mode.claim': { es: 'Cobrar', en: 'Claim', zh: '领取', fr: 'Récupérer' },
  'mode.ach.title': { es: 'Logros', en: 'Achievements', zh: '成就', fr: 'Succès' },
  'ach.wins': { es: 'Etapas ganadas:', en: 'Stages won:', zh: '通关关卡：', fr: 'Étapes gagnées :' },
  'ach.cats': { es: 'Gatos reunidos:', en: 'Cats collected:', zh: '收集猫咪：', fr: 'Chats réunis :' },
  'ach.evolved': { es: 'Gatos evolucionados:', en: 'Cats evolved:', zh: '进化猫咪：', fr: 'Chats évolués :' },
  'ach.treasures': { es: 'Tesoros:', en: 'Treasures:', zh: '宝物：', fr: 'Trésors :' },
  'ach.stars': { es: 'Estrellas:', en: 'Stars:', zh: '星数：', fr: 'Étoiles :' },
  'ach.towerFloor': { es: 'Piso de la torre:', en: 'Tower floor:', zh: '塔层：', fr: 'Étage de la tour :' },
  'ach.enemiesSeen': { es: 'Enemigos vistos:', en: 'Enemies seen:', zh: '见过的敌人：', fr: 'Ennemis vus :' },
  'mode.tab.arena': { es: 'Arena', en: 'Arena', zh: '竞技场', fr: 'Arène' },
  'mode.tab.survival': { es: 'Supervivencia', en: 'Survival', zh: '生存', fr: 'Survie' },
  'mode.arena.lead': { es: 'Una etapa por semana. Elige riesgos: cada uno sube los puntos. También cuentan la vida de tu base y la rapidez.', en: 'One stage per week. Pick risks: each one raises the points. Your base health and speed count too.', zh: '每周一个关卡。选择风险：每个都会提高分数。基地生命和速度也计分。', fr: 'Une étape par semaine. Choisis des risques : chacun augmente les points. La vie de ta base et la rapidité comptent aussi.' },
  'mode.arena.week': { es: 'Etapa de la semana', en: 'Stage of the week', zh: '本周关卡', fr: 'Étape de la semaine' },
  'mode.arena.best': { es: 'Tu récord', en: 'Your best', zh: '你的纪录', fr: 'Ton record' },
  'mode.arena.multiplier': { es: 'Puntos', en: 'Points', zh: '分数倍率', fr: 'Points' },
  'mode.arena.risks': { es: 'Riesgos', en: 'Risks', zh: '风险', fr: 'Risques' },
  'mode.arena.score': { es: 'Puntos:', en: 'Points:', zh: '得分：', fr: 'Points :' },
  'mode.record': { es: '¡Nuevo récord!', en: 'New record!', zh: '新纪录！', fr: 'Nouveau record !' },
  'mode.survival.lead': { es: 'Oleadas sin fin que se endurecen cada minuto. Cuenta el tiempo que aguantas.', en: 'Endless waves that get harder every minute. What counts is how long you last.', zh: '每分钟变强的无尽波次。坚持越久越好。', fr: 'Des vagues sans fin qui durcissent chaque minute. Seul compte le temps tenu.' },
  'mode.survival.best': { es: 'Tu récord', en: 'Your best', zh: '你的纪录', fr: 'Ton record' },
  'mode.survival.time': { es: 'Aguantaste', en: 'You lasted', zh: '坚持时间', fr: 'Tu as tenu' },
  'mode.ranking': { es: 'Ranking del dispositivo', en: 'Device ranking', zh: '本机排行', fr: "Classement de l'appareil" },
  'mode.ranking.empty': { es: 'Todavía nadie tiene récord.', en: 'Nobody has a record yet.', zh: '还没有人创造纪录。', fr: "Personne n'a encore de record." },
  'battle.fury': { es: '¡Furia!', en: 'Fury!', zh: '狂暴！', fr: 'Furie !' },
  'map.bossPhases': { es: 'Jefe por fases: se enfurece al 50 % y al 25 % de vida.', en: 'Phased boss: enrages at 50% and 25% health.', zh: '阶段首领：生命50%和25%时狂暴。', fr: 'Boss à phases : enrage à 50 % et 25 % de vie.' },
  'map.season.summer': { es: 'Verano', en: 'Summer', zh: '夏', fr: 'Été' },
  'mode.tab.expedition': { es: 'Travesía', en: 'Journey', zh: '远征之旅', fr: 'Traversée' },
  'mode.exp.lead': { es: '8 etapas seguidas. Tras cada victoria eliges 1 de 3 bendiciones que duran todo el viaje. Si pierdes, se acaba.', en: '8 stages in a row. After each win, pick 1 of 3 blessings that last the whole journey. Lose and it ends.', zh: '连续8个关卡。每次胜利后从3个祝福中选1个，持续整段旅程。失败即结束。', fr: "8 étapes d'affilée. Après chaque victoire, choisis 1 bénédiction sur 3 pour tout le voyage. Une défaite y met fin." },
  'mode.exp.best': { es: 'Mejor travesía', en: 'Best journey', zh: '最佳纪录', fr: 'Meilleure traversée' },
  'mode.exp.stage': { es: 'Etapa', en: 'Stage', zh: '关卡', fr: 'Étape' },
  'mode.exp.start': { es: 'Empezar travesía', en: 'Start journey', zh: '开始旅程', fr: 'Commencer la traversée' },
  'mode.exp.choose': { es: 'Elige una bendición', en: 'Pick a blessing', zh: '选择一个祝福', fr: 'Choisis une bénédiction' },
  'mode.exp.blessings': { es: 'Tus bendiciones', en: 'Your blessings', zh: '你的祝福', fr: 'Tes bénédictions' },
  'mode.exp.quit': { es: 'Abandonar travesía', en: 'Abandon journey', zh: '放弃旅程', fr: 'Abandonner la traversée' },
  'mode.exp.cleared': { es: 'Etapas superadas:', en: 'Stages cleared:', zh: '已通关：', fr: 'Étapes réussies :' },
  'mode.exp.done': { es: '¡Travesía completa!', en: 'Journey complete!', zh: '旅程完成！', fr: 'Traversée terminée !' },
  'mode.exp.over': { es: 'Fin de la travesía. Llegaste a', en: 'Journey over. You reached', zh: '旅程结束。到达', fr: 'Fin de la traversée. Tu as atteint' },
  'blessing.claws': { es: 'Garras afiladas', en: 'Sharp claws', zh: '锋利爪子', fr: 'Griffes aiguisées' },
  'blessing.fur': { es: 'Pelaje grueso', en: 'Thick fur', zh: '厚实皮毛', fr: 'Fourrure épaisse' },
  'blessing.catnip': { es: 'Hierba gatera', en: 'Catnip', zh: '猫薄荷', fr: 'Herbe à chat' },
  'blessing.breakfast': { es: 'Buen desayuno', en: 'Hearty breakfast', zh: '丰盛早餐', fr: 'Bon petit-déjeuner' },
  'blessing.gunpowder': { es: 'Pólvora seca', en: 'Dry gunpowder', zh: '干燥火药', fr: 'Poudre sèche' },
  'blessing.walls': { es: 'Muralla de cartón', en: 'Cardboard wall', zh: '纸板城墙', fr: 'Rempart en carton' },
  'blessing.mud': { es: 'Barro pegajoso', en: 'Sticky mud', zh: '黏泥', fr: 'Boue collante' },
  'blessing.fear': { es: 'Bufido temible', en: 'Fearsome hiss', zh: '可怕嘶声', fr: 'Feulement terrible' },
  'mode.tab.conveyor': { es: 'Cinta', en: 'Conveyor', zh: '传送带', fr: 'Tapis' },
  'mode.tab.puzzles': { es: 'Puzle', en: 'Puzzle', zh: '谜题', fr: 'Puzzle' },
  'mode.tab.board': { es: 'Tablero', en: 'Board', zh: '棋盘', fr: 'Plateau' },
  'mode.conveyor.lead': { es: 'Sin energía: los gatos llegan solos a la cinta. Tócalos para desplegarlos.', en: 'No energy: cats arrive on the conveyor. Tap them to deploy.', zh: '无需能量：猫咪会自动来到传送带上。点击即可出战。', fr: 'Sans énergie : les chats arrivent sur le tapis. Touche-les pour les déployer.' },
  'mode.conveyor.cleared': { es: '¡Cinta superada!', en: 'Conveyor cleared!', zh: '传送带关卡完成！', fr: 'Tapis réussi !' },
  'mode.puzzle.lead': { es: 'Equipo fijo y energía llena. Cuanta más vida de base te quede, más estrellas.', en: 'Fixed team and full energy. The more base health left, the more stars.', zh: '固定队伍，能量全满。基地剩余生命越多，星越多。', fr: "Équipe imposée et énergie pleine. Plus ta base garde de vie, plus d'étoiles." },
  'mode.puzzle.stars': { es: 'Puzle superado:', en: 'Puzzle cleared:', zh: '谜题完成：', fr: 'Puzzle réussi :' },
  'mode.board.lead': { es: 'Cada victoria te da un dado (máx. 10). Tira y cobra la casilla.', en: 'Each win gives you a die (max 10). Roll and collect the tile.', zh: '每次胜利获得一个骰子（最多10个）。掷骰领取格子奖励。', fr: 'Chaque victoire donne un dé (max 10). Lance et récupère la case.' },
  'mode.board.lap': { es: 'Vuelta completa', en: 'Full lap', zh: '完成一圈', fr: 'Tour complet' },
  'mode.board.dice': { es: 'Dados', en: 'Dice', zh: '骰子', fr: 'Dés' },
  'mode.board.laps': { es: 'Vueltas', en: 'Laps', zh: '圈数', fr: 'Tours' },
  'mode.board.start': { es: 'Salida', en: 'Start', zh: '起点', fr: 'Départ' },
  'mode.board.extraDie': { es: '+1 dado', en: '+1 die', zh: '+1骰子', fr: '+1 dé' },
  'mode.board.roll': { es: 'Tirar dado', en: 'Roll die', zh: '掷骰子', fr: 'Lancer le dé' },
  'mode.board.rolled': { es: 'Sacaste', en: 'You rolled', zh: '掷出', fr: 'Tu as fait' },
  'mode.board.die': { es: '+1 dado para el Tablero', en: '+1 die for the Board', zh: '+1棋盘骰子', fr: '+1 dé pour le plateau' },
  'title.play': { es: 'Jugar', en: 'Play', zh: '开始', fr: 'Jouer' },
  'title.continue': { es: 'Continuar', en: 'Continue', zh: '继续', fr: 'Continuer' },
  'menu.heading': { es: 'Menú Principal', en: 'Main Menu', zh: '主菜单', fr: 'Menu Principal' },
  'menu.levels': { es: 'Niveles', en: 'Levels', zh: '关卡', fr: 'Niveaux' },
  'menu.gacha': { es: 'Gacha', en: 'Gacha', zh: '扭蛋', fr: 'Gacha' },
  'menu.upgrade': { es: 'Mejorar', en: 'Upgrade', zh: '升级', fr: 'Améliorer' },
  'menu.settings': { es: 'Configuración', en: 'Settings', zh: '设置', fr: 'Configuration' },
  'settings.heading': { es: 'Configuración', en: 'Settings', zh: '设置', fr: 'Configuration' },
  'settings.musicVolume': { es: 'Volumen de música', en: 'Music volume', zh: '音乐音量', fr: 'Volume de la musique' },
  'settings.sfxVolume': { es: 'Volumen de efectos', en: 'Effects volume', zh: '音效音量', fr: 'Volume des effets' },
  'settings.language': { es: 'Idioma', en: 'Language', zh: '语言', fr: 'Langue' },
  'settings.theme': { es: 'Tema', en: 'Theme', zh: '主题', fr: 'Thème' },
  'settings.apply': { es: 'Aplicar/Guardar', en: 'Apply/Save', zh: '应用/保存', fr: 'Appliquer/Enregistrer' },
  'settings.back': { es: 'Volver', en: 'Back', zh: '返回', fr: 'Retour' },
  'lobby.prep': { es: 'Preparación', en: 'Preparation', zh: '备战', fr: 'Préparation' },
  'lobby.heroes': { es: 'Personajes', en: 'Characters', zh: '角色', fr: 'Personnages' },
  'lobby.treasures': { es: 'Tesoros', en: 'Treasures', zh: '宝物', fr: 'Trésors' },
  'lobby.quickAccess': { es: 'Accesos rápidos', en: 'Quick access', zh: '快捷入口', fr: 'Accès rapides' },
  'lobby.ready': { es: 'Lista', en: 'Ready', zh: '已完成', fr: 'Prête' },
  'lobby.rankComplete': { es: 'Completo', en: 'Complete', zh: '已满', fr: 'Complet' },
  'lobby.formation': { es: 'Formación', en: 'Formation', zh: '阵容', fr: 'Formation' },
  'lobby.editFormation': { es: 'Editar formación', en: 'Edit formation', zh: '编辑阵容', fr: 'Modifier la formation' },
  'lobby.emptyTeam': { es: 'Todavía no has elegido equipo.', en: 'You have not chosen a team yet.', zh: '尚未选择队伍。', fr: 'Aucune équipe choisie pour le moment.' },
  'lobby.noCombos': { es: 'Ninguno activo', en: 'None active', zh: '无', fr: 'Aucun actif' },
  'lobby.workshop': { es: 'Taller', en: 'Workshop', zh: '工坊', fr: 'Atelier' },
  'lobby.previousSaga': { es: 'Saga anterior', en: 'Previous saga', zh: '上一章', fr: 'Saga précédente' },
  'lobby.nextSaga': { es: 'Saga siguiente', en: 'Next saga', zh: '下一章', fr: 'Saga suivante' },
  'lobby.greet': { es: 'Saludar a', en: 'Greet', zh: '打招呼：', fr: 'Saluer' },
  'lobby.customize': { es: 'Personalizar escenario', en: 'Customize stage', zh: '自定义场景', fr: 'Personnaliser la scène' },
  'lobby.noHeroes': { es: 'Todavía no tienes gatos', en: 'You have no cats yet', zh: '还没有猫', fr: 'Vous n’avez pas encore de chats' },
  'lobby.mode': { es: 'Escena', en: 'Scene', zh: '场景', fr: 'Scène' },
  'lobby.mode.hero': { es: 'Héroe destacado', en: 'Featured hero', zh: '主打英雄', fr: 'Héros en vedette' },
  'lobby.mode.diorama': { es: 'Diorama de sagas', en: 'Saga diorama', zh: '章节沙盘', fr: 'Diorama des sagas' },
  'lobby.backdrop': { es: 'Fondo', en: 'Backdrop', zh: '背景', fr: 'Décor' },
  'lobby.backdrop.ciudadela': { es: 'Ciudadela', en: 'Citadel', zh: '城堡', fr: 'Citadelle' },
  'lobby.backdrop.marcas': { es: 'Las Marcas', en: 'The Marches', zh: '荒原', fr: 'Les Marches' },
  'lobby.backdrop.cielo': { es: 'Islas del cielo', en: 'Sky isles', zh: '天空群岛', fr: 'Îles du ciel' },
  'lobby.hero': { es: 'Héroe', en: 'Hero', zh: '英雄', fr: 'Héros' },
  'heroes.allies': { es: 'Aliados', en: 'Allies', zh: '友军', fr: 'Alliés' },
  'heroes.enemies': { es: 'Enemigos', en: 'Enemies', zh: '敌人', fr: 'Ennemis' },
  'heroes.filters': { es: 'Filtros', en: 'Filters', zh: '筛选', fr: 'Filtres' },
  'heroes.trait': { es: 'Rasgo', en: 'Trait', zh: '属性', fr: 'Trait' },
  'heroes.ability': { es: 'Habilidad', en: 'Ability', zh: '技能', fr: 'Capacité' },
  'heroes.any': { es: 'Cualquiera', en: 'Any', zh: '不限', fr: 'Tous' },
  'heroes.state': { es: 'Estado', en: 'Status', zh: '状态', fr: 'Statut' },
  'heroes.state.all': { es: 'Todos', en: 'All', zh: '全部', fr: 'Tous' },
  'heroes.state.owned': { es: 'Obtenidos', en: 'Owned', zh: '已拥有', fr: 'Obtenus' },
  'heroes.state.team': { es: 'En el equipo', en: 'In team', zh: '已上阵', fr: 'Dans l’équipe' },
  'heroes.mode.and': { es: 'Rasgo y habilidad', en: 'Trait and ability', zh: '属性且技能', fr: 'Trait et capacité' },
  'heroes.mode.or': { es: 'Rasgo o habilidad', en: 'Trait or ability', zh: '属性或技能', fr: 'Trait ou capacité' },
  'heroes.sort': { es: 'Ordenar por nivel', en: 'Sort by level', zh: '按等级排序', fr: 'Trier par niveau' },
  'heroes.clear': { es: 'Limpiar filtros', en: 'Clear filters', zh: '清除筛选', fr: 'Effacer les filtres' },
  'heroes.none': { es: 'Ningún personaje cumple esos filtros.', en: 'No character matches those filters.', zh: '没有符合条件的角色。', fr: 'Aucun personnage ne correspond.' },
  'heroes.of': { es: 'de', en: 'of', zh: '/', fr: 'sur' },
  'heroes.level': { es: 'Nivel', en: 'Level', zh: '等级', fr: 'Niveau' },
  'heroes.locked': { es: 'Personaje no obtenido', en: 'Character not owned', zh: '尚未拥有的角色', fr: 'Personnage non obtenu' },
  'heroes.unseen': { es: 'Enemigo no encontrado', en: 'Enemy not encountered', zh: '尚未遇到的敌人', fr: 'Ennemi non rencontré' },
  'heroes.new': { es: 'Nueva', en: 'New', zh: '新', fr: 'Nouveau' },
  'hero.pose.idle': { es: 'Reposo', en: 'Idle', zh: '待机', fr: 'Repos' },
  'hero.pose.attack': { es: 'Ataque', en: 'Attack', zh: '攻击', fr: 'Attaque' },
  'hero.pose.hit': { es: 'Golpeado', en: 'Hit', zh: '受击', fr: 'Touché' },
  'hero.pose.spawn': { es: 'Aparición', en: 'Spawn', zh: '登场', fr: 'Apparition' },
  'hero.poses': { es: 'Poses', en: 'Poses', zh: '动作', fr: 'Poses' },
  'hero.forms': { es: 'Formas', en: 'Forms', zh: '形态', fr: 'Formes' },
  'hero.form.Base': { es: 'Base', en: 'Base', zh: '基础', fr: 'Base' },
  'hero.form.Second': { es: 'Evolucionada', en: 'Evolved', zh: '进化', fr: 'Évoluée' },
  'hero.form.True': { es: 'Verdadera', en: 'True', zh: '真实', fr: 'Véritable' },
  'hero.formLocked': { es: 'bloqueada, ir a Mejorar', en: 'locked, go to Upgrade', zh: '未解锁，前往强化', fr: 'verrouillée, aller à Améliorer' },
  'hero.tab.stats': { es: 'Estadísticas', en: 'Stats', zh: '属性', fr: 'Statistiques' },
  'hero.tab.story': { es: 'Historia', en: 'Story', zh: '故事', fr: 'Histoire' },
  'hero.tab.gallery': { es: 'Galería', en: 'Gallery', zh: '图库', fr: 'Galerie' },
  'hero.tab.extras': { es: 'Extras', en: 'Extras', zh: '其他', fr: 'Extras' },
  'hero.stat.hp': { es: 'HP', en: 'HP', zh: '生命', fr: 'PV' },
  'hero.stat.damage': { es: 'Daño', en: 'Damage', zh: '伤害', fr: 'Dégâts' },
  'hero.stat.dps': { es: 'DPS', en: 'DPS', zh: '每秒伤害', fr: 'DPS' },
  'hero.stat.range': { es: 'Alcance', en: 'Range', zh: '射程', fr: 'Portée' },
  'hero.stat.min': { es: 'mínimo', en: 'minimum', zh: '最小', fr: 'minimum' },
  'hero.stat.speed': { es: 'Velocidad', en: 'Speed', zh: '速度', fr: 'Vitesse' },
  'hero.stat.cost': { es: 'Coste', en: 'Cost', zh: '费用', fr: 'Coût' },
  'hero.stat.cooldown': { es: 'Tiempo de recarga', en: 'Cooldown', zh: '冷却时间', fr: 'Recharge' },
  'hero.stat.attackType': { es: 'Tipo de ataque', en: 'Attack type', zh: '攻击类型', fr: 'Type d’attaque' },
  'hero.abilities': { es: 'Habilidades', en: 'Abilities', zh: '技能', fr: 'Capacités' },
  'hero.immune': { es: 'Inmune a', en: 'Immune to', zh: '免疫', fr: 'Immunisé contre' },
  'hero.baseData': { es: 'Datos base, sin la potencia de cada etapa.', en: 'Base data, without each stage’s power.', zh: '基础数据，不含关卡强化。', fr: 'Données de base, sans la puissance des étapes.' },
  'hero.toLobby': { es: 'Llevar al lobby', en: 'Show in lobby', zh: '放到大厅', fr: 'Mettre au salon' },
  'hero.inLobby': { es: 'En el lobby', en: 'In lobby', zh: '已在大厅', fr: 'Au salon' },
  'hero.addTeam': { es: 'Añadir al equipo', en: 'Add to team', zh: '加入队伍', fr: 'Ajouter à l’équipe' },
  'hero.removeTeam': { es: 'Quitar del equipo', en: 'Remove from team', zh: '移出队伍', fr: 'Retirer de l’équipe' },
  'hero.teamFull': { es: 'El equipo está lleno.', en: 'The team is full.', zh: '队伍已满。', fr: 'L’équipe est complète.' },
  'hero.teamEmpty': { es: 'El equipo no puede quedar vacío.', en: 'The team cannot be empty.', zh: '队伍不能为空。', fr: 'L’équipe ne peut pas être vide.' },
  'hero.upgrade': { es: 'Mejorar', en: 'Upgrade', zh: '强化', fr: 'Améliorer' },
  'hero.upgradeReady': { es: 'Mejora disponible', en: 'Upgrade available', zh: '可强化', fr: 'Amélioration disponible' },
  'hero.levelUp': { es: 'Subir nivel', en: 'Level up', zh: '升级', fr: 'Monter de niveau' },
  'hero.nextLevel': { es: 'Siguiente', en: 'Next', zh: '下一级', fr: 'Suivant' },
  'hero.maxLevel': { es: 'Nivel máximo actual', en: 'Current max level', zh: '当前最高等级', fr: 'Niveau max actuel' },
  'hero.notEnough': { es: 'Saldo insuficiente', en: 'Not enough currency', zh: '货币不足', fr: 'Solde insuffisant' },
  'hero.balance': { es: 'Saldo', en: 'Balance', zh: '余额', fr: 'Solde' },
  'hero.opensScene': { es: 'Se abre la escena', en: 'Opens the scene', zh: '解锁场景', fr: 'Débloque la scène' },
  'hero.opensForm': { es: 'Permite despertar la forma', en: 'Lets you awaken the form', zh: '可觉醒形态', fr: 'Permet d’éveiller la forme' },
  'hero.raiseCap': { es: 'El tope sube al completar', en: 'The cap rises after completing', zh: '完成以下篇章可提高上限', fr: 'Le plafond augmente en terminant' },
  'hero.capReached': { es: 'Ya está en el nivel más alto del juego.', en: 'Already at the highest level in the game.', zh: '已达到游戏最高等级。', fr: 'Déjà au niveau le plus élevé du jeu.' },
  'hero.awakened': { es: 'Forma despierta', en: 'Form awakened', zh: '形态已觉醒', fr: 'Forme éveillée' },
  'hero.leveled': { es: 'Subió de nivel', en: 'Leveled up', zh: '已升级', fr: 'Niveau gagné' },
  'hero.newScene': { es: 'Nueva escena en la Galería', en: 'New scene in Gallery', zh: '图库新增场景', fr: 'Nouvelle scène dans la galerie' },
  'hero.evolveTo': { es: 'Evolucionar a', en: 'Evolve to', zh: '进化为', fr: 'Évoluer en' },
  'hero.requiresLevel': { es: 'Requiere nivel', en: 'Requires level', zh: '需要等级', fr: 'Niveau requis' },
  'hero.requiresItems': { es: 'Ítems de evolución', en: 'Evolution items', zh: '进化道具', fr: 'Objets d’évolution' },
  'hero.cap': { es: 'tope actual', en: 'current cap', zh: '当前上限', fr: 'plafond actuel' },
  'hero.allForms': { es: 'Todas las formas despiertas', en: 'All forms awakened', zh: '全部形态已觉醒', fr: 'Toutes les formes éveillées' },
  'hero.storyLocked': { es: 'Se revela al despertar esta forma.', en: 'Revealed when this form awakens.', zh: '觉醒该形态后显示。', fr: 'Révélé à l’éveil de cette forme.' },
  'hero.noStory': { es: 'Su historia aún no se ha escrito.', en: 'This story is yet to be written.', zh: '故事尚未写下。', fr: 'Son histoire reste à écrire.' },
  'hero.noScenes': { es: 'Todavía no hay escenas.', en: 'No scenes yet.', zh: '暂无场景。', fr: 'Aucune scène pour l’instant.' },
  'hero.noExtras': { es: 'Sin combos ni variantes por ahora.', en: 'No combos or variants yet.', zh: '暂无组合或外观。', fr: 'Ni combo ni variante pour l’instant.' },
  'hero.variants': { es: 'Variantes', en: 'Variants', zh: '外观', fr: 'Variantes' },
  'hero.inTeam': { es: 'en el equipo', en: 'in team', zh: '已上阵', fr: 'dans l’équipe' },
  'hero.owned': { es: 'obtenido', en: 'owned', zh: '已拥有', fr: 'obtenu' },
  'hero.missing': { es: 'sin obtener', en: 'not owned', zh: '未拥有', fr: 'non obtenu' },
  'hero.energyBonus': { es: 'de energía', en: 'energy', zh: '能量', fr: 'd’énergie' },
  'scene.image': { es: 'Estampa', en: 'Picture', zh: '插图', fr: 'Image' },
  'scene.animation': { es: 'Escena animada', en: 'Animated scene', zh: '动画', fr: 'Scène animée' },
  'scene.comic': { es: 'Cómic', en: 'Comic', zh: '漫画', fr: 'BD' },
  'scene.previous': { es: 'Viñeta anterior', en: 'Previous panel', zh: '上一格', fr: 'Case précédente' },
  'scene.next': { es: 'Viñeta siguiente', en: 'Next panel', zh: '下一格', fr: 'Case suivante' },
  'scene.play': { es: 'Reproducir', en: 'Play', zh: '播放', fr: 'Lire' },
  'scene.pause': { es: 'Pausar', en: 'Pause', zh: '暂停', fr: 'Pause' },
  'scene.panel': { es: 'Viñeta', en: 'Panel', zh: '第', fr: 'Case' },
  'trait.Red': { es: 'Rojo', en: 'Red', zh: '红色', fr: 'Rouge' },
  'trait.Floating': { es: 'Flotante', en: 'Floating', zh: '浮空', fr: 'Flottant' },
  'trait.Black': { es: 'Negro', en: 'Black', zh: '黑色', fr: 'Noir' },
  'trait.Angel': { es: 'Ángel', en: 'Angel', zh: '天使', fr: 'Ange' },
  'trait.Alien': { es: 'Alien', en: 'Alien', zh: '异星', fr: 'Alien' },
  'trait.Zombie': { es: 'Zombi', en: 'Zombie', zh: '僵尸', fr: 'Zombie' },
  'trait.Relic': { es: 'Reliquia', en: 'Relic', zh: '古代', fr: 'Relique' },
  'trait.Traitless': { es: 'Sin rasgo', en: 'Traitless', zh: '无属性', fr: 'Sans trait' },
  'trait.Typeless': { es: 'Sin tipo', en: 'Typeless', zh: '无类型', fr: 'Sans type' },
  'trait.Colossus': { es: 'Coloso', en: 'Colossus', zh: '巨像', fr: 'Colosse' },
  'trait.Behemoth': { es: 'Behemot', en: 'Behemoth', zh: '巨兽', fr: 'Béhémoth' },
  'trait.Sage': { es: 'Sabio', en: 'Sage', zh: '贤者', fr: 'Sage' },
  'trait.Metal': { es: 'Metal', en: 'Metal', zh: '金属', fr: 'Métal' },
  'trait.Witch': { es: 'Bruja', en: 'Witch', zh: '魔女', fr: 'Sorcière' },
  'trait.EvaAngel': { es: 'Ángel mecánico', en: 'Mech angel', zh: '机械天使', fr: 'Ange mécanique' },
  'ability.Weaken': { es: 'Debilitar', en: 'Weaken', zh: '削弱', fr: 'Affaiblir' },
  'ability.Freeze': { es: 'Congelar', en: 'Freeze', zh: '冻结', fr: 'Geler' },
  'ability.Slow': { es: 'Ralentizar', en: 'Slow', zh: '减速', fr: 'Ralentir' },
  'ability.Curse': { es: 'Maldecir', en: 'Curse', zh: '诅咒', fr: 'Maudire' },
  'ability.Critical': { es: 'Crítico', en: 'Critical', zh: '暴击', fr: 'Critique' },
  'ability.MultiHit': { es: 'Multigolpe', en: 'Multi-hit', zh: '连击', fr: 'Coups multiples' },
  'ability.Single': { es: 'Un objetivo', en: 'Single target', zh: '单体', fr: 'Cible unique' },
  'ability.Area': { es: 'Área', en: 'Area', zh: '范围', fr: 'Zone' },
  'ability.LongRange': { es: 'Largo alcance', en: 'Long range', zh: '远程', fr: 'Longue portée' },
  'shop.have': { es: 'Tienes', en: 'You have', zh: '拥有', fr: 'Vous avez' },
  'shop.evolution': { es: 'Ítems de evolución', en: 'Evolution items', zh: '进化道具', fr: 'Objets d’évolution' },
  'shop.item.speed-boost': { es: 'La batalla va más rápido', en: 'Battle runs faster', zh: '战斗加速', fr: 'Combat plus rapide' },
  'shop.item.extra-energy': { es: 'Empieza con energía extra', en: 'Start with extra energy', zh: '开局额外能量', fr: 'Énergie bonus au départ' },
  'shop.item.treasure-radar': { es: 'Un tesoro extra al ganar', en: 'An extra treasure when you win', zh: '胜利时额外宝物', fr: 'Un trésor en plus en gagnant' },
  'missions.claimed': { es: 'cobradas', en: 'claimed', zh: '已领取', fr: 'récupérées' },
  'missions.renew': { es: 'Se renuevan en', en: 'Renew in', zh: '刷新倒计时', fr: 'Renouvelées dans' },
  'missions.ongoing': { es: 'En curso', en: 'In progress', zh: '进行中', fr: 'En cours' },
  'treasures.missing': { es: 'Por hallar', en: 'Not found', zh: '未发现', fr: 'À trouver' },
  'treasures.bonus': { es: 'Al completar', en: 'When complete', zh: '集齐后', fr: 'Une fois complet' },
  'treasures.granted': { es: 'Bonificación otorgada', en: 'Bonus granted', zh: '已获得加成', fr: 'Bonus accordé' },
  'gacha.storageHint': { es: 'Activa cada cápsula o cámbiala por recursos.', en: 'Activate each capsule or swap it for resources.', zh: '激活扭蛋或换取资源。', fr: 'Activez chaque capsule ou échangez-la.' },
  'gacha.isNew': { es: 'Nuevo', en: 'New', zh: '新', fr: 'Nouveau' },
  'gacha.isDuplicate': { es: 'Duplicado', en: 'Duplicate', zh: '重复', fr: 'Doublon' },
  'gacha.levelPlus': { es: 'Nivel +1', en: 'Level +1', zh: '等级 +1', fr: 'Niveau +1' },
  'gacha.obtained': { es: 'obtenidos', en: 'obtained', zh: '已获得', fr: 'obtenus' },
  'gacha.featuredTag': { es: 'Destacado', en: 'Featured', zh: '精选', fr: 'En vedette' },
  'heroes.anyRarity': { es: 'Toda rareza', en: 'Any rarity', zh: '全部稀有度', fr: 'Toute rareté' },
  'heroes.anyAbility': { es: 'Toda habilidad', en: 'Any ability', zh: '全部能力', fr: 'Toute capacité' },
  'heroes.undiscovered': { es: 'Por descubrir', en: 'Undiscovered', zh: '未发现', fr: 'À découvrir' },
  'hero.strongVs': { es: 'Fuerte contra', en: 'Strong against', zh: '克制', fr: 'Fort contre' },
  'hero.noTarget': { es: 'Ninguno', en: 'None', zh: '无', fr: 'Aucun' },
  'hero.noAbilities': { es: 'Sin habilidades', en: 'No abilities', zh: '无能力', fr: 'Aucune capacité' },
  'ability.desc.None': { es: 'Pelea sin efectos especiales', en: 'Fights without special effects', zh: '没有特殊效果', fr: 'Combat sans effet spécial' },
  'ability.desc.Neutral': { es: 'Golpea más fuerte a todos', en: 'Hits everyone harder', zh: '对所有敌人伤害更高', fr: 'Frappe plus fort tout le monde' },
  'ability.desc.TraitTargeting': { es: 'Hace más daño a ese rasgo', en: 'Deals more damage to that trait', zh: '对该属性伤害更高', fr: 'Plus de dégâts à ce trait' },
  'ability.desc.TraitResistance': { es: 'Recibe menos daño de ese rasgo', en: 'Takes less damage from that trait', zh: '受该属性伤害更低', fr: 'Subit moins de dégâts de ce trait' },
  'ability.desc.MassiveDamage': { es: 'A veces golpea con enorme fuerza', en: 'Sometimes hits with huge force', zh: '有时造成巨大伤害', fr: 'Frappe parfois très fort' },
  'ability.desc.TraitKiller': { es: 'Puede eliminar de un golpe a su rasgo', en: 'Can defeat its trait in one hit', zh: '可一击消灭该属性', fr: 'Peut éliminer son trait d’un coup' },
  'ability.desc.Shield': { es: 'Absorbe daño antes que la vida', en: 'Absorbs damage before health', zh: '先于生命吸收伤害', fr: 'Absorbe les dégâts avant la vie' },
  'ability.desc.SummonOnDeath': { es: 'Llama refuerzos al caer', en: 'Calls reinforcements when defeated', zh: '倒下时召唤援军', fr: 'Appelle des renforts en tombant' },
  'ability.desc.Strengthen': { es: 'Pega más fuerte si está herido', en: 'Hits harder when wounded', zh: '受伤时更强', fr: 'Frappe plus fort blessé' },
  'ability.desc.Dodge': { es: 'A veces evita el golpe', en: 'Sometimes avoids the hit', zh: '有时闪避攻击', fr: 'Évite parfois le coup' },
  'ability.desc.Survive': { es: 'Puede resistir un golpe mortal', en: 'Can survive a lethal hit', zh: '可承受致命一击', fr: 'Peut survivre à un coup mortel' },
  'ability.desc.Knockback': { es: 'Empuja al enemigo', en: 'Pushes the enemy back', zh: '击退敌人', fr: 'Repousse l’ennemi' },
  'ability.desc.ExtraMoney': { es: 'Más energía al derrotar enemigos', en: 'More energy when defeating enemies', zh: '击败敌人获得更多能量', fr: 'Plus d’énergie en battant des ennemis' },
  'ability.desc.Weaken': { es: 'Reduce el ataque enemigo', en: 'Lowers enemy attack', zh: '降低敌人攻击', fr: 'Réduit l’attaque ennemie' },
  'ability.desc.Freeze': { es: 'Detiene al enemigo', en: 'Stops the enemy', zh: '使敌人停止', fr: 'Arrête l’ennemi' },
  'ability.desc.Slow': { es: 'Frena a los enemigos', en: 'Slows enemies', zh: '减速敌人', fr: 'Ralentit les ennemis' },
  'ability.desc.Curse': { es: 'Anula habilidades un momento', en: 'Briefly cancels abilities', zh: '短暂封印能力', fr: 'Annule un moment les capacités' },
  'ability.desc.Immune': { es: 'Ignora ese efecto', en: 'Ignores that effect', zh: '免疫该效果', fr: 'Ignore cet effet' },
  'attack.desc.Single': { es: 'Golpea al primer enemigo que tiene delante', en: 'Hits the first enemy in front', zh: '攻击最前方的敌人', fr: 'Frappe le premier ennemi devant lui' },
  'attack.desc.Area': { es: 'Golpea a todos los enemigos de la zona', en: 'Hits every enemy in the zone', zh: '攻击范围内所有敌人', fr: 'Frappe tous les ennemis de la zone' },
  'attack.desc.LongRange': { es: 'Ataca desde lejos, detrás de sus compañeros', en: 'Attacks from afar, behind its allies', zh: '在队友后方远距离攻击', fr: 'Attaque de loin, derrière ses alliés' },
  'attack.desc.MultiHit': { es: 'Encadena varios golpes en cada ataque', en: 'Chains several hits per attack', zh: '每次攻击连击多次', fr: 'Enchaîne plusieurs coups par attaque' },
  'attack.desc.Critical': { es: 'A veces hace el doble de daño', en: 'Sometimes deals double damage', zh: '有时造成双倍伤害', fr: 'Inflige parfois le double de dégâts' },
  'panel.materials': { es: 'Materiales', en: 'Materials', zh: '材料', fr: 'Matériaux' },
  'expedition.camp': { es: 'El grupo descansa en el campamento', en: 'The group is resting at camp', zh: '队伍正在营地休息', fr: 'Le groupe se repose au camp' },
  'expedition.back': { es: 'El grupo ha vuelto con el botín', en: 'The group is back with the loot', zh: '队伍带着战利品回来了', fr: 'Le groupe est revenu avec le butin' },
  'expedition.onWay': { es: 'De camino', en: 'On the way', zh: '行进中', fr: 'En route' },
  'expedition.choose': { es: 'Elige una ruta', en: 'Choose a route', zh: '选择路线', fr: 'Choisissez une route' },
  'expedition.loot': { es: 'Botín previsto', en: 'Expected loot', zh: '预计战利品', fr: 'Butin prévu' },
  'expedition.group': { es: 'Grupo', en: 'Group', zh: '队伍', fr: 'Groupe' },
  'workshop.foundation': { es: 'La base resiste a los enemigos del rasgo elegido', en: 'The base resists enemies with the chosen trait', zh: '基地抵抗所选属性的敌人', fr: 'La base résiste aux ennemis du trait choisi' },
  'workshop.style': { es: 'La base resiste el efecto elegido', en: 'The base resists the chosen effect', zh: '基地抵抗所选效果', fr: 'La base résiste à l’effet choisi' },
  'workshop.cannonHead': { es: 'El cañón añade el efecto elegido', en: 'The cannon adds the chosen effect', zh: '大炮附加所选效果', fr: 'Le canon ajoute l’effet choisi' },
  'workshop.missing': { es: 'Faltan materiales', en: 'Missing materials', zh: '缺少材料', fr: 'Matériaux manquants' },
  'workshop.hint': { es: 'Los materiales se consiguen en la expedición.', en: 'Materials come from expeditions.', zh: '材料来自远征。', fr: 'Les matériaux viennent des expéditions.' },
  'workshop.building': { es: 'En construcción', en: 'Under construction', zh: '建造中', fr: 'En construction' },
  'workshop.done': { es: 'Obra terminada', en: 'Construction finished', zh: '建造完成', fr: 'Construction terminée' },
  'profile.portrait': { es: 'Cambiar retrato', en: 'Change portrait', zh: '更换头像', fr: 'Changer le portrait' },
  'profile.nextRank': { es: 'Para la próxima recompensa faltan', en: 'Until next reward', zh: '距离下个奖励还差', fr: 'Avant la prochaine récompense' },
  'profile.cats': { es: 'Personajes', en: 'Characters', zh: '角色', fr: 'Personnages' },
  'profile.stages': { es: 'Etapas', en: 'Stages', zh: '关卡', fr: 'Étapes' },
  'profile.treasures': { es: 'Tesoros', en: 'Treasures', zh: '宝物', fr: 'Trésors' },
  'profile.evolved': { es: 'Evolucionados', en: 'Evolved', zh: '已进化', fr: 'Évolués' },
  'profile.scenes': { es: 'Escenas vistas', en: 'Scenes seen', zh: '已看场景', fr: 'Scènes vues' },
  'profile.path': { es: 'Camino de rango', en: 'Rank path', zh: '等级之路', fr: 'Parcours de rang' },
  'profile.team': { es: 'Equipo destacado', en: 'Featured team', zh: '主力队伍', fr: 'Équipe vedette' },
  'profile.locked': { es: 'Bloqueado', en: 'Locked', zh: '未解锁', fr: 'Verrouillé' },
  'news.new': { es: 'Nuevo', en: 'New', zh: '新', fr: 'Nouveau' },
  'news.open': { es: 'Ir a verlo', en: 'Take me there', zh: '前往查看', fr: 'Y aller' },
  'event.x': { es: 'Las monedas de cada victoria se multiplican por', en: 'Coins from each victory are multiplied by', zh: '每次胜利的金币乘以', fr: 'Les pièces de chaque victoire sont multipliées par' },
  'event.stage': { es: 'Hay una etapa especial abierta en el mapa.', en: 'A special stage is open on the map.', zh: '地图上开放了特殊关卡。', fr: 'Une étape spéciale est ouverte sur la carte.' },
  'event.left': { es: 'Termina en', en: 'Ends in', zh: '剩余时间', fr: 'Se termine dans' },
  'event.map': { es: 'Ir al mapa', en: 'Go to the map', zh: '前往地图', fr: 'Aller à la carte' },
  'event.title': { es: 'Eventos', en: 'Events', zh: '活动', fr: 'Événements' },
  'event.none': { es: 'No hay eventos activos ahora.', en: 'No active events right now.', zh: '当前没有活动。', fr: 'Aucun événement en cours.' },
  'event.energy': { es: 'Entrar a una etapa cuesta la mitad de energía.', en: 'Entering a stage costs half the energy.', zh: '进入关卡只需一半能量。', fr: "Entrer dans une étape coûte moitié moins d'énergie." },
  'map.world.title': { es: 'Mundo Felino', en: 'Feline World', zh: '猫咪世界', fr: 'Monde félin' },
  'map.world.back': { es: 'Volver al mundo', en: 'Back to the world', zh: '返回世界', fr: 'Retour au monde' },
  'map.world.place': { es: 'Lugar', en: 'Place', zh: '地点', fr: 'Lieu' },
  'map.world.locked': { es: 'Vence al jefe del capítulo anterior para abrir esta estación.', en: "Defeat the previous chapter's boss to open this season.", zh: '击败上一章的首领以开启这个季节。', fr: 'Battez le boss du chapitre précédent pour ouvrir cette saison.' },
  'map.world.complete': { es: 'Estación completa', en: 'Season complete', zh: '季节已完成', fr: 'Saison terminée' },
  'map.world.continue': { es: 'Continuar', en: 'Continue', zh: '继续', fr: 'Continuer' },
  'map.world.replay': { es: 'Repetir', en: 'Replay', zh: '重玩', fr: 'Rejouer' },
  'map.world.open': { es: '¡Abierta!', en: 'Open!', zh: '开放中！', fr: 'Ouverte !' },
  'map.world.opensIn': { es: 'Abre en', en: 'Opens in', zh: '开放倒计时', fr: 'Ouvre dans' },
  'map.season.spring': { es: 'Primavera', en: 'Spring', zh: '春', fr: 'Printemps' },
  'map.season.autumn': { es: 'Otoño', en: 'Autumn', zh: '秋', fr: 'Automne' },
  'map.season.winter': { es: 'Invierno', en: 'Winter', zh: '冬', fr: 'Hiver' },
  'event.soon': { es: 'Próximamente', en: 'Coming up', zh: '即将开始', fr: 'Bientôt' },
  'event.starts': { es: 'Empieza en', en: 'Starts in', zh: '距离开始', fr: 'Commence dans' },
  'prep.items': { es: 'Objetos de batalla', en: 'Battle items', zh: '战斗道具', fr: 'Objets de bataille' },
  'prep.upgradeHint': { es: 'Sube de nivel a tus gatos y la base', en: 'Level up your cats and base', zh: '提升猫与基地等级', fr: 'Améliorez vos chats et la base' },
  'prep.workshopHint': { es: 'Refuerza la base y el cañón', en: 'Reinforce the base and cannon', zh: '强化基地与大炮', fr: 'Renforcez la base et le canon' },
  'team.saved': { es: 'Equipo guardado', en: 'Team saved', zh: '队伍已保存', fr: 'Équipe enregistrée' },
  'team.unsaved': { es: 'Cambios sin confirmar', en: 'Unconfirmed changes', zh: '更改未确认', fr: 'Modifications non confirmées' },
  'team.remove': { es: 'Quitar', en: 'Remove', zh: '移除', fr: 'Retirer' },
  'team.pick': { es: 'Elige hasta 10 gatos', en: 'Choose up to 10 cats', zh: '最多选择10只猫', fr: 'Choisissez jusqu’à 10 chats' },
  'settings.sound': { es: 'Sonido', en: 'Sound', zh: '声音', fr: 'Son' },
  'settings.comfort': { es: 'Comodidad', en: 'Comfort', zh: '舒适', fr: 'Confort' },
  'settings.textSize': { es: 'Tamaño del texto', en: 'Text size', zh: '文字大小', fr: 'Taille du texte' },
  'settings.reduceMotion': { es: 'Reducir movimiento y destellos', en: 'Reduce motion and flashes', zh: '减少动态和闪光', fr: 'Réduire mouvements et flashs' },
  'settings.reduceMotionSystem': { es: 'Lo pide tu dispositivo', en: 'Requested by your device', zh: '由设备设置启用', fr: 'Demandé par votre appareil' },
  'settings.haptics': { es: 'Vibración', en: 'Vibration', zh: '振动', fr: 'Vibration' },
  'toast.saved': { es: 'Guardado', en: 'Saved', zh: '已保存', fr: 'Enregistré' },
  'toast.noEnergy': { es: 'Energía insuficiente: faltan {missing} · lista en {time}', en: 'Not enough energy: {missing} short · ready in {time}', zh: '能量不足：还差 {missing} · {time} 后就绪', fr: 'Énergie insuffisante : il manque {missing} · prête dans {time}' },
  'toast.reward': { es: 'Recibido: {reward}', en: 'Received: {reward}', zh: '已获得：{reward}', fr: 'Reçu : {reward}' },
  'save.heading': { es: 'Partida', en: 'Save data', zh: '存档', fr: 'Partie' },
  'save.hint': { es: 'Tu partida solo vive en este navegador. Guarda una copia para no perderla o para pasarla a otro dispositivo.', en: 'Your progress lives only in this browser. Save a backup so you never lose it, or to move it to another device.', zh: '你的进度只保存在这个浏览器里。保存一份备份，避免丢失，也可以转移到其他设备。', fr: 'Ta partie n’existe que dans ce navigateur. Enregistre une copie pour ne pas la perdre ou la passer sur un autre appareil.' },
  'save.hintApp': { es: 'Tu partida solo vive en este teléfono. Guarda una copia para no perderla o para pasarla a otro dispositivo.', en: 'Your progress lives only on this phone. Save a backup so you never lose it, or to move it to another device.', zh: '你的进度只保存在这部手机上。保存一份备份，避免丢失，也可以转移到其他设备。', fr: 'Ta partie n’existe que sur ce téléphone. Enregistre une copie pour ne pas la perdre ou la passer sur un autre appareil.' },
  'save.export': { es: 'Guardar copia', en: 'Save a backup', zh: '保存备份', fr: 'Enregistrer une copie' },
  'save.import': { es: 'Cargar copia', en: 'Load a backup', zh: '载入备份', fr: 'Charger une copie' },
  'save.exported': { es: 'Copia guardada. Búscala en Descargas.', en: 'Backup saved. Look for it in Downloads.', zh: '备份已保存，请在“下载”中查看。', fr: 'Copie enregistrée. Cherche-la dans Téléchargements.' },
  'save.exportedApp': { es: 'Copia compartida. Comprueba que quedó donde la guardaste.', en: 'Backup shared. Check it is where you saved it.', zh: '备份已分享，请确认已保存到你选择的位置。', fr: 'Copie partagée. Vérifie qu’elle est bien là où tu l’as enregistrée.' },
  'save.exportFailed': { es: 'No se pudo guardar la copia.', en: 'The backup could not be saved.', zh: '无法保存备份。', fr: 'Impossible d’enregistrer la copie.' },
  'save.confirmTitle': { es: '¿Cargar esta copia?', en: 'Load this backup?', zh: '载入这份备份？', fr: 'Charger cette copie ?' },
  'save.confirmBody': { es: 'Copia del {date}. Sustituirá tu partida actual y no se puede deshacer.', en: 'Backup from {date}. It will replace your current progress and cannot be undone.', zh: '备份日期：{date}。它将替换你当前的进度，且无法撤销。', fr: 'Copie du {date}. Elle remplacera ta partie actuelle et c’est irréversible.' },
  'save.confirm': { es: 'Cargar y sustituir', en: 'Load and replace', zh: '载入并替换', fr: 'Charger et remplacer' },
  'save.error.notSave': { es: 'Ese archivo no es una copia de este juego.', en: 'That file is not a backup of this game.', zh: '该文件不是本游戏的备份。', fr: 'Ce fichier n’est pas une copie de ce jeu.' },
  'save.error.newer': { es: 'Esa copia es de una versión más nueva del juego. Actualiza el juego primero.', en: 'That backup comes from a newer version of the game. Update the game first.', zh: '该备份来自更新版本的游戏，请先更新游戏。', fr: 'Cette copie vient d’une version plus récente du jeu. Mets d’abord le jeu à jour.' },
  'save.error.damaged': { es: 'La copia está dañada y no se puede cargar.', en: 'The backup is damaged and cannot be loaded.', zh: '备份已损坏，无法载入。', fr: 'La copie est endommagée et ne peut pas être chargée.' },
  'save.error.failed': { es: 'No se pudo cargar la copia. Tu partida no ha cambiado.', en: 'The backup could not be loaded. Your progress has not changed.', zh: '无法载入备份，你的进度没有改变。', fr: 'Impossible de charger la copie. Ta partie n’a pas changé.' },
  'guide.heading': { es: 'Primeros pasos', en: 'First steps', zh: '新手指引', fr: 'Premiers pas' },
  'guide.step.win': { es: 'Gana tu primera etapa', en: 'Win your first stage', zh: '赢下第一关', fr: 'Gagne ta première étape' },
  'guide.step.winHint': { es: 'Pulsa ¡BATALLA! y ataca la primera etapa del mapa.', en: 'Press BATTLE! and attack the first stage on the map.', zh: '点击“战斗！”，进攻地图上的第一关。', fr: 'Appuie sur COMBAT ! et attaque la première étape de la carte.' },
  'guide.step.upgrade': { es: 'Mejora un gato', en: 'Upgrade a cat', zh: '升级一只猫', fr: 'Améliore un chat' },
  'guide.step.upgradeHint': { es: 'Usa el dinero ganado para subir de nivel a un gato.', en: 'Spend your winnings to level up a cat.', zh: '用赢得的金币给一只猫升级。', fr: 'Utilise tes gains pour faire monter un chat de niveau.' },
  'guide.step.capsule': { es: 'Abre la {capsule}', en: 'Open the {capsule}', zh: '打开{capsule}', fr: 'Ouvre la {capsule}' },
  'guide.step.capsuleHint': { es: 'Ahí salen gatos nuevos para tu equipo.', en: 'That is where new cats for your team come from.', zh: '在这里可以获得新的猫咪队员。', fr: 'C’est là que tu obtiens de nouveaux chats.' },
  'guide.go': { es: 'Ir', en: 'Go', zh: '前往', fr: 'Y aller' },
  'guide.hide': { es: 'Ocultar guía', en: 'Hide guide', zh: '隐藏指引', fr: 'Masquer le guide' },
  'guide.finished': { es: '¡Listo! Ya conoces lo básico.', en: 'All set! You know the basics.', zh: '完成！你已掌握基础。', fr: 'C’est fait ! Tu connais les bases.' },
  'guide.close': { es: 'Entendido', en: 'Got it', zh: '知道了', fr: 'Compris' },
  'guide.restart': { es: 'Repetir la guía', en: 'Replay the guide', zh: '重新查看指引', fr: 'Revoir le guide' },
  'guide.restartHint': { es: 'La guía del lobby y los consejos de batalla volverán a salir.', en: 'The lobby guide and battle tips will show again.', zh: '大厅指引和战斗提示将再次显示。', fr: 'Le guide du salon et les conseils de combat réapparaîtront.' },
  'guide.restarted': { es: 'Hecho: la guía volverá a salir.', en: 'Done: the guide will show again.', zh: '好的：指引会再次显示。', fr: 'C’est fait : le guide réapparaîtra.' },
  'tips.heading': { es: 'Cómo se juega', en: 'How to play', zh: '玩法', fr: 'Comment jouer' },
  'tips.deploy': { es: 'Toca la ficha de un gato para enviarlo al combate. Cada gato cuesta energía.', en: 'Tap a cat’s card to send it into battle. Each cat costs energy.', zh: '点击猫咪卡片让它出战。每只猫都要消耗能量。', fr: 'Touche la carte d’un chat pour l’envoyer au combat. Chaque chat coûte de l’énergie.' },
  'tips.energy': { es: 'La energía se llena sola con el tiempo: no la gastes toda al principio.', en: 'Energy refills on its own over time: don’t spend it all at once.', zh: '能量会随时间自动恢复：别一开始就全部用完。', fr: 'L’énergie se recharge toute seule : ne la dépense pas d’un coup.' },
  'tips.cannon': { es: 'Cuando el cañón esté cargado, tócalo para barrer a los enemigos cercanos.', en: 'When the cannon is charged, tap it to blast nearby enemies.', zh: '大炮充能完成后，点击它清扫附近的敌人。', fr: 'Quand le canon est chargé, touche-le pour balayer les ennemis proches.' },
  'tips.goal': { es: 'Derriba la base enemiga antes de que caiga la tuya.', en: 'Bring down the enemy base before yours falls.', zh: '在你的基地被攻破之前，摧毁敌方基地。', fr: 'Détruis la base ennemie avant que la tienne ne tombe.' },
  'tips.start': { es: '¡A luchar!', en: 'Let’s fight!', zh: '开战！', fr: 'Au combat !' },
  'base.cannonPower': { es: 'Daño del cañón', en: 'Cannon damage', zh: '大炮伤害', fr: 'Dégâts du canon' },
  'base.cannonRange': { es: 'Alcance del cañón', en: 'Cannon range', zh: '大炮射程', fr: 'Portée du canon' },
  'base.cannonCharge': { es: 'Segundos de recarga', en: 'Recharge seconds', zh: '装填秒数', fr: 'Secondes de recharge' },
  'base.baseDefense': { es: 'Vida de la base', en: 'Base health', zh: '基地生命', fr: 'Vie de la base' },
  'base.research': { es: 'Segundos de espera por unidad', en: 'Unit cooldown seconds', zh: '单位冷却秒数', fr: 'Secondes d’attente par unité' },
  'base.accounting': { es: 'Monedas por victoria', en: 'Coins per victory', zh: '胜利金币', fr: 'Pièces par victoire' },
  'base.energyCap': { es: 'Energía máxima', en: 'Maximum energy', zh: '最大能量', fr: 'Énergie maximale' },
  'app.loading': { es: 'Cargando…', en: 'Loading…', zh: '加载中…', fr: 'Chargement…' },
  'app.loadError': { es: 'No se pudo abrir tu partida guardada', en: 'Your saved game could not be opened', zh: '无法打开存档', fr: 'Impossible d’ouvrir ta partie sauvegardée' },
  'app.loadErrorHint': { es: 'El navegador puede estar en modo privado o sin espacio. Tu progreso no se ha borrado.', en: 'The browser may be in private mode or out of space. Your progress has not been deleted.', zh: '浏览器可能处于隐私模式或空间不足。你的进度没有被删除。', fr: 'Le navigateur est peut-être en navigation privée ou à court d’espace. Ta progression n’a pas été effacée.' },
  'app.crash': { es: 'Algo salió mal en esta pantalla', en: 'Something went wrong on this screen', zh: '此画面出了点问题', fr: 'Un problème est survenu sur cet écran' },
  'app.crashHint': { es: 'Tu progreso está guardado. Vuelve al inicio para seguir jugando.', en: 'Your progress is saved. Go back to the start to keep playing.', zh: '你的进度已保存。返回开始画面继续游戏。', fr: 'Ta progression est sauvegardée. Reviens à l’accueil pour continuer.' },
  'app.toTitle': { es: 'Volver al inicio', en: 'Back to start', zh: '返回开始画面', fr: 'Retour à l’accueil' },
  'ui.claim': { es: 'Reclamar', en: 'Claim', zh: '领取', fr: 'Récupérer' },
  'ui.claimed': { es: 'Reclamada', en: 'Claimed', zh: '已领取', fr: 'Récupérée' },
  'ui.claimedTag': { es: ' (Reclamado)', en: ' (claimed)', zh: '（已领取）', fr: ' (récupéré)' },
  'ui.send': { es: 'Enviar', en: 'Send', zh: '派遣', fr: 'Envoyer' },
  'ui.build': { es: 'Construir', en: 'Build', zh: '建造', fr: 'Construire' },
  'ui.equip': { es: 'Equipar', en: 'Equip', zh: '编队', fr: 'Équiper' },
  'ui.upgrade': { es: 'Mejorar', en: 'Upgrade', zh: '强化', fr: 'Améliorer' },
  'ui.battle': { es: '¡Batalla!', en: 'Battle!', zh: '出战！', fr: 'Au combat !' },
  'ui.settings': { es: 'Ajustes', en: 'Settings', zh: '设置', fr: 'Réglages' },
  'ui.levelOf': { es: 'Nivel', en: 'Level', zh: '等级', fr: 'Niveau' },
  'ui.max': { es: 'máximo', en: 'max', zh: '最高', fr: 'max' },
  'ui.capNow': { es: 'nivel máximo actual', en: 'current max level', zh: '当前等级上限', fr: 'niveau max actuel' },
  'panel.news': { es: 'Buzón de Noticias', en: 'News', zh: '新闻信箱', fr: 'Nouvelles' },
  'panel.profile': { es: 'Perfil de Jugador', en: 'Player profile', zh: '玩家资料', fr: 'Profil du joueur' },
  'panel.missions': { es: 'Misiones', en: 'Missions', zh: '任务', fr: 'Missions' },
  'panel.storage': { es: 'Almacén', en: 'Storage', zh: '仓库', fr: 'Réserve' },
  'panel.shop': { es: 'Tienda', en: 'Shop', zh: '商店', fr: 'Boutique' },
  'panel.treasureMenu': { es: 'Menú de Tesoros', en: 'Treasures', zh: '宝物', fr: 'Trésors' },
  'panel.team': { es: 'Equipo', en: 'Team', zh: '队伍', fr: 'Équipe' },
  'panel.catGuide': { es: 'Guía de Gatos', en: 'Cat guide', zh: '猫咪图鉴', fr: 'Guide des chats' },
  'panel.enemyGuide': { es: 'Guía de Enemigos', en: 'Enemy guide', zh: '敌人图鉴', fr: 'Guide des ennemis' },
  'panel.baseUpgrades': { es: 'Mejoras de Base', en: 'Base upgrades', zh: '基地强化', fr: 'Améliorations de base' },
  'rank.label': { es: 'Rango', en: 'Rank', zh: '等级', fr: 'Rang' },
  'rank.user': { es: 'Rango de Usuario', en: 'Player rank', zh: '玩家等级', fr: 'Rang du joueur' },
  'lobby.missionEnergy': { es: 'Energía de misión', en: 'Mission energy', zh: '任务能量', fr: 'Énergie de mission' },
  'team.confirm': { es: 'Confirmar equipo', en: 'Confirm team', zh: '确认队伍', fr: 'Confirmer l’équipe' },
  'team.complete': { es: 'Completo', en: 'Complete', zh: '已完成', fr: 'Complet' },
  'team.incomplete': { es: 'Incompleto', en: 'Incomplete', zh: '未完成', fr: 'Incomplet' },
  'team.notOwned': { es: 'no posee este gato', en: 'you don’t have this cat', zh: '尚未拥有此猫', fr: 'tu n’as pas ce chat' },
  'team.inTeam': { es: 'en el equipo', en: 'in the team', zh: '在队伍中', fr: 'dans l’équipe' },
  'team.notInTeam': { es: 'no está en el equipo', en: 'not in the team', zh: '不在队伍中', fr: 'pas dans l’équipe' },
  'team.details': { es: 'Ver detalle de', en: 'See details of', zh: '查看详情：', fr: 'Voir le détail de' },
  'filter.trait': { es: 'Rasgo objetivo', en: 'Target trait', zh: '目标属性', fr: 'Trait ciblé' },
  'filter.ability': { es: 'Habilidad', en: 'Ability', zh: '能力', fr: 'Capacité' },
  'filter.mode': { es: 'Modo', en: 'Mode', zh: '模式', fr: 'Mode' },
  'filter.and': { es: 'Y (ambos)', en: 'AND (both)', zh: '且（两者）', fr: 'ET (les deux)' },
  'filter.or': { es: 'O (cualquiera)', en: 'OR (either)', zh: '或（任一）', fr: 'OU (l’un ou l’autre)' },
  'filter.sortLevel': { es: 'Ordenar por nivel', en: 'Sort by level', zh: '按等级排序', fr: 'Trier par niveau' },
  'filter.clear': { es: 'Limpiar filtro', en: 'Clear filter', zh: '清除筛选', fr: 'Effacer le filtre' },
  'workshop.chooseFor': { es: 'Elegir para', en: 'Choose for', zh: '选择：', fr: 'Choisir pour' },
  'upgrade.characterLevel': { es: 'Nivel de personaje', en: 'Character level', zh: '角色等级', fr: 'Niveau de personnage' },
  'talent.chooseDebuff': { es: 'Elegir debuff', en: 'Choose debuff', zh: '选择减益', fr: 'Choisir l’affaiblissement' },
  'talent.chooseTrait': { es: 'Elegir rasgo', en: 'Choose trait', zh: '选择属性', fr: 'Choisir le trait' },
  'talent.hp': { es: 'Aumento de HP', en: 'HP boost', zh: 'HP提升', fr: 'Bonus de PV' },
  'talent.damage': { es: 'Aumento de Daño', en: 'Damage boost', zh: '伤害提升', fr: 'Bonus de dégâts' },
  'talent.title': { es: 'Talentos', en: 'Talents', zh: '天赋', fr: 'Talents' },
  'talent.debuffRes': { es: 'Resistencia a Debuff', en: 'Debuff resistance', zh: '减益抗性', fr: 'Résistance aux affaiblissements' },
  'talent.orb': { es: 'Orbe', en: 'Orb', zh: '宝珠', fr: 'Orbe' },
  'talent.points': { es: 'puntos', en: 'points', zh: '点', fr: 'points' },
  'talent.addPoint': { es: '+1 punto', en: '+1 point', zh: '+1点', fr: '+1 point' },
  'talent.reset': { es: 'Reiniciar talentos', en: 'Reset talents', zh: '重置天赋', fr: 'Réinitialiser les talents' },
  'talent.resetHint': { es: 'Recupera los NP y vuelve a elegir debuff y rasgo.', en: 'Get your NP back and choose the debuff and trait again.', zh: '返还NP，并可重新选择减益和属性。', fr: 'Récupère tes NP et choisis à nouveau l’affaiblissement et le trait.' },
  'talent.resetTitle': { es: '¿Reiniciar los talentos?', en: 'Reset the talents?', zh: '重置天赋？', fr: 'Réinitialiser les talents ?' },
  'talent.resetBody': { es: 'Se borran todos los puntos de {cat} y recuperas {amount}. Después puedes elegir otro debuff y otro rasgo.', en: 'All of {cat}’s points are cleared and you get back {amount}. Then you can pick another debuff and trait.', zh: '{cat}的所有天赋点将被清空，返还{amount}。之后可以重新选择减益和属性。', fr: 'Tous les points de {cat} sont effacés et tu récupères {amount}. Tu pourras ensuite choisir un autre affaiblissement et un autre trait.' },
  'talent.resetConfirm': { es: 'Reiniciar', en: 'Reset', zh: '重置', fr: 'Réinitialiser' },
  'upgrade.units': { es: 'Unidades', en: 'Units', zh: '单位', fr: 'Unités' },
  'shop.buy': { es: 'Comprar', en: 'Buy', zh: '购买', fr: 'Acheter' },
  'upgrade.base': { es: 'Base', en: 'Base', zh: '基地', fr: 'Base' },
  'pwa.install.heading': { es: 'Instalar juego', en: 'Install game', zh: '安装游戏', fr: 'Installer le jeu' },
  'pwa.install.hint': { es: 'Juega a pantalla completa y sin conexión desde tu pantalla de inicio.', en: 'Play full screen and offline from your home screen.', zh: '从主屏幕全屏离线游玩。', fr: 'Jouez en plein écran et hors ligne depuis votre écran d’accueil.' },
  'pwa.install.button': { es: 'Instalar juego', en: 'Install game', zh: '安装游戏', fr: 'Installer le jeu' },
  'pwa.install.iosShare': { es: 'Toca el botón Compartir.', en: 'Tap the Share button.', zh: '点击“分享”按钮。', fr: 'Touchez le bouton Partager.' },
  'pwa.install.iosAdd': { es: 'Elige «Añadir a pantalla de inicio».', en: 'Choose “Add to Home Screen”.', zh: '选择“添加到主屏幕”。', fr: 'Choisissez « Sur l’écran d’accueil ».' },
  'pwa.install.iosConfirm': { es: 'Toca «Añadir».', en: 'Tap “Add”.', zh: '点击“添加”。', fr: 'Touchez « Ajouter ».' },
  'pwa.update.ready': { es: 'Nueva versión lista', en: 'New version ready', zh: '新版本已就绪', fr: 'Nouvelle version prête' },
  'pwa.update.apply': { es: 'Actualizar', en: 'Update', zh: '更新', fr: 'Mettre à jour' },
  'pwa.update.later': { es: 'Luego', en: 'Later', zh: '稍后', fr: 'Plus tard' },
}
