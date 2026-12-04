import { Gem, Sparkles } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { UiIcon } from '../lobby/UiIcon'

type PurseItem = 'coin' | 'np' | 'credits'

/** specs/052: saldos de la cabecera de una página. */
export function Purse({ items }: { items: PurseItem[] }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const amounts = {
    coin: useMetaStore((state) => state.currency),
    np: useMetaStore((state) => state.npCurrency),
    credits: useMetaStore((state) => state.gachaCurrency),
  }
  const names = { coin: text(brand.currencies.coin), np: text(brand.currencies.np), credits: t('gacha.credits') }
  const icons = {
    coin: <UiIcon name="coin" size={22} />,
    np: <Gem size={18} aria-hidden="true" color="var(--ui-accent-special)" />,
    credits: <Sparkles size={18} aria-hidden="true" color="var(--ui-accent-gold)" />,
  }
  return (
    <div className="purse lobby-glass">
      {items.map((item) => (
        <span key={item} title={names[item]}>
          {icons[item]}
          <span className="sr-only">{names[item]}: </span>
          {amounts[item].toLocaleString('es')}
        </span>
      ))}
    </div>
  )
}
