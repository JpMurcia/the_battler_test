import { translateNow } from '../../i18n/useTranslation'
import { toast } from './toast'

/** specs/082 (FR-009): «Recibido: …» tras reclamar. `reward` ya viene traducido por la pantalla que reclama. */
export function toastReward(reward: string): void {
  toast.show({ kind: 'success', text: translateNow('toast.reward').replace('{reward}', reward) })
}
