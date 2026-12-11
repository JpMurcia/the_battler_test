import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { SettingsScreen } from '../../src/screens/SettingsScreen'
import { ThemeProvider } from '../../src/theme/ThemeContext'
import { useMetaStore } from '../../src/state/useMetaStore'

const noop = () => {}

beforeEach(() => {
  useMetaStore.setState({ settings: { musicVolume: 1, sfxVolume: 1, language: 'es' } })
})

describe('SettingsScreen', () => {
  it('no persiste cambios si se sale sin confirmar', () => {
    render(<SettingsScreen onNavigate={noop} />)

    fireEvent.change(screen.getByLabelText('Idioma'), { target: { value: 'en' } })
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }))

    expect(useMetaStore.getState().settings.language).toBe('es')
  })

  it('persiste cambios al confirmar con Aplicar/Guardar', () => {
    render(<SettingsScreen onNavigate={noop} />)

    fireEvent.change(screen.getByLabelText('Idioma'), { target: { value: 'en' } })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar/Guardar' }))

    expect(useMetaStore.getState().settings.language).toBe('en')
  })
})

describe('SettingsScreen — selector de tema (specs/046)', () => {
  const setup = () =>
    render(
      <ThemeProvider>
        <SettingsScreen onNavigate={noop} />
      </ThemeProvider>,
    )
  const active = () => document.documentElement.dataset.theme
  const radio = (name: string) => screen.getByRole('radio', { name })

  it('ofrece tres temas en un grupo con nombre y marca el predeterminado', () => {
    setup()
    expect(screen.getByRole('group', { name: 'Tema' })).toBeInTheDocument()
    expect(within(screen.getByRole('group', { name: 'Tema' })).getAllByRole('radio')).toHaveLength(3)
    expect(radio('Citadel Gold')).toBeChecked()
    expect(active()).toBe('citadel-gold')
  })

  it('previsualiza sin perder otros cambios ni guardar', () => {
    setup()
    fireEvent.change(screen.getByLabelText('Idioma'), { target: { value: 'fr' } })
    fireEvent.click(radio('Sky Anime'))
    expect(active()).toBe('sky-anime')
    expect(screen.getByLabelText('Idioma')).toHaveValue('fr')
    expect(useMetaStore.getState().settings.themeId).toBeUndefined()
  })

  it('Aplicar guarda el tema', () => {
    setup()
    fireEvent.click(radio('Comic Battle'))
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar/Guardar' }))
    expect(useMetaStore.getState().settings.themeId).toBe('comic-battle')
    expect(active()).toBe('comic-battle')
  })

  it('desmontar sin aplicar (Volver, cerrar, Escape) revierte', () => {
    const { rerender } = setup()
    fireEvent.click(radio('Comic Battle'))
    rerender(
      <ThemeProvider>
        <p />
      </ThemeProvider>,
    )
    expect(active()).toBe('citadel-gold')
  })

  it('un tema guardado desconocido usa el predeterminado', () => {
    useMetaStore.setState({ settings: { musicVolume: 1, sfxVolume: 1, language: 'es', themeId: 'roto' } })
    setup()
    expect(active()).toBe('citadel-gold')
    expect(radio('Citadel Gold')).toBeChecked()
  })
})
