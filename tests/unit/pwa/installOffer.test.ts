import { detectIos, getInstallOffer } from '../../../src/pwa/installOffer'

describe('getInstallOffer (specs/057 FR-006)', () => {
  it('no ofrece nada si ya está instalado', () => {
    expect(getInstallOffer({ installed: true, hasPrompt: true, isIos: true })).toBe('none')
  })

  it('ofrece el diálogo cuando el navegador lo da', () => {
    expect(getInstallOffer({ installed: false, hasPrompt: true, isIos: false })).toBe('prompt')
  })

  it('en iPhone enseña los pasos', () => {
    expect(getInstallOffer({ installed: false, hasPrompt: false, isIos: true })).toBe('ios-steps')
  })

  it('en un navegador sin soporte no enseña nada', () => {
    expect(getInstallOffer({ installed: false, hasPrompt: false, isIos: false })).toBe('none')
  })
})

describe('detectIos', () => {
  it('reconoce iPhone y iPad', () => {
    expect(detectIos({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1' })).toBe(true)
    expect(detectIos({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X)' })).toBe(true)
  })

  it('reconoce el iPad que se presenta como Mac táctil', () => {
    expect(detectIos({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5 })).toBe(true)
  })

  it('no confunde un Mac ni un Android', () => {
    expect(detectIos({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 0 })).toBe(false)
    expect(detectIos({ userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 8) Chrome/131.0' })).toBe(false)
  })
})
