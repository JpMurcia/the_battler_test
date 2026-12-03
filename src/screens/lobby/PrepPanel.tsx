import { Hammer, Swords, Wrench } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { useBrand } from '../../theme/useBrand'
import type { PanelId } from '../../types/screen'

/** Preparación: agrupa Equipar, Mejorar y el taller (dos toques desde el lobby, FR-002). */
export function PrepPanel({ onOpen }: { onOpen: (id: PanelId) => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  return (
    <div className="lobby-panel">
      <h2>{t('lobby.prep')}</h2>
      <div className="lobby-prep">
        <button className="btn lobby-prep__button" onClick={() => onOpen('Equip')}>
          <Swords size={22} aria-hidden="true" />
          Equipar
        </button>
        <button className="btn lobby-prep__button" onClick={() => onOpen('Upgrade')}>
          <Wrench size={22} aria-hidden="true" />
          Mejorar
        </button>
        <button className="btn lobby-prep__button" onClick={() => onOpen('OtotoCorps')}>
          <Hammer size={22} aria-hidden="true" />
          {text(brand.sections.workshop)}
        </button>
      </div>
    </div>
  )
}
