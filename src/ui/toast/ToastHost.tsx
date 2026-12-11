import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { useToastStore, type ToastKind } from './toast'
import './toast.css'

const ICONS: Record<ToastKind, typeof Info> = { info: Info, success: CheckCircle2, warning: TriangleAlert }

/**
 * specs/082 (FR-008): el único sitio donde se pintan los avisos. La región `status` existe siempre, así el lector
 * de pantalla anuncia cada aviso sin mover el foco.
 */
export function ToastHost({ inBattle = false }: { inBattle?: boolean }) {
  const { t } = useTranslation()
  const visible = useToastStore((state) => state.visible)
  const dismiss = useToastStore((state) => state.dismiss)
  return (
    <div className={`toast-host${inBattle ? ' toast-host--battle' : ''}`} role="status" aria-live="polite">
      {visible.map(({ id, kind, text }) => {
        const Icon = ICONS[kind]
        return (
          <div key={id} className={`toast toast--${kind}`}>
            <Icon size={18} aria-hidden="true" />
            <span className="toast__text">{text}</span>
            <button type="button" className="toast__close" data-sfx="none" aria-label={t('ui.close')} onClick={() => dismiss(id)}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
