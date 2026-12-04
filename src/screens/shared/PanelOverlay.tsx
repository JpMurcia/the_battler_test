import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { useBackHandler } from '../../navigation/backStack'
import { usePanelSound } from '../../audio/usePanelSound'

interface PanelOverlayProps {
  /** Nombre accesible del panel, anunciado al abrir (FR-014) — aplicado vía `aria-label`, sin depender
   * de un `id` en el contenido envuelto (specs/026-navegacion-hub-mockup, no toca las 7 pantallas existentes). */
  labelledBy: string
  /** Se invoca al pulsar el control de cierre o Escape. El caller decide qué significa cerrar (pop del stack). */
  onClose: () => void
  children: ReactNode
  /** specs/048: ocupa toda la pantalla, fuera del panel que lo abre. */
  full?: boolean
  /** specs/049: diálogo del tamaño de su contenido, sobre toda la pantalla. */
  compact?: boolean
  /** specs/052: hoja ancha del tamaño de su contenido. */
  wide?: boolean
  /** specs/052: página completa; el cierre es la flecha de volver. */
  page?: boolean
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** specs/026-navegacion-hub-mockup (contracts/panel-shell.md). Contenedor de overlay reutilizable: fondo
 * oscurecido sobre la vista de base, focus trap y devolución de foco al cerrar — sin lógica de negocio. */
export function PanelOverlay({ labelledBy, onClose, children, full = false, compact = false, wide = false, page = false }: PanelOverlayProps) {
  const { t } = useTranslation()
  const sheetRef = useRef<HTMLDivElement>(null)
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)
  useBackHandler(onClose)
  usePanelSound()

  useEffect(() => {
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null
    sheetRef.current?.focus()
    const previouslyFocused = previouslyFocusedRef.current
    return () => {
      previouslyFocused?.focus?.()
    }
  }, [])

  // Si el control enfocado se desactiva, el foco cae en `body` y el diálogo ya no recibe teclas: se recupera aquí.
  useEffect(() => {
    const recover = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.target !== document.body || (event.key !== 'Escape' && event.key !== 'Tab')) return
      const dialogs = document.querySelectorAll('[role="dialog"]')
      if (dialogs[dialogs.length - 1] !== sheetRef.current) return
      event.preventDefault() // los diálogos de debajo no deben atender la misma tecla
      if (event.key === 'Escape') onClose()
      else sheetRef.current?.focus()
    }
    document.addEventListener('keydown', recover)
    return () => document.removeEventListener('keydown', recover)
  }, [onClose])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Un diálogo abierto desde otro (también por portal) no debe cerrar ni mover el foco del exterior.
    if (event.key === 'Escape' || event.key === 'Tab') event.stopPropagation()
    if (event.key === 'Escape') {
      onClose()
      return
    }
    if (event.key !== 'Tab' || !sheetRef.current) return

    const focusable = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    if (focusable.length === 0) {
      event.preventDefault()
      sheetRef.current.focus()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const fullSize = full || page
  const sheet = compact || wide
  const overlay = (
    <div className={`panel-overlay${fullSize ? ' panel-overlay--full' : ''}${page ? ' panel-overlay--page' : ''}${sheet ? ' panel-overlay--compact' : ''}${wide ? ' panel-overlay--wide' : ''}`}>
      <div
        ref={sheetRef}
        className="panel-overlay__sheet"
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <div className="panel-overlay__header">
          <button className="panel-overlay__close" onClick={onClose} aria-label={`${t('ui.close')} ${labelledBy}`}>
            {page ? <ChevronLeft size={24} aria-hidden="true" /> : '✕'}
          </button>
        </div>
        <div className="panel-overlay__body">{children}</div>
      </div>
    </div>
  )
  return fullSize || sheet ? createPortal(overlay, document.body) : overlay
}
