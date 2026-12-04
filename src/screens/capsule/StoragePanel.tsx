import { useState, type CSSProperties } from 'react'
import { GACHA_CAPSULE_EXCHANGE_VALUE } from '../../data/gacha'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { RarityBadge } from '../heroes/heroIcons'
import { rarityColor } from '../heroes/heroTypes'
import { UiIcon } from '../lobby/UiIcon'
import { UnitPortrait } from '../shared/UnitPortrait'
import { catNameOf } from './capsuleModel'
import '../heroes/heroes.css'
import '../shared/sheets.css'

/** specs/052 (FR-006): cápsulas guardadas, con las acciones en su propia tarjeta. */
export function StoragePanel({ onRoll }: { onRoll: () => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const rows = useMetaStore((state) => state.gachaStorage)
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const activateCapsule = useMetaStore((state) => state.activateCapsule)
  const exchangeCapsuleForXp = useMetaStore((state) => state.exchangeCapsuleForXp)
  const exchangeCapsuleForNp = useMetaStore((state) => state.exchangeCapsuleForNp)
  const [confirm, setConfirm] = useState<{ id: number; kind: 'xp' | 'np' } | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (ids: number[], done: string, action: (id: number) => Promise<unknown>) => {
    if (busy) return
    setBusy(true)
    setConfirm(null)
    try {
      for (const id of ids) await action(id)
      setMessage(done)
    } catch {
      setMessage(t('gacha.actionError'))
    }
    setBusy(false)
  }
  const exchange = (id: number, kind: 'xp' | 'np') => run([id], t('gacha.done.exchanged'), kind === 'xp' ? exchangeCapsuleForXp : exchangeCapsuleForNp)

  return (
    <div className="sheet">
      <h1>{t('gacha.storage')}</h1>
      <div className="sheet__body">
        <p className="sheet__status" role="status">
          {message}
        </p>
        {rows.length === 0 ? (
          <div className="sheet__empty">
            <UiIcon name="storage" size={96} />
            <p>{t('gacha.empty')}</p>
            <button className="btn btn-primary" onClick={onRoll}>
              {t('gacha.roll')}
            </button>
          </div>
        ) : (
          <>
            <div className="sheet__bar">
              <p>{t('gacha.storageHint')}</p>
              {rows.length > 1 && (
                <button
                  className="btn"
                  disabled={busy}
                  data-sfx="claim"
                  onClick={() => void run(rows.map((row) => row.id!), `${t('gacha.activatedCount')}: ${rows.length}`, activateCapsule)}
                >
                  {t('gacha.activateAll')} ({rows.length})
                </button>
              )}
            </div>
            <ul className="wares wares--storage">
              {rows.map((row) => {
                const id = row.id!
                const name = catNameOf(row.catId)
                const isNew = !(row.catId in ownedCats)
                const kinds = row.rarity === 'Megarraro' || row.rarity === 'Legendario' ? (['xp', 'np'] as const) : (['xp'] as const)
                return (
                  <li key={id} className="ware ware--rarity" style={{ '--hero-rarity': rarityColor(row.rarity) } as CSSProperties}>
                    <span className="ware__portrait">
                      <span>
                        <UnitPortrait catId={row.catId} role="ally" />
                      </span>
                      <RarityBadge rarity={row.rarity} />
                    </span>
                    <b>{name}</b>
                    <span className="sheet__dim">{isNew ? t('gacha.isNew') : t('gacha.isDuplicate')}</span>
                    {confirm?.id === id ? (
                      <div className="ware__acts" role="group" aria-label={t('gacha.exchangeWarn')}>
                        <p>{t('gacha.exchangeWarn')}</p>
                        <button className="btn" onClick={() => setConfirm(null)} autoFocus>
                          {t('ui.cancel')}
                        </button>
                        <button data-sfx="claim" className="btn" onClick={() => void exchange(id, confirm.kind)}>
                          {t('ui.confirm')}
                        </button>
                      </div>
                    ) : (
                      <div className="ware__acts">
                        <button
                          data-sfx="claim"
                          className="btn btn-primary"
                          disabled={busy}
                          aria-label={`${isNew ? t('gacha.activate') : t('gacha.levelPlus')}: ${name}`}
                          onClick={() => void run([id], t('gacha.done.activated'), activateCapsule)}
                        >
                          <UiIcon name="heroes" size={24} />
                          {isNew ? t('gacha.activate') : t('gacha.levelPlus')}
                        </button>
                        {kinds.map((kind) => (
                          <button
                            key={kind}
                            className={`btn${kinds.length === 1 ? ' ware__wide' : ''}`}
                            disabled={busy}
                            aria-label={`${t('gacha.exchange')} ${text(brand.currencies[kind])} (+${GACHA_CAPSULE_EXCHANGE_VALUE}): ${name}`}
                            onClick={() => (isNew ? setConfirm({ id, kind }) : void exchange(id, kind))}
                          >
                            <UiIcon name={kind === 'xp' ? 'coin' : 'evo'} size={24} />
                            {GACHA_CAPSULE_EXCHANGE_VALUE}
                          </button>
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
