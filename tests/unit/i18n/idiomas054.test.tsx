import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CATS } from '../../../src/data/cats'
import { LEVELS } from '../../../src/data/levels'
import { localizeContent } from '../../../src/i18n/content'
import { describeAbility } from '../../../src/screens/shared/abilityLabels'
import { PrepPanel } from '../../../src/screens/lobby/PrepPanel'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { ACTIVE_BRAND, fillBrand } from '../../../src/theme/brandConfig'

const setLanguage = (language: string) => useMetaStore.setState((state) => ({ settings: { ...state.settings, language } }))
afterEach(() => setLanguage('es'))

describe('Idiomas (specs/054)', () => {
  it('todos los gatos, enemigos y etapas tienen nombre en inglés, chino y francés', () => {
    const names = [...CATS.map((cat) => cat.name), ...LEVELS.map((level) => level.name)]
    for (const locale of ['en', 'zh', 'fr'] as const) {
      const missing = names.filter((name) => localizeContent(name, locale) === name)
      expect(missing, locale).toEqual([])
    }
  })

  it('el español queda tal cual y un texto desconocido no cambia', () => {
    expect(localizeContent('Gato Básico', 'es')).toBe('Gato Básico')
    expect(localizeContent('texto sin entrada', 'en')).toBe('texto sin entrada')
    expect(localizeContent('Gato Muro (Semilla)', 'en')).toBe('Wall Cat (Seed)')
  })

  it('las habilidades se describen en el idioma pedido', () => {
    expect(describeAbility({ kind: 'Dodge', chance: 0.2 } as never, 'en')).toBe('Dodge (20%)')
    expect(describeAbility({ kind: 'Dodge', chance: 0.2 } as never, 'es')).toBe('Esquivar (20%)')
  })

  it('un nombre de marca suelto se traduce con la marca', () => {
    const resolve = (text: { es: string; en?: string }) => text.en ?? text.es
    expect(fillBrand(ACTIVE_BRAND.sections.capsule.es, ACTIVE_BRAND, resolve)).toBe('Cat Capsule')
  })

  it('los botones fijos siguen el idioma elegido', () => {
    setLanguage('en')
    render(<PrepPanel onOpen={() => {}} />)
    expect(screen.getByRole('button', { name: /Equip/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Upgrade/ })).toBeInTheDocument()
  })
})
