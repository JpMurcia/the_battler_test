import { Check, X } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { UiIcon, type UiIconName } from '../screens/lobby/UiIcon'
import { useBrand } from '../theme/useBrand'
import { resolveFirstSteps, shouldShowGuide, type FirstStepId, type GuideFacts } from './firstSteps'
import './tutorial.css'

const ICON: Record<FirstStepId, UiIconName> = { win: 'flag', upgrade: 'up', capsule: 'capsule' }

/** Lectura de los hechos que la guía necesita; selectores acotados, sin re-render por frame. */
function useGuideFacts(): GuideFacts {
  const tutorial = useMetaStore((state) => state.settings.tutorial)
  const completedLevelCount = useMetaStore((state) => state.completedLevelIds.length)
  const highestCatLevel = useMetaStore((state) => Object.values(state.ownedCats).reduce((max, cat) => Math.max(max, cat.level), 0))
  return { tutorial, completedLevelCount, highestCatLevel }
}

/** specs/058 (US3). Tarjeta del lobby: el primer paso pendiente con «Ir», el progreso y ocultar. */
export function FirstStepsCard({ onGo }: { onGo: (step: FirstStepId) => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const facts = useGuideFacts()
  const updateSettings = useMetaStore((state) => state.updateSettings)
  if (!shouldShowGuide(facts)) return null

  const steps = resolveFirstSteps(facts)
  const doneCount = steps.filter((step) => step.done).length
  const next = steps.find((step) => !step.done)
  const hide = () => updateSettings({ tutorial: { ...(facts.tutorial ?? { done: [] }), hidden: true } })
  const label = (id: FirstStepId) => t(`guide.step.${id}`).replace('{capsule}', text(brand.sections.capsule))

  return (
    <section className="lobby-glass first-steps" aria-labelledby="first-steps-title">
      <header className="first-steps__head">
        <h2 id="first-steps-title">{t('guide.heading')}</h2>
        <span className="first-steps__count">
          {doneCount}/{steps.length}
        </span>
        {next && (
          <button className="lobby-icon-button" onClick={hide} aria-label={t('guide.hide')} title={t('guide.hide')}>
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </header>
      <ol className="first-steps__dots" aria-hidden="true">
        {steps.map((step) => (
          <li key={step.id} className={step.done ? 'is-done' : step === next ? 'is-next' : ''} />
        ))}
      </ol>
      {next ? (
        <div className="first-steps__step">
          <UiIcon name={ICON[next.id]} size={40} />
          <p>
            <b>{label(next.id)}</b>
            <span>{t(`guide.step.${next.id}Hint`)}</span>
          </p>
          <button className="btn btn-primary" onClick={() => onGo(next.id)}>
            {t('guide.go')}
          </button>
        </div>
      ) : (
        <div className="first-steps__step">
          <Check size={28} aria-hidden="true" className="first-steps__check" />
          <p>
            <b>{t('guide.finished')}</b>
          </p>
          <button className="btn btn-primary" onClick={hide}>
            {t('guide.close')}
          </button>
        </div>
      )}
    </section>
  )
}
