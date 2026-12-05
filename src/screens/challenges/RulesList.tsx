import { describeRules, type StageRules } from '../../data/stageRules'
import { useTranslation } from '../../i18n/useTranslation'

/** specs/066. Reglas de una etapa, una por línea. */
export function RulesList({ rules, compact = false }: { rules: StageRules | undefined; compact?: boolean }) {
  const { t } = useTranslation()
  const lines = describeRules(rules)
  if (lines.length === 0) return null
  return (
    <ul className={`rules-list${compact ? ' rules-list--compact' : ''}`} aria-label={t('rule.heading')}>
      {lines.map(({ key, value }) => (
        <li key={key}>
          {t(key)}
          {value && <b> {value}</b>}
        </li>
      ))}
    </ul>
  )
}
