import { tn } from '../i18n/content'
import { Check, Info } from 'lucide-react'
import { useState } from 'react'
import { CATS } from '../data/cats'
import { CAT_COMBOS, getComboMemberStatus, getCompletedCombos } from '../data/catCombos'
import { EMPTY_CAT_FILTER, matchesCatFilter, type CatFilterState } from '../data/catFilter'
import { useTranslation } from '../i18n/useTranslation'
import { formatCatLevel, MAX_TEAM_ROSTER_SIZE, useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import { RarityBadge } from './heroes/heroIcons'
import { UiIcon } from './lobby/UiIcon'
import { BattleItemSelector } from './shared/BattleItemSelector'
import { CatFilterControls } from './shared/CatFilterControls'
import { ThemedBackdrop } from './shared/ThemedBackdrop'
import { UnitDetailPanel } from './shared/UnitDetailPanel'
import { UnitPortrait } from './shared/UnitPortrait'
import { catOf, rarityStyle, UnitSlots } from './shared/UnitSlots'
import './heroes/heroes.css'
import './shared/sheets.css'
import './shared/panels.css'

/** specs/025-cat-combos (FR-006/FR-007). Consulta contra `selectedIds` local, no `activeTeamCatIds` persistido
 * (research.md Decisión 5) — así se actualiza en el mismo render que un checkbox, sin depender de guardar. */
function CatComboSection({ ownedCatIds, selectedIds }: { ownedCatIds: string[]; selectedIds: string[] }) {
  const { brand, text } = useBrand()
  const { t } = useTranslation()
  const completedComboIds = new Set(getCompletedCombos(selectedIds).map((combo) => combo.id))

  return (
    <section className="box">
      <header>
        <UiIcon name="prep" size={30} />
        <h2>{text(brand.sections.combos)}</h2>
        <b>
          {completedComboIds.size}/{CAT_COMBOS.length}
        </b>
      </header>
      <ul className="combos">
        {CAT_COMBOS.map((combo) => {
          const isComplete = completedComboIds.has(combo.id)
          return (
            <li key={combo.id} className={isComplete ? 'combo--on' : undefined}>
              <p>
                <strong>{tn(combo.name)}</strong> <span className={isComplete ? 'chip-ok' : 'chip-off'}>{isComplete ? t('team.complete') : t('team.incomplete')}</span>
              </p>
              <ul>
                {getComboMemberStatus(combo, ownedCatIds, selectedIds).map((member) => {
                  const label = !member.owned ? t('team.notOwned') : member.selected ? t('team.inTeam') : t('team.notInTeam')
                  return (
                    <li key={member.catId}>
                      <span className={`slot${member.selected ? '' : ' slot--dim'}`} style={rarityStyle(member.catId)} aria-hidden="true">
                        <UnitPortrait catId={member.catId} role="ally" />
                      </span>
                      <span>{`${tn(catOf(member.catId)?.name) ?? member.catId} — ${label}`}</span>
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function TeamScreen() {
  const { t } = useTranslation()
  const { rarity } = useBrand()
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const activeTeamCatIds = useMetaStore((state) => state.activeTeamCatIds)
  const setActiveTeam = useMetaStore((state) => state.setActiveTeam)

  const [selectedIds, setSelectedIds] = useState<string[]>(
    activeTeamCatIds.length > 0 ? activeTeamCatIds : Object.keys(ownedCats),
  )
  // specs/030-filtro-detalle-unidad (US1/US2): estado de UI puramente de sesión, no persistido.
  const [filter, setFilter] = useState<CatFilterState>(EMPTY_CAT_FILTER)
  const [sortByLevel, setSortByLevel] = useState(false)
  const [detailCatId, setDetailCatId] = useState<string | null>(null)

  const toggleCat = (catId: string) => {
    setSelectedIds((current) =>
      current.includes(catId) ? current.filter((id) => id !== catId) : [...current, catId],
    )
  }

  /** specs/048: la ficha guarda el equipo al momento; la selección sin confirmar la refleja. */
  const syncSelection = (catId: string, inTeam: boolean) => {
    setSelectedIds((current) => (inTeam ? [...current.filter((id) => id !== catId), catId].slice(-MAX_TEAM_ROSTER_SIZE) : current.filter((id) => id !== catId)))
  }

  const visibleCats = CATS.filter((cat) => cat.id in ownedCats && matchesCatFilter(cat, filter))
  if (sortByLevel) visibleCats.sort((a, b) => ownedCats[a.id].level - ownedCats[b.id].level)

  const isSaved = selectedIds.length === activeTeamCatIds.length && selectedIds.every((id) => activeTeamCatIds.includes(id))

  return (
    <main className="page">
      <ThemedBackdrop id="ciudadela" />
      <header className="page__head">
        <h1>{t('panel.team')}</h1>
        <p className="page__note lobby-glass" role="status">
          {selectedIds.length}/{MAX_TEAM_ROSTER_SIZE} · {t(isSaved ? 'team.saved' : 'team.unsaved')}
        </p>
        <button className="btn btn-primary" disabled={selectedIds.length === 0} onClick={() => setActiveTeam(selectedIds)}>
          {t('team.confirm')}
        </button>
      </header>
      <div className="page__body">
        <section className="box">
          <header>
            <UiIcon name="heroes" size={30} />
            <h2>{t('lobby.formation')}</h2>
          </header>
          <UnitSlots catIds={selectedIds} size={MAX_TEAM_ROSTER_SIZE} onPick={toggleCat} pickLabel={t('team.remove')} />
        </section>
        <div className="boxes">
          <CatComboSection ownedCatIds={Object.keys(ownedCats)} selectedIds={selectedIds} />
          <BattleItemSelector />
        </div>
        <CatFilterControls filter={filter} onChange={setFilter} sortByLevel={sortByLevel} onToggleSort={() => setSortByLevel((v) => !v)} />
        <ul className="picks">
          {visibleCats.map((cat) => {
            const checked = selectedIds.includes(cat.id)
            // specs/022-datos-semilla-flujo-navegacion (FR-008): equipo equipable de hasta 10 (no confundir con
            // MAX_ACTIVE_TEAM_SIZE, tope de 6 de la grilla de despliegue en batalla, specs/023).
            const full = !checked && selectedIds.length >= MAX_TEAM_ROSTER_SIZE
            return (
              <li key={cat.id} className={`pick${full ? ' pick--off' : ''}`} style={rarityStyle(cat.id)}>
                <label className="hero-card">
                  <input className="sr-only" type="checkbox" aria-label={tn(cat.name)} checked={checked} disabled={full} onChange={() => toggleCat(cat.id)} />
                  <span className="hero-card__art">
                    <UnitPortrait catId={cat.id} role="ally" />
                  </span>
                  <span className="hero-card__plate">
                    <strong>{tn(cat.name)}</strong>
                  </span>
                </label>
                <span className="hero-card__level">
                  {t('heroes.level')} {formatCatLevel(ownedCats[cat.id])}
                </span>
                {checked && <Check className="pick__check" size={20} aria-hidden="true" />}
                {cat.rarity && (
                  <span className="pick__rarity" title={rarity(cat.rarity)}>
                    <RarityBadge rarity={cat.rarity} />
                  </span>
                )}
                <button className="pick__info" aria-label={`${t('team.details')} ${tn(cat.name)}`} onClick={() => setDetailCatId(cat.id)}>
                  <Info size={18} aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
        {detailCatId && <UnitDetailPanel catId={detailCatId} onClose={() => setDetailCatId(null)} onTeamChange={syncSelection} />}
      </div>
    </main>
  )
}
