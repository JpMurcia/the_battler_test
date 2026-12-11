import { tn } from '../i18n/content'
import { toastReward } from '../ui/toast/rewardToast'
import { useState } from 'react'
import {
  CANNON_HEAD_LABELS,
  CANNON_HEAD_OPTIONS,
  OTOTO_BUILDINGS,
  getConstructionRemainingMs,
  type CannonHeadEffect,
  type OtotoBuildingId,
} from '../data/ototoCorps'
import type { ClassificationType, EffectType } from '../engine/types'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import { UiIcon, type UiIconName } from './lobby/UiIcon'
import { formatDuration } from './shared/formatDuration'
import { useNow } from './shared/useNow'
import './shared/sheets.css'
import './shared/panels.css'

const TRAIT_OPTIONS: ClassificationType[] = ['Red', 'Floating', 'Black', 'Angel', 'Alien', 'Zombie', 'Relic', 'Traitless']
const DEBUFF_OPTIONS: EffectType[] = ['Weaken', 'Freeze', 'Slow', 'Curse']

/** Opciones elegibles por construcción (specs/041 añade la Cabeza de Cañón). */
const OPTIONS_BY_BUILDING: Record<OtotoBuildingId, string[]> = {
  foundation: TRAIT_OPTIONS,
  style: DEBUFF_OPTIONS,
  cannonHead: CANNON_HEAD_OPTIONS,
}
const LOOK: Record<OtotoBuildingId, { icon: UiIconName; tile: string }> = {
  foundation: { icon: 'brick', tile: 'peach' },
  style: { icon: 'prep', tile: 'sky' },
  cannonHead: { icon: 'cannon', tile: 'lilac' },
}

/** specs/035-ototo-corps (US1/US2), rehecha en specs/053. */
export function OtotoCorpsPanel() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const construction = useMetaStore((state) => state.ototoConstruction)
  const buildings = useMetaStore((state) => state.ototoBuildings)
  const materials = useMetaStore((state) => state.gamatotoMaterials)
  const start = useMetaStore((state) => state.startOtotoConstruction)
  const claim = useMetaStore((state) => state.claimOtotoConstruction)
  const [choices, setChoices] = useState<Record<OtotoBuildingId, string>>({
    foundation: TRAIT_OPTIONS[0],
    style: DEBUFF_OPTIONS[0],
    cannonHead: CANNON_HEAD_OPTIONS[0],
  })
  const now = useNow()

  const describe = (building: OtotoBuildingId, choice: string): string => {
    if (building === 'cannonHead') return tn(CANNON_HEAD_LABELS[choice as CannonHeadEffect] ?? choice)
    return building === 'foundation' ? t(`trait.${choice as ClassificationType}`) : t(`ability.${choice as EffectType}`)
  }
  const active = construction ? OTOTO_BUILDINGS.find(({ id }) => id === construction.building) : undefined
  const remainingMs = construction && active ? getConstructionRemainingMs(construction, active, now) : 0

  return (
    <div className="sheet">
      <h1>{text(brand.sections.workshop)}</h1>
      <div className="sheet__body">
        <p className="sheet__wallet">
          <UiIcon name="brick" size={24} /> {t('panel.materials')}: {materials}
        </p>
        {construction && active ? (
          <section className="ribbon">
            <span className={`tile tile--${LOOK[active.id].tile}`}>
              <UiIcon name={LOOK[active.id].icon} size={72} />
            </span>
            <div>
              <h2>
                {tn(active.name)} — {describe(active.id, construction.choice)}
              </h2>
              <span className="lobby-bar" aria-hidden="true">
                <i style={{ width: `${(1 - remainingMs / active.durationMs) * 100}%` }} />
              </span>
              <p>
                <UiIcon name={remainingMs > 0 ? 'hour' : 'star'} size={20} /> {remainingMs > 0 ? `${t('workshop.building')}: ${formatDuration(remainingMs / 1000)}` : t('workshop.done')}
              </p>
              {remainingMs <= 0 && (
                <button data-sfx="claim" className="btn btn-primary" onClick={() => claim() && toastReward(`${tn(active.name)} — ${describe(active.id, construction.choice)}`)}>
                  {t('ui.claim')}
                </button>
              )}
            </div>
          </section>
        ) : (
          <ul className="wares wares--workshop">
            {OTOTO_BUILDINGS.map((building) => {
              const missing = Math.max(0, building.materialsCost - materials)
              const built = buildings[building.id]
              return (
                <li key={building.id} className="ware">
                  <span className={`tile ware__pic tile--${LOOK[building.id].tile}`}>
                    <UiIcon name={LOOK[building.id].icon} size={72} />
                  </span>
                  <b>{tn(building.name)}</b>
                  <span className="sheet__dim">{t(`workshop.${building.id}`)}</span>
                  {built && <span className="chip-ok">{`actual: ${describe(building.id, built)}`}</span>}
                  <select
                    aria-label={`${t('workshop.chooseFor')} ${tn(building.name)}`}
                    value={choices[building.id]}
                    onChange={(event) => setChoices((current) => ({ ...current, [building.id]: event.target.value }))}
                  >
                    {OPTIONS_BY_BUILDING[building.id].map((choice) => (
                      <option key={choice} value={choice}>
                        {describe(building.id, choice)}
                      </option>
                    ))}
                  </select>
                  <span className="inline">
                    <UiIcon name="brick" size={22} /> {building.materialsCost}
                    <UiIcon name="hour" size={18} /> {formatDuration(building.durationMs / 1000)}
                  </span>
                  {missing > 0 && <span className="sheet__dim">{`${t('workshop.missing')}: ${missing}`}</span>}
                  <button data-sfx="buy" className="btn btn-primary ware__buy" disabled={missing > 0} onClick={() => start(building.id, choices[building.id])}>
                    {t('ui.build')}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <p className="sheet__dim">{t('workshop.hint')}</p>
      </div>
    </div>
  )
}
