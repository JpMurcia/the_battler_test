import { tn } from '../i18n/content'
import { LEVELS } from '../data/levels'
import { TREASURE_SETS, type TreasureSetPassiveBonus } from '../data/treasureSets'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import { UiIcon, type UiIconName } from './lobby/UiIcon'
import './shared/sheets.css'

const ART: UiIconName[] = ['teapot', 'plate', 'key', 'bell', 'cup', 'ring', 'radar', 'crown', 'evo', 'hour', 'swords', 'flag']
const SET_LOOK: { icon: UiIconName; tile: string }[] = [
  { icon: 'plate', tile: 'peach' },
  { icon: 'radar', tile: 'sky' },
  { icon: 'crown', tile: 'lilac' },
]
const STAGE_OF = new Map(LEVELS.filter(({ treasureId }) => treasureId).map(({ treasureId, name }) => [treasureId!, name]))

/** specs/018-bibliotecas-consulta (US3), rehecha en specs/052. Solo lectura: progreso por `TreasureSet` (FR-006). */
export function TreasureMenuScreen() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const obtainedTreasureIds = useMetaStore((state) => state.obtainedTreasureIds)
  const grantedTreasureSetIds = useMetaStore((state) => state.grantedTreasureSetIds)
  const bonusText = ({ type, value }: TreasureSetPassiveBonus) =>
    `+${Math.round((value - 1) * 100)} % ${type === 'EnergyRegenMultiplier' ? t('hero.energyBonus') : text(brand.currencies.coin)}`

  return (
    <div className="sheet">
      <h1>{t('lobby.treasures')}</h1>
      <div className="sheet__body">
        {TREASURE_SETS.map((set, index) => {
          const total = set.treasureIds.length
          const obtainedCount = set.treasureIds.filter((id) => obtainedTreasureIds.includes(id)).length
          const look = SET_LOOK[index % SET_LOOK.length]
          return (
            <section key={set.id} className="treasure-set">
              <header>
                <span className={`tile tile--${look.tile}`}>
                  <UiIcon name={look.icon} size={44} />
                </span>
                <span className="treasure-set__main">
                  <h2>{tn(set.name)}</h2>
                  <span className="lobby-bar" aria-hidden="true">
                    <i style={{ width: `${total > 0 ? (obtainedCount / total) * 100 : 0}%` }} />
                  </span>
                  <span className="sheet__dim">
                    {grantedTreasureSetIds.includes(set.id) ? t('treasures.granted') : t('treasures.bonus')}: {bonusText(set.passiveBonus)}
                  </span>
                </span>
                <b>{`${obtainedCount}/${total}`}</b>
              </header>
              <ul className="treasures">
                {set.treasureIds.map((id, position) => {
                  const has = obtainedTreasureIds.includes(id)
                  return (
                    <li key={id} className={has ? undefined : 'treasure--missing'}>
                      <span>
                        <UiIcon name={ART[(position + index * 5) % ART.length]} size={40} />
                      </span>
                      {has ? (STAGE_OF.get(id) ?? id) : t('treasures.missing')}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
