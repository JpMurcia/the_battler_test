import { Check, Plus, Repeat2 } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { GACHA_CAPSULE_EXCHANGE_VALUE } from '../../data/gacha'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { RarityIcon } from '../heroes/heroIcons'
import { rarityColor } from '../heroes/heroTypes'
import { UnitPortrait } from '../shared/UnitPortrait'
import { catNameOf, type CapsuleOutcome, type CapsuleRow } from './capsuleModel'

interface CapsuleGridProps {
  rows: CapsuleRow[]
  isNew: boolean[]
  /** Cartas ya resueltas en esta vista (revelado). */
  outcomes?: Record<number, CapsuleOutcome>
  onResolved?: (ids: number[], outcome: CapsuleOutcome) => void
  /** Volteo escalonado de las cartas. */
  animated?: boolean
}

/** Cartas de cápsula y sus acciones: la misma pieza en el revelado y en el Almacén (FR-007 a FR-009). */
export function CapsuleGrid({ rows, isNew, outcomes = {}, onResolved, animated = false }: CapsuleGridProps) {
  const { t } = useTranslation()
  const { brand, text, rarity } = useBrand()
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const activateCapsule = useMetaStore((state) => state.activateCapsule)
  const exchangeCapsuleForXp = useMetaStore((state) => state.exchangeCapsuleForXp)
  const exchangeCapsuleForNp = useMetaStore((state) => state.exchangeCapsuleForNp)
  const [selectedId, setSelectedId] = useState<number | undefined>()
  const [confirm, setConfirm] = useState<'xp' | 'np' | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const pending = rows.filter((row) => row.id !== undefined && !outcomes[row.id])
  const selected = pending.find((row) => row.id === selectedId) ?? pending[0]
  // Lo que se pierde al canjear se mira contra los gatos de ahora, no contra el distintivo de la tirada.
  const losesNew = selected !== undefined && !(selected.catId in ownedCats)

  const run = async (ids: number[], outcome: CapsuleOutcome, action: (id: number) => Promise<unknown>) => {
    if (busy) return
    setBusy(true)
    setConfirm(null)
    try {
      for (const id of ids) await action(id)
      onResolved?.(ids, outcome)
      setMessage(ids.length > 1 ? `${t('gacha.activatedCount')}: ${ids.length}` : t(`gacha.done.${outcome}`))
    } catch {
      setMessage(t('gacha.actionError'))
    }
    setBusy(false)
  }
  const exchange = (kind: 'xp' | 'np', id: number) => run([id], 'exchanged', kind === 'xp' ? exchangeCapsuleForXp : exchangeCapsuleForNp)
  const askExchange = (kind: 'xp' | 'np') => {
    if (losesNew) setConfirm(kind)
    else void exchange(kind, selected!.id!)
  }

  return (
    <div className="capsule-view">
      <ul className={`capsule-grid${rows.length === 1 ? ' capsule-grid--single' : ''}`}>
        {rows.map((row, index) => {
          const outcome = row.id === undefined ? undefined : outcomes[row.id]
          return (
            <li key={row.id ?? index}>
              <button
                className={`capsule-card${animated ? ' capsule-card--reveal' : ''}`}
                style={{ '--hero-rarity': rarityColor(row.rarity), '--i': index } as CSSProperties}
                aria-pressed={row === selected}
                disabled={outcome !== undefined}
                onClick={() => {
                  setSelectedId(row.id)
                  setConfirm(null)
                }}
              >
                <span className="capsule-card__top">
                  <RarityIcon rarity={row.rarity} />
                  <em className={isNew[index] ? 'capsule-card__new' : undefined}>{isNew[index] ? t('gacha.new') : '+1'}</em>
                </span>
                <span className="capsule-card__art">
                  <UnitPortrait catId={row.catId} role="ally" />
                </span>
                <span className="capsule-card__plate">
                  <strong>{catNameOf(row.catId)}</strong>
                  <small>{outcome ? t(`gacha.done.${outcome}`) : rarity(row.rarity)}</small>
                </span>
                {outcome && <Check className="capsule-card__done" size={28} aria-hidden="true" />}
              </button>
            </li>
          )
        })}
      </ul>

      <div className="capsule-actions">
        <p className="capsule-actions__status" role="status">
          {message}
        </p>
        {selected && (
          <>
            <p className="capsule-actions__name">
              <b>{catNameOf(selected.catId)}</b> · {losesNew ? t('gacha.activateNew') : t('gacha.activatePlus')}
            </p>
            {confirm ? (
              <div className="capsule-actions__row" role="group" aria-label={t('gacha.exchangeWarn')}>
                <p>{t('gacha.exchangeWarn')}</p>
                <button className="btn" onClick={() => setConfirm(null)} autoFocus>
                  {t('ui.cancel')}
                </button>
                <button data-sfx="claim" className="btn" onClick={() => void exchange(confirm, selected.id!)}>
                  {t('ui.confirm')} (+{GACHA_CAPSULE_EXCHANGE_VALUE})
                </button>
              </div>
            ) : (
              <div className="capsule-actions__row">
                <button data-sfx="claim" className="btn btn-primary" disabled={busy} onClick={() => void run([selected.id!], 'activated', activateCapsule)}>
                  <Plus size={16} aria-hidden="true" />
                  {t('gacha.activate')}
                </button>
                <button className="btn" disabled={busy} onClick={() => askExchange('xp')}>
                  <Repeat2 size={16} aria-hidden="true" />
                  {t('gacha.exchange')} {text(brand.currencies.xp)} (+{GACHA_CAPSULE_EXCHANGE_VALUE})
                </button>
                {(selected.rarity === 'Megarraro' || selected.rarity === 'Legendario') && (
                  <button className="btn" disabled={busy} onClick={() => askExchange('np')}>
                    <Repeat2 size={16} aria-hidden="true" />
                    {t('gacha.exchange')} {text(brand.currencies.np)} (+{GACHA_CAPSULE_EXCHANGE_VALUE})
                  </button>
                )}
                {pending.length > 1 && (
                  <button data-sfx="claim" className="btn" disabled={busy} onClick={() => void run(pending.map((row) => row.id!), 'activated', activateCapsule)}>
                    {t('gacha.activateAll')} ({pending.length})
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
