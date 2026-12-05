import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { CATS } from '../../data/cats'
import { tn } from '../../i18n/content'
import { useTranslation } from '../../i18n/useTranslation'
import { DEBUFF_RESISTANCE_OPTIONS, MAX_TALENT_POINTS, ORB_CLASSIFICATION_OPTIONS, getTalentPointCost, getTalentRefund, hasTalentPoints } from '../../data/talents'
import { PanelOverlay } from '../shared/PanelOverlay'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import './talents.css'

/** specs/036-talentos-orbes (US1). Sección visible solo para un gato elegible (Forma Verdadera + Megarraro/Legendario). */
export function TalentsSection({ catId }: { catId: string }) {
  const { brand, text } = useBrand()
  const { t } = useTranslation()
  const owned = useMetaStore((state) => state.ownedCats[catId])
  const npCurrency = useMetaStore((state) => state.npCurrency)
  const investDebuffResistanceTalent = useMetaStore((state) => state.investDebuffResistanceTalent)
  const investStatBoostTalent = useMetaStore((state) => state.investStatBoostTalent)
  const investOrbTalent = useMetaStore((state) => state.investOrbTalent)
  const [debuffChoice, setDebuffChoice] = useState(DEBUFF_RESISTANCE_OPTIONS[0])
  const [orbChoice, setOrbChoice] = useState(ORB_CLASSIFICATION_OPTIONS[0])
  // specs/059: reiniciar todos los talentos del gato, con confirmación.
  const resetTalents = useMetaStore((state) => state.resetTalents)
  const [confirmReset, setConfirmReset] = useState(false)
  const np = text(brand.currencies.np)
  const refund = getTalentRefund(owned?.talents)
  const catName = tn(CATS.find((cat) => cat.id === catId)?.name) ?? ''

  const debuffResistance = owned?.talents?.debuffResistance
  const debuffPoints = debuffResistance?.points ?? 0
  const debuffCost = getTalentPointCost(debuffPoints)
  const debuffMaxed = debuffPoints >= MAX_TALENT_POINTS

  const statBoost = owned?.talents?.statBoost ?? { hp: 0, damage: 0 }

  const orb = owned?.talents?.orb
  const orbPoints = orb?.points ?? 0
  const orbCost = getTalentPointCost(orbPoints)
  const orbMaxed = orbPoints >= MAX_TALENT_POINTS

  return (
    <div style={{ marginTop: 'var(--bc-space-4)' }}>
      <h3>{t('talent.title')}</h3>
      <span className="hud-chip">{text(brand.currencies.np)}: {npCurrency}</span>

      <ul className="list-card">
        <li className="list-card__row">
          <div className="list-card__main">
            <span className="list-card__title">{t('talent.debuffRes')}</span>
            <span className="list-card__meta">
              {debuffResistance ? `${t(`ability.${debuffResistance.effect}`)} — ${debuffPoints}/${MAX_TALENT_POINTS} ${t('talent.points')}` : `0/${MAX_TALENT_POINTS} ${t('talent.points')}`}
            </span>
          </div>
          {debuffPoints === 0 && (
            <select aria-label={t('talent.chooseDebuff')} value={debuffChoice} onChange={(event) => setDebuffChoice(event.target.value as typeof debuffChoice)}>
              {DEBUFF_RESISTANCE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(`ability.${option}`)}
                </option>
              ))}
            </select>
          )}
          <button
            data-sfx="upgrade"
            className="btn btn-primary"
            disabled={debuffMaxed || npCurrency < debuffCost}
            onClick={() => investDebuffResistanceTalent(catId, debuffResistance?.effect ?? debuffChoice)}
          >
            {t('talent.addPoint')} ({debuffCost} {text(brand.currencies.np)})
          </button>
        </li>
        <li className="list-card__row">
          <div className="list-card__main">
            <span className="list-card__title">{t('talent.hp')}</span>
            <span className="list-card__meta">{statBoost.hp}/{MAX_TALENT_POINTS} {t('talent.points')}</span>
          </div>
          <button
            data-sfx="upgrade"
            className="btn btn-primary"
            disabled={statBoost.hp >= MAX_TALENT_POINTS || npCurrency < getTalentPointCost(statBoost.hp)}
            onClick={() => investStatBoostTalent(catId, 'hp')}
          >
            {t('talent.addPoint')} ({getTalentPointCost(statBoost.hp)} {text(brand.currencies.np)})
          </button>
        </li>
        <li className="list-card__row">
          <div className="list-card__main">
            <span className="list-card__title">{t('talent.damage')}</span>
            <span className="list-card__meta">{statBoost.damage}/{MAX_TALENT_POINTS} {t('talent.points')}</span>
          </div>
          <button
            data-sfx="upgrade"
            className="btn btn-primary"
            disabled={statBoost.damage >= MAX_TALENT_POINTS || npCurrency < getTalentPointCost(statBoost.damage)}
            onClick={() => investStatBoostTalent(catId, 'damage')}
          >
            {t('talent.addPoint')} ({getTalentPointCost(statBoost.damage)} {text(brand.currencies.np)})
          </button>
        </li>
        <li className="list-card__row">
          <div className="list-card__main">
            <span className="list-card__title">{t('talent.orb')}</span>
            <span className="list-card__meta">{orb ? `${t(`trait.${orb.classification}`)} — ${orbPoints}/${MAX_TALENT_POINTS} ${t('talent.points')}` : `0/${MAX_TALENT_POINTS} ${t('talent.points')}`}</span>
          </div>
          {orbPoints === 0 && (
            <select aria-label={t('talent.chooseTrait')} value={orbChoice} onChange={(event) => setOrbChoice(event.target.value as typeof orbChoice)}>
              {ORB_CLASSIFICATION_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(`trait.${option}`)}
                </option>
              ))}
            </select>
          )}
          <button
            data-sfx="upgrade"
            className="btn btn-primary"
            disabled={orbMaxed || npCurrency < orbCost}
            onClick={() => investOrbTalent(catId, orb?.classification ?? orbChoice)}
          >
            {t('talent.addPoint')} ({orbCost} {text(brand.currencies.np)})
          </button>
        </li>
      </ul>

      <div className="talent-reset">
        <button className="btn" disabled={!hasTalentPoints(owned?.talents)} onClick={() => setConfirmReset(true)}>
          <RotateCcw size={16} aria-hidden="true" /> {t('talent.reset')}
        </button>
        <span className="list-card__meta">{t('talent.resetHint')}</span>
      </div>
      {confirmReset && (
        <PanelOverlay labelledBy={t('talent.resetTitle')} onClose={() => setConfirmReset(false)} compact>
          <div className="sheet talent-reset__confirm">
            <h2 className="sheet__title">{t('talent.resetTitle')}</h2>
            <p>{t('talent.resetBody').replace('{cat}', catName).replace('{amount}', `${refund} ${np}`)}</p>
            <div className="talent-reset__row">
              <button className="btn" autoFocus onClick={() => setConfirmReset(false)}>
                {t('ui.cancel')}
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  resetTalents(catId)
                  setConfirmReset(false)
                }}
              >
                {t('talent.resetConfirm')}
              </button>
            </div>
          </div>
        </PanelOverlay>
      )}
    </div>
  )
}
