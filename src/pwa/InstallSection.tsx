import { Download } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'
import { detectIos, getInstallOffer } from './installOffer'
import { usePwaStore } from './pwaStore'
import './pwa.css'

/**
 * specs/057 (FR-006, contracts/ui.md). Ajustes › «Instalar juego»: el diálogo del navegador si lo ofrece, los pasos en
 * iPhone o nada si ya está instalado o el navegador no lo permite.
 */
export function InstallSection() {
  const { t } = useTranslation()
  const installPrompt = usePwaStore((state) => state.installPrompt)
  const installed = usePwaStore((state) => state.installed)
  const offer = getInstallOffer({ installed, hasPrompt: installPrompt !== null, isIos: detectIos(navigator) })
  if (offer === 'none') return null

  const install = async () => {
    if (!installPrompt) return
    try {
      await installPrompt.prompt()
      await installPrompt.userChoice
    } finally {
      // El evento solo sirve una vez; si lo rechaza, el navegador volverá a ofrecerlo más adelante.
      usePwaStore.getState().setInstallPrompt(null)
    }
  }

  return (
    <fieldset className="box install-section">
      <legend>{t('pwa.install.heading')}</legend>
      <p>{t('pwa.install.hint')}</p>
      {offer === 'prompt' ? (
        <button type="button" className="btn btn-primary" onClick={install}>
          <Download size={16} aria-hidden="true" /> {t('pwa.install.button')}
        </button>
      ) : (
        <ol>
          <li>{t('pwa.install.iosShare')}</li>
          <li>{t('pwa.install.iosAdd')}</li>
          <li>{t('pwa.install.iosConfirm')}</li>
        </ol>
      )}
    </fieldset>
  )
}
