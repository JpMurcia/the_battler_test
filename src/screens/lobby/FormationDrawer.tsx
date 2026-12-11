import { useEquippedTeam } from '../../state/equippedTeam'
import { tn } from '../../i18n/content'
import { ChevronRight, Users } from 'lucide-react'
import { useState } from 'react'
import { CATS } from '../../data/cats'
import { getCompletedCombos } from '../../data/catCombos'
import { OTOTO_BUILDINGS, getConstructionRemainingMs } from '../../data/ototoCorps'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import type { PanelId } from '../../types/screen'
import { formatDuration } from '../shared/formatDuration'
import { UnitPortrait } from '../shared/UnitPortrait'
import { useNow } from '../shared/useNow'
import { drawerMemory } from './drawerMemory'

function WorkshopStatus() {
  const { t } = useTranslation()
  const construction = useMetaStore((state) => state.ototoConstruction)
  const buildings = useMetaStore((state) => state.ototoBuildings)
  const now = useNow()
  const definition = construction && OTOTO_BUILDINGS.find(({ id }) => id === construction.building)
  if (construction && definition) {
    const remainingMs = getConstructionRemainingMs(construction, definition, now)
    return <>{`${tn(definition.name)}: ${remainingMs > 0 ? formatDuration(remainingMs / 1000) : t('lobby.ready')}`}</>
  }
  return <>{`${Object.values(buildings).filter(Boolean).length}/${OTOTO_BUILDINGS.length}`}</>
}

export function FormationDrawer({ onOpen }: { onOpen: (id: PanelId) => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const teamIds = useEquippedTeam()
  const [isOpen, setIsOpen] = useState(() => drawerMemory.open ?? (window.innerWidth > 900 && window.innerHeight > 560))
  const toggle = () => {
    drawerMemory.open = !isOpen
    setIsOpen(!isOpen)
  }
  const combos = getCompletedCombos(teamIds)

  return (
    <aside className={`lobby-glass lobby-drawer${isOpen ? '' : ' lobby-drawer--shut'}`}>
      <button className="lobby-drawer__toggle" onClick={toggle} aria-expanded={isOpen} aria-controls="lobby-formation" aria-label={t('lobby.formation')}>
        <Users size={20} aria-hidden="true" />
        {isOpen && (
          <>
            <span>{t('lobby.formation')}</span>
            <ChevronRight size={18} aria-hidden="true" />
          </>
        )}
      </button>
      {isOpen && (
        <div id="lobby-formation" className="lobby-drawer__body">
          {teamIds.length === 0 ? (
            <p>{t('lobby.emptyTeam')}</p>
          ) : (
            <ul className="lobby-drawer__slots">
              {teamIds.map((catId) => {
                const name = tn(CATS.find((cat) => cat.id === catId)?.name) ?? catId
                return (
                  <li key={catId} title={name} aria-label={name}>
                    <UnitPortrait catId={catId} />
                  </li>
                )
              })}
            </ul>
          )}
          <p>
            <b>{text(brand.sections.combos)}</b> {combos.length > 0 ? combos.map((combo) => tn(combo.name)).join(', ') : t('lobby.noCombos')}
          </p>
          <p>
            <b>{t('lobby.workshop')}</b> <WorkshopStatus />
          </p>
          <button className="btn" onClick={() => onOpen('Equip')}>
            {t('lobby.editFormation')}
          </button>
        </div>
      )}
    </aside>
  )
}
