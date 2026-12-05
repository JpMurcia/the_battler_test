import { BATTLE_ITEMS } from '../../data/battleItems'
import type { Reward } from '../../data/modes/rewardsCalendar'
import { tn } from '../../i18n/content'
import { useTranslation } from '../../i18n/useTranslation'
import { useBrand } from '../../theme/useBrand'

/** specs/069. Un premio en una línea: «300 Monedas · 3 NP». */
export function useRewardText() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  return (reward: Reward) =>
    [
      reward.currency && `${reward.currency} ${text(brand.currencies.coin)}`,
      reward.np && `${reward.np} ${text(brand.currencies.np)}`,
      reward.gachaCurrency && `${reward.gachaCurrency} ${t('gacha.credits')}`,
      ...Object.entries(reward.items ?? {}).map(([id, count]) => `${tn(BATTLE_ITEMS.find((item) => item.id === id)?.name) ?? id} ×${count}`),
    ]
      .filter(Boolean)
      .join(' · ')
}
