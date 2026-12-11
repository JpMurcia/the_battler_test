import { ChevronRight } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { useEquippedTeam } from '../../state/equippedTeam'
import { MAX_TEAM_ROSTER_SIZE } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import type { PanelId } from '../../types/screen'
import { BattleItemSelector } from '../shared/BattleItemSelector'
import { UnitSlots } from '../shared/UnitSlots'
import { UiIcon } from './UiIcon'
import '../shared/sheets.css'
import '../shared/panels.css'

/** Preparación: formación, objetos y accesos a Equipar, Mejorar y el taller (dos toques desde el lobby, FR-002). */
export function PrepPanel({ onOpen }: { onOpen: (id: PanelId) => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const teamIds = useEquippedTeam()
  const links = [
    { id: 'Upgrade' as const, icon: 'up' as const, label: t('ui.upgrade'), hint: t('prep.upgradeHint') },
    { id: 'OtotoCorps' as const, icon: 'cannon' as const, label: text(brand.sections.workshop), hint: t('prep.workshopHint') },
  ]
  return (
    <div className="sheet">
      <h1>{t('lobby.prep')}</h1>
      <div className="sheet__body">
        <div className="boxes">
          <section className="box">
            <header>
              <UiIcon name="heroes" size={30} />
              <h2>{t('lobby.formation')}</h2>
              <b>
                {teamIds.length}/{MAX_TEAM_ROSTER_SIZE}
              </b>
            </header>
            <UnitSlots catIds={teamIds} size={MAX_TEAM_ROSTER_SIZE} />
            <button className="btn" onClick={() => onOpen('Equip')}>
              {t('ui.equip')}
            </button>
          </section>
          <div className="box-links">
            {links.map(({ id, icon, label, hint }) => (
              <button key={id} className="box box-link" onClick={() => onOpen(id)} aria-label={label} aria-describedby={`prep-${id}`}>
                <UiIcon name={icon} size={52} />
                <span>
                  <b>{label}</b>
                  <span className="sheet__dim" id={`prep-${id}`}>
                    {hint}
                  </span>
                </span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <BattleItemSelector />
      </div>
    </div>
  )
}
