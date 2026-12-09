import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { cannonEffectValue, cannonPowerOf } from '../../../src/data/cannonPowers'
import { PausePanel } from '../../../src/screens/battle/PausePanel'
import { useGameStore } from '../../../src/state/useGameStore'
import { useMetaStore } from '../../../src/state/useMetaStore'

beforeEach(() => {
  useMetaStore.setState({ ototoBuildings: {}, settings: { musicVolume: 1, sfxVolume: 1, language: 'es', tutorial: { done: [], battleTipsSeen: true } } })
})

describe('specs/077 — poderes del cañón', () => {
  it('sin cabeza es la Descarga; con cabeza, su efecto', () => {
    expect(cannonPowerOf(undefined).id).toBe('base')
    expect(cannonPowerOf('Freeze').id).toBe('Freeze')
    expect(cannonEffectValue(undefined)).toBeUndefined()
    expect(cannonEffectValue('Knockback')).toBe('40')
    expect(cannonEffectValue('Slow')).toMatch(/s$/)
  })

  it('la pausa muestra el poder equipado y sus cifras', () => {
    useMetaStore.setState({ ototoBuildings: { cannonHead: 'Curse' } })
    useGameStore.setState({ paused: true })
    render(<PausePanel onLeave={() => {}} />)
    expect(screen.getByText('Maldecir')).toBeInTheDocument()
    expect(screen.getByText(/Daño 50/)).toBeInTheDocument()
  })

  it('abandonar abre la confirmación y Seguir jugando vuelve', () => {
    useGameStore.setState({ paused: true })
    render(<PausePanel onLeave={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /^Abandonar/ }))
    expect(screen.getByText('¿Salir al mapa?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Seguir jugando/ }))
    expect(screen.queryByText('¿Salir al mapa?')).toBeNull()
  })
})
