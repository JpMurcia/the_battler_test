import { tn } from '../../i18n/content'
import { BATTLE_ITEMS, MAX_BATTLE_ITEMS_PER_BATTLE } from '../../data/battleItems'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { UiIcon } from '../lobby/UiIcon'
import { ITEM_LOOK } from './itemLook'
import './panels.css'

/** specs/017-objetos-de-batalla (US1): selección pendiente hasta `MAX_BATTLE_ITEMS_PER_BATTLE`, consumida al entrar a jugar (FR-001/006). */
export function BattleItemSelector() {
  const { t } = useTranslation()
  const inventory = useMetaStore((state) => state.battleItemInventory)
  const selectedIds = useMetaStore((state) => state.selectedBattleItemIds)
  const select = useMetaStore((state) => state.selectBattleItem)
  const deselect = useMetaStore((state) => state.deselectBattleItem)

  return (
    <section className="box">
      <header>
        <UiIcon name="flask" size={30} />
        <h2>{t('prep.items')}</h2>
        <b>
          {selectedIds.length}/{MAX_BATTLE_ITEMS_PER_BATTLE}
        </b>
      </header>
      <ul className="choices">
        {BATTLE_ITEMS.map((item) => {
          const owned = inventory[item.id] ?? 0
          const selectedCount = selectedIds.filter((id) => id === item.id).length
          const checked = selectedCount > 0
          const blocked = selectedCount >= owned || selectedIds.length >= MAX_BATTLE_ITEMS_PER_BATTLE
          return (
            <li key={item.id}>
              <label className="choice">
                <input type="checkbox" checked={checked} disabled={!checked && blocked} onChange={() => (checked ? deselect(item.id) : select(item.id))} />
                <UiIcon name={ITEM_LOOK[item.id]?.icon ?? 'star'} size={48} />
                <b>{tn(item.name)}</b>
                <span className="sheet__dim">
                  {t('shop.have')} {owned}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
