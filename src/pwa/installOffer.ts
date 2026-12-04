/** specs/057 (FR-006, data-model.md § InstallOffer). Qué ofrece Ajustes para instalar el juego. */
export type InstallOffer = 'prompt' | 'ios-steps' | 'none'

export function getInstallOffer({ installed, hasPrompt, isIos }: { installed: boolean; hasPrompt: boolean; isIos: boolean }): InstallOffer {
  if (installed) return 'none'
  if (hasPrompt) return 'prompt'
  if (isIos) return 'ios-steps'
  return 'none'
}

export interface NavigatorLike {
  userAgent: string
  platform?: string
  maxTouchPoints?: number
}

/** iPhone, iPad o iPod, incluido el iPad que se presenta como Mac táctil. */
export function detectIos(nav: NavigatorLike): boolean {
  if (/iPad|iPhone|iPod/.test(nav.userAgent)) return true
  return nav.platform === 'MacIntel' && (nav.maxTouchPoints ?? 0) > 1
}
