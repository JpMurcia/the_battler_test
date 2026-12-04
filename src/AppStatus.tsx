import { Component, type ReactNode } from 'react'
import { audio } from './audio/audioEngine'
import { translate, translations, type Locale, type TranslationKey } from './i18n/translations'
import { useMetaStore } from './state/useMetaStore'

const LOCALES: Locale[] = ['es', 'en', 'zh', 'fr']

/** specs/054 (FR-001). Idioma elegido si la partida ya cargó; si no, el del navegador. */
function statusLocale(): Locale {
  const { isHydrated, settings } = useMetaStore.getState()
  const wanted = isHydrated ? settings.language : (globalThis.navigator?.language ?? 'es').slice(0, 2)
  return (LOCALES as string[]).includes(wanted) ? (wanted as Locale) : 'es'
}

const say = (key: TranslationKey) => translate(translations, key, statusLocale())

interface StatusScreenProps {
  title: TranslationKey
  hint?: TranslationKey
  action?: { label: TranslationKey; run: () => void }
}

/** Pantalla mínima para cargar, fallar la carga o recuperarse de un error; no depende de la escena ni del lobby. */
export function StatusScreen({ title, hint, action }: StatusScreenProps) {
  return (
    <main className="screen app-status" role={action ? 'alert' : 'status'}>
      <div className="app-status__card">
        <h1>{say(title)}</h1>
        {hint && <p>{say(hint)}</p>}
        {action && (
          <button className="btn btn-primary" onClick={action.run} autoFocus>
            {say(action.label)}
          </button>
        )}
      </div>
    </main>
  )
}

/** specs/054 (FR-001). Un error de render deja una pantalla de recuperación en vez de una página en blanco. */
export class AppErrorBoundary extends Component<{ children: ReactNode; onReset: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('[specs/054] error de render', error)
    // specs/055: la pantalla de recuperación no tiene música ni efectos.
    audio.setMusic(null)
    audio.stopSfx()
  }

  render() {
    if (!this.state.failed) return this.props.children
    const reset = () => {
      this.props.onReset()
      this.setState({ failed: false })
      audio.setMusic('lobby')
    }
    return <StatusScreen title="app.crash" hint="app.crashHint" action={{ label: 'app.toTitle', run: reset }} />
  }
}
