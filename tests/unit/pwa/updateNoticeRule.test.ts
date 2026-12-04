import { shouldShowUpdateNotice } from '../../../src/pwa/updateNoticeRule'

const ready = { updateReady: true, updateDismissed: false }

describe('shouldShowUpdateNotice (specs/057 FR-007)', () => {
  it('sin versión nueva no se ve', () => {
    expect(shouldShowUpdateNotice('MainMenu', { updateReady: false, updateDismissed: false })).toBe(false)
  })

  it('nunca durante una batalla', () => {
    expect(shouldShowUpdateNotice('Battle', ready)).toBe(false)
  })

  it('fuera de batalla sí, también en el resultado', () => {
    for (const screen of ['Result', 'MainMenu', 'Title', 'LevelSelect'] as const) expect(shouldShowUpdateNotice(screen, ready)).toBe(true)
  })

  it('tras «Luego» no vuelve a salir en la sesión', () => {
    expect(shouldShowUpdateNotice('MainMenu', { updateReady: true, updateDismissed: true })).toBe(false)
  })
})
