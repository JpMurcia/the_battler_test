import { Gift, Ticket } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { BATTLE_ITEMS } from '../../data/battleItems'
import { normalizeCode, type RedeemRewards } from '../../data/redeemCodes'
import { tn } from '../../i18n/content'
import type { TranslationKey } from '../../i18n/translations'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import './players.css'

type Outcome = { ok: RedeemRewards } | { error: TranslationKey }

const ERRORS = { invalid: 'code.invalid', used: 'code.used', expired: 'code.expired' } as const satisfies Record<string, TranslationKey>

/** specs/065 (US3). «Canjear código» de Ajustes y del Perfil. */
export function RedeemCodeSection() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const inputId = useId()
  const redeemCode = useMetaStore((state) => state.redeemCode)
  const redeemedCount = useMetaStore((state) => state.redeemedCodeIds.length)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy || normalizeCode(code).length < 4) return
    setBusy(true)
    try {
      const result = await redeemCode(code)
      if (result.status === 'ok') {
        setOutcome({ ok: result.code.rewards })
        setCode('')
      } else setOutcome({ error: ERRORS[result.status] })
    } catch (error) {
      console.error('[specs/065] no se pudo canjear', error)
      setOutcome({ error: 'code.failed' })
    } finally {
      setBusy(false)
    }
  }

  const rewardList = (rewards: RedeemRewards): [string, string][] => [
    ...(rewards.currency ? [[`+${rewards.currency.toLocaleString('es')}`, text(brand.currencies.coin)] as [string, string]] : []),
    ...(rewards.np ? [[`+${rewards.np}`, text(brand.currencies.np)] as [string, string]] : []),
    ...(rewards.gachaCurrency ? [[`+${rewards.gachaCurrency}`, t('gacha.credits')] as [string, string]] : []),
    ...Object.entries(rewards.items ?? {}).map(([id, count]): [string, string] => [`+${count}`, tn(BATTLE_ITEMS.find((item) => item.id === id)?.name ?? id)]),
  ]

  return (
    <fieldset className="box save-section redeem">
      <legend>
        <Ticket size={18} aria-hidden="true" /> {t('code.heading')}
      </legend>
      <p>{t('code.hint')}</p>
      <form className="redeem__form" onSubmit={submit}>
        <label htmlFor={inputId} className="sr-only">
          {t('code.label')}
        </label>
        <input
          id={inputId}
          className="player-input redeem__input"
          value={code}
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="XXXX-XXXX"
          onChange={(event) => {
            setCode(event.target.value.toUpperCase())
            setOutcome(null)
          }}
        />
        <button type="submit" className="btn btn-primary" disabled={busy || normalizeCode(code).length < 4}>
          <Gift size={16} aria-hidden="true" /> {t('code.redeem')}
        </button>
      </form>
      {outcome && 'ok' in outcome && (
        <div role="status" className="redeem__msg redeem__msg--ok">
          <b>{t('code.done')}</b>
          <ul className="redeem__rewards">
            {rewardList(outcome.ok).map(([amount, label]) => (
              <li key={label}>
                <b>{amount}</b>
                <small>{label}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
      {outcome && 'error' in outcome && (
        <p role="alert" className="redeem__msg redeem__msg--error">
          {t(outcome.error)}
        </p>
      )}
      <small className="redeem__count">
        {t('code.count')}: {redeemedCount}
      </small>
    </fieldset>
  )
}
