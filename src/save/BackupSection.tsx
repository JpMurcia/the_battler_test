import { Download, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from '../i18n/useTranslation'
import type { TranslationKey } from '../i18n/translations'
import { isNativeApp } from '../native/nativeApp'
import { PanelOverlay } from '../screens/shared/PanelOverlay'
import { useMetaStore } from '../state/useMetaStore'
import { downloadSave, exportSave, importSave, parseSave, type SaveFile } from './backup'
import './save.css'

interface Notice {
  key: TranslationKey
  tone: 'ok' | 'error'
}

/** specs/058 (US1). Ajustes › «Partida»: guardar la copia y cargarla con confirmación. `onLoaded` cierra Ajustes,
 * cuya `draft` ya no corresponde a la partida cargada. */
export function BackupSection({ onLoaded }: { onLoaded: () => void }) {
  const { t, locale } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<SaveFile | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [busy, setBusy] = useState(false)

  const save = async () => {
    try {
      const saved = await downloadSave(await exportSave())
      setNotice(saved ? { key: isNativeApp() ? 'save.exportedApp' : 'save.exported', tone: 'ok' } : null)
    } catch (error) {
      console.error('[specs/058] no se pudo exportar', error)
      setNotice({ key: 'save.exportFailed', tone: 'error' })
    }
  }

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // elegir el mismo archivo otra vez vuelve a avisar
    if (!file) return
    setNotice(null)
    const parsed = parseSave(await file.text())
    if (parsed.ok) setPending(parsed.save)
    else setNotice({ key: `save.error.${parsed.reason}`, tone: 'error' })
  }

  const load = async () => {
    if (!pending) return
    setBusy(true)
    try {
      await importSave(pending)
      await useMetaStore.getState().hydrate()
      setPending(null)
      onLoaded()
    } catch (error) {
      console.error('[specs/058] no se pudo importar', error)
      setPending(null)
      setNotice({ key: 'save.error.failed', tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const date = pending ? new Date(pending.exportedAt).toLocaleString(locale, { dateStyle: 'long', timeStyle: 'short' }) : ''

  return (
    <fieldset className="box save-section">
      <legend>{t('save.heading')}</legend>
      <p>{t(isNativeApp() ? 'save.hintApp' : 'save.hint')}</p>
      <div className="save-section__row">
        <button type="button" className="btn" onClick={save}>
          <Download size={16} aria-hidden="true" /> {t('save.export')}
        </button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
          <Upload size={16} aria-hidden="true" /> {t('save.import')}
        </button>
        <input ref={fileRef} type="file" accept={isNativeApp() ? undefined : 'application/json,.json'} hidden onChange={choose} data-testid="save-file" />
      </div>
      {notice && (
        <p role={notice.tone === 'error' ? 'alert' : 'status'} className={`save-section__notice save-section__notice--${notice.tone}`}>
          {t(notice.key)}
        </p>
      )}
      {pending && (
        <PanelOverlay labelledBy={t('save.confirmTitle')} onClose={() => !busy && setPending(null)} compact>
          <div className="sheet save-confirm">
            <h2 className="sheet__title">{t('save.confirmTitle')}</h2>
            <p>{t('save.confirmBody').replace('{date}', date)}</p>
            <div className="save-section__row">
              <button className="btn" autoFocus disabled={busy} onClick={() => setPending(null)}>
                {t('ui.cancel')}
              </button>
              <button className="btn btn-danger" disabled={busy} onClick={load}>
                {t('save.confirm')}
              </button>
            </div>
          </div>
        </PanelOverlay>
      )}
    </fieldset>
  )
}
