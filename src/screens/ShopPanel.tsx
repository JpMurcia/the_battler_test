import { tn } from '../i18n/content'
import { BATTLE_ITEMS } from '../data/battleItems'
import { CATS } from '../data/cats'
import { EVOLUTION_ITEM_PRICE, getBattleItemPrice } from '../data/shop'
import type { TranslationKey } from '../i18n/translations'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import { UiIcon } from './lobby/UiIcon'
import { ITEM_LOOK } from './shared/itemLook'
import { UnitPortrait } from './shared/UnitPortrait'
import './shared/sheets.css'

/** specs/037-tienda (US1/US2), rehecha en specs/052. Sumidero de `currency` por Objetos de Batalla (specs/017) e Ítems de
 * Evolución (specs/010). */
export function ShopPanel() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const currency = useMetaStore((state) => state.currency)
  const battleItemInventory = useMetaStore((state) => state.battleItemInventory)
  const purchaseBattleItem = useMetaStore((state) => state.purchaseBattleItem)
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const evolutionItems = useMetaStore((state) => state.evolutionItems)
  const purchaseEvolutionItem = useMetaStore((state) => state.purchaseEvolutionItem)
  const coin = text(brand.currencies.coin)

  // specs/037-tienda (FR-004) y specs/051 (FR-011): solo gatos cuya Forma Verdadera pendiente exige ítems.
  const evolutionCandidates = Object.keys(ownedCats)
    .map((catId) => ({ catId, cat: CATS.find((candidate) => candidate.id === catId), owned: ownedCats[catId] }))
    .filter(
      (entry): entry is { catId: string; cat: NonNullable<typeof entry.cat>; owned: NonNullable<typeof entry.owned> } =>
        !!entry.cat && (entry.cat.evolutions?.true?.requiredItemCount ?? 0) > 0 && entry.owned.evolutionStage !== 'True',
    )

  const buyButton = (name: string, price: number, disabled: boolean, buy: () => void) => (
    <button data-sfx="buy" className="btn ware__buy" disabled={disabled} onClick={buy} aria-label={`${t('shop.buy')} ${name}: ${price} ${coin}`}>
      {price.toLocaleString('es')} <UiIcon name="coin" size={22} />
    </button>
  )

  return (
    <div className="sheet">
      <h1>{t('panel.shop')}</h1>
      <div className="sheet__body">
        <p className="sheet__wallet">
          <UiIcon name="coin" size={24} /> {t('shop.have')} {currency.toLocaleString('es')} {coin}
        </p>
        <ul className="wares">
          {BATTLE_ITEMS.map((item) => {
            const price = getBattleItemPrice(item.id)
            const look = ITEM_LOOK[item.id] ?? { icon: 'storage' as const, tile: 'lilac' }
            return (
              <li key={item.id} className="ware">
                <span className={`ware__pic tile tile--${look.tile}`}>
                  <UiIcon name={look.icon} size={84} />
                </span>
                <b>{tn(item.name)}</b>
                <span className="sheet__dim">{item.id in ITEM_LOOK && t(`shop.item.${item.id}` as TranslationKey)}</span>
                <span className="sheet__dim">
                  {t('shop.have')}: {battleItemInventory[item.id] ?? 0}
                </span>
                {buyButton(tn(item.name), price, currency < price, () => purchaseBattleItem(item.id))}
              </li>
            )
          })}
        </ul>
        {evolutionCandidates.length > 0 && <h2>{t('shop.evolution')}</h2>}
        <ul className="wares">
          {evolutionCandidates.map(({ catId, cat }) => {
            const requiredItemCount = cat.evolutions!.true!.requiredItemCount ?? 0
            const current = evolutionItems[catId] ?? 0
            return (
              <li key={catId} className="ware">
                <span className="ware__pic tile tile--lilac">
                  <UnitPortrait catId={catId} role="ally" />
                  <span className="ware__mark">
                    <UiIcon name="evo" size={34} />
                  </span>
                </span>
                <b>{tn(cat.name)}</b>
                <span className="sheet__dim">
                  {current}/{requiredItemCount} ítems
                </span>
                {buyButton(tn(cat.name), EVOLUTION_ITEM_PRICE, current >= requiredItemCount || currency < EVOLUTION_ITEM_PRICE, () => purchaseEvolutionItem(catId))}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
