import { tn } from '../i18n/content'
import { useState } from 'react'
import {
  BASE_UPGRADES,
  getAccountingMultiplier,
  getBaseDefenseBonus,
  getBaseUpgradeCost,
  getCannonChargeReduction,
  getCannonPowerBonus,
  getCannonRangeBonus,
  getEnergyCapBonus,
  getResearchCooldownReduction,
  type BaseUpgradeId,
} from '../data/baseUpgrades'
import { CATS } from '../data/cats'
import { upgradeCapOf, upgradeCost } from '../data/unitLevels'
import { useTranslation } from '../i18n/useTranslation'
import { characterLevelOf, formatCatLevel, useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import type { Screen } from '../types/screen'
import { RarityBadge } from './heroes/heroIcons'
import { UiIcon, type UiIconName } from './lobby/UiIcon'
import { RankPath } from './shared/RankPath'
import { ThemedBackdrop } from './shared/ThemedBackdrop'
import { UnitPortrait } from './shared/UnitPortrait'
import { rarityStyle } from './shared/UnitSlots'
import './heroes/heroes.css'
import './shared/sheets.css'
import './shared/panels.css'

interface UpgradeScreenProps {
  onNavigate: (screen: Screen) => void
}

const BASE_LOOK: Record<BaseUpgradeId, { icon: UiIconName; tile: string; effect: (level: number) => string }> = {
  cannonPower: { icon: 'cannon', tile: 'peach', effect: (level) => `+${getCannonPowerBonus(level)}` },
  cannonRange: { icon: 'target', tile: 'rose', effect: (level) => `+${getCannonRangeBonus(level)}` },
  cannonCharge: { icon: 'hour', tile: 'water', effect: (level) => `−${getCannonChargeReduction(level)}` },
  baseDefense: { icon: 'prep', tile: 'sky', effect: (level) => `+${getBaseDefenseBonus(level)}` },
  research: { icon: 'book', tile: 'lilac', effect: (level) => `−${getResearchCooldownReduction(level).toFixed(1)}` },
  accounting: { icon: 'coin', tile: 'straw', effect: (level) => `+${Math.round((getAccountingMultiplier(level) - 1) * 100)} %` },
  energyCap: { icon: 'flask', tile: 'water', effect: (level) => `+${getEnergyCapBonus(level)}` },
}

/** specs/031-mejoras-de-base (US1). Meta-progresión de cuenta, pagada con la misma `currency`, sin efecto en "Unidades" (FR-011). */
function BaseUpgradesSection() {
  const { t } = useTranslation()
  const currency = useMetaStore((state) => state.currency)
  const baseUpgrades = useMetaStore((state) => state.baseUpgrades)
  const upgradeBaseUpgrade = useMetaStore((state) => state.upgradeBaseUpgrade)

  return (
    <ul className="rows">
      {BASE_UPGRADES.map(({ id, name, maxLevel }) => {
        const level = baseUpgrades[id] ?? 0
        const atMax = level >= maxLevel
        const cost = getBaseUpgradeCost(level)
        const look = BASE_LOOK[id]
        return (
          <li key={id} className="mission">
            <span className={`tile tile--${look.tile}`}>
              <UiIcon name={look.icon} size={46} />
            </span>
            <span className="mission__main">
              <b>{tn(name)}</b>
              <span className="sheet__dim">{`${t(`base.${id}`)}: ${look.effect(level)}${atMax ? '' : ` → ${look.effect(level + 1)}`}`}</span>
              <span className="lobby-bar" aria-hidden="true">
                <i style={{ width: `${(level / maxLevel) * 100}%` }} />
              </span>
              <span className="sheet__dim">{`${t('ui.levelOf')} ${level}/${maxLevel}${atMax ? ` (${t('ui.max')})` : ''}`}</span>
            </span>
            {!atMax && <Cost value={cost} />}
            <button data-sfx="upgrade" className="btn btn-primary" disabled={atMax || currency < cost} onClick={() => upgradeBaseUpgrade(id)}>
              {t('ui.upgrade')}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Cost({ value }: { value: number }) {
  const { brand, text } = useBrand()
  return (
    <span className="mission__reward" title={text(brand.currencies.coin)}>
      <UiIcon name="coin" size={22} />
      <span className="sr-only">{text(brand.currencies.coin)} </span>
      {value.toLocaleString('es')}
    </span>
  )
}

/** specs/005 y specs/019; página completa desde specs/053. */
export function UpgradeScreen({ onNavigate }: UpgradeScreenProps) {
  const { t } = useTranslation()
  const { brand, text, rarity } = useBrand()
  const currency = useMetaStore((state) => state.currency)
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const upgradeCat = useMetaStore((state) => state.upgradeCat)
  const cap = upgradeCapOf(useMetaStore((state) => state.grantedArcRewardIds))
  const [tab, setTab] = useState<'units' | 'base'>('units')
  const links: [Screen, UiIconName, string][] = [
    ['Team', 'heroes', t('panel.team')],
    ['CatGuide', 'book', t('panel.catGuide')],
    ['EnemyGuide', 'swords', t('panel.enemyGuide')],
    ['TreasureMenu', 'treasures', t('lobby.treasures')],
  ]

  return (
    <main className="page">
      <ThemedBackdrop id="ciudadela" />
      <header className="page__head">
        <h1>{t('upgrade.base')}</h1>
        <p className="page__note lobby-glass">{`${t('upgrade.characterLevel')}: ${characterLevelOf(ownedCats)}`}</p>
        <div className="purse lobby-glass">
          <span>
            <UiIcon name="coin" size={22} />
            <span>{`${text(brand.currencies.coin)}: ${currency}`}</span>
          </span>
        </div>
      </header>
      <nav className="page__links" aria-label={t('upgrade.base')}>
        <button className={`btn${tab === 'units' ? ' btn-primary' : ''}`} aria-pressed={tab === 'units'} onClick={() => setTab('units')}>
          {t('upgrade.units')}
        </button>
        <button className={`btn${tab === 'base' ? ' btn-primary' : ''}`} aria-pressed={tab === 'base'} onClick={() => setTab('base')}>
          {t('panel.baseUpgrades')}
        </button>
        {/* specs/018-bibliotecas-consulta (FR-001). */}
        {links.map(([screen, icon, label]) => (
          <button key={screen} className="btn" onClick={() => onNavigate(screen)}>
            <UiIcon name={icon} size={22} /> {label}
          </button>
        ))}
      </nav>
      <div className="page__body">
        {tab === 'units' ? (
          <>
            <ul className="rows">
              {CATS.filter((cat) => cat.id in ownedCats).map((cat) => {
                const owned = ownedCats[cat.id]
                const cost = upgradeCost(owned.level)
                const atCap = owned.level >= cap
                return (
                  <li key={cat.id} className="mission" style={rarityStyle(cat.id)}>
                    <span className="slot slot--big" title={cat.rarity && rarity(cat.rarity)}>
                      <UnitPortrait catId={cat.id} role="ally" />
                      {cat.rarity && <RarityBadge rarity={cat.rarity} />}
                    </span>
                    <span className="mission__main">
                      <b>{`${tn(cat.name)} — ${t('ui.levelOf')} ${formatCatLevel(owned)}`}</b>
                      <span className="lobby-bar" aria-hidden="true">
                        <i style={{ width: `${Math.min(1, owned.level / cap) * 100}%` }} />
                      </span>
                      <span className="sheet__dim">{atCap ? `${t('ui.capNow')}: ${cap}` : `${owned.level}/${cap}`}</span>
                    </span>
                    {!atCap && <Cost value={cost} />}
                    <button data-sfx="upgrade" className="btn btn-primary" disabled={atCap || currency < cost} onClick={() => upgradeCat(cat.id)}>
                      {t('ui.upgrade')}
                    </button>
                  </li>
                )
              })}
            </ul>
            <RankPath />
          </>
        ) : (
          <BaseUpgradesSection />
        )}
      </div>
    </main>
  )
}
