import { tn } from '../i18n/content'
import { toastReward } from '../ui/toast/rewardToast'
import type { CSSProperties } from 'react'
import { GAMATOTO_EXPEDITION_OPTIONS, getExpeditionRemainingMs } from '../data/gamatoto'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import { UiIcon, type UiIconName } from './lobby/UiIcon'
import { formatDuration } from './shared/formatDuration'
import { UnitPortrait } from './shared/UnitPortrait'
import { UnitSlots } from './shared/UnitSlots'
import { useNow } from './shared/useNow'
import './shared/sheets.css'
import './shared/panels.css'

const LOOK: { icon: UiIconName; tile: string }[] = [
  { icon: 'flag', tile: 'straw' },
  { icon: 'tent', tile: 'water' },
  { icon: 'expedition', tile: 'lilac' },
]
/** Camino dibujado en `expedition-map.svg` (600×260). */
const PATH = [[40, 206], [130, 160], [230, 184], [320, 128], [420, 150], [520, 92]]

function pathPoint(fraction: number): [number, number] {
  const at = Math.min(0.999, Math.max(0, fraction)) * (PATH.length - 1)
  const i = Math.floor(at)
  return [0, 1].map((axis) => PATH[i][axis] + (PATH[i + 1][axis] - PATH[i][axis]) * (at - i)) as [number, number]
}

/** specs/034-gamatoto (US1/US3), rehecha en specs/053: mapa con el grupo en marcha, ruta, tiempo y botín. */
export function GamatotoPanel() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const expedition = useMetaStore((state) => state.gamatotoExpedition)
  const materials = useMetaStore((state) => state.gamatotoMaterials)
  const start = useMetaStore((state) => state.startGamatotoExpedition)
  const claim = useMetaStore((state) => state.claimGamatotoExpedition)
  const teamIds = useMetaStore((state) => state.activeTeamCatIds)
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const now = useNow()

  const group = (teamIds.length > 0 ? teamIds : Object.keys(ownedCats)).slice(0, 3)
  const option = expedition ? GAMATOTO_EXPEDITION_OPTIONS.find(({ id }) => id === expedition.optionId) : undefined
  const remainingMs = expedition && option ? getExpeditionRemainingMs(expedition, option, now) : 0
  const ready = !!option && remainingMs <= 0
  const fraction = option ? 1 - remainingMs / option.durationMs : 0
  const [x, y] = pathPoint(fraction)

  return (
    <div className="sheet">
      <h1>{text(brand.sections.expedition)}</h1>
      <div className="sheet__body">
        <p className="sheet__wallet">
          <UiIcon name="brick" size={24} /> {t('panel.materials')}: {materials}
        </p>
        <section className="expedition">
          <div className="expedition__map" style={{ '--x': `${x / 6}%`, '--y': `${y / 2.6}%` } as CSSProperties}>
            <img src="/ui/expedition-map.svg" alt="" width={600} height={260} />
            {option && (
              <span className="expedition__group" aria-hidden="true">
                {group.map((catId) => (
                  <UnitPortrait key={catId} catId={catId} role="ally" />
                ))}
              </span>
            )}
          </div>
          <div className="expedition__status">
            <UiIcon name={!option ? 'tent' : ready ? 'festival' : 'hour'} size={40} />
            <div>
              <b>{!option ? t('expedition.camp') : ready ? t('expedition.back') : formatDuration(remainingMs / 1000)}</b>
              {option && <span>{ready ? tn(option.name) : `${t('expedition.onWay')}: ${tn(option.name)}`}</span>}
              {option && (
                <span className="lobby-bar" role="progressbar" aria-label={tn(option.name)} aria-valuenow={Math.round(fraction * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <i style={{ width: `${fraction * 100}%` }} />
                </span>
              )}
            </div>
          </div>
        </section>
        {option ? (
          <>
            <div className="boxes">
              <section className="box">
                <header>
                  <UiIcon name="storage" size={30} />
                  <h2>{t('expedition.loot')}</h2>
                </header>
                <p className="box__loot">
                  <UiIcon name="brick" size={44} />
                  <b>×{option.materialsReward}</b> {t('panel.materials')}
                </p>
              </section>
              <section className="box">
                <header>
                  <UiIcon name="heroes" size={30} />
                  <h2>{t('expedition.group')}</h2>
                </header>
                <UnitSlots catIds={group} />
              </section>
            </div>
            {ready && (
              <button data-sfx="claim" className="btn btn-primary" onClick={() => claim() && toastReward(`${option.materialsReward} ${t('panel.materials').toLowerCase()}`)}>
                {t('ui.claim')} ({option.materialsReward} {t('panel.materials').toLowerCase()})
              </button>
            )}
          </>
        ) : (
          <>
            <h2>{t('expedition.choose')}</h2>
            <ul className="wares">
              {GAMATOTO_EXPEDITION_OPTIONS.map((route, index) => (
                <li key={route.id} className="ware">
                  <span className={`tile ware__pic tile--${LOOK[index % LOOK.length].tile}`}>
                    <UiIcon name={LOOK[index % LOOK.length].icon} size={72} />
                  </span>
                  <b>{tn(route.name)}</b>
                  <span className="inline sheet__dim">
                    <UiIcon name="hour" size={18} /> {formatDuration(route.durationMs / 1000)}
                  </span>
                  <span className="inline">
                    <UiIcon name="brick" size={24} /> ×{route.materialsReward}
                    <span className="sr-only">{t('panel.materials')}</span>
                  </span>
                  <button className="btn btn-primary ware__buy" aria-label={`${t('ui.send')} ${tn(route.name)}`} onClick={() => start(route.id)}>
                    {t('ui.send')}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
