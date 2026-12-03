import { render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { getCatPortrait } from '../../../src/game/cats/catPortrait'
import { UnitPortrait } from '../../../src/screens/shared/UnitPortrait'
import { useMetaStore } from '../../../src/state/useMetaStore'

const src = (node: React.ReactElement) => render(node).container.querySelector('img')?.getAttribute('src')

describe('UnitPortrait y las formas — specs/043 FR-011', () => {
  afterEach(() => useMetaStore.setState({ ownedCats: {} }))

  it('enseña la forma del jugador, salvo a los enemigos o si se pide otra', () => {
    useMetaStore.setState({ ownedCats: { 'cat-yunque': { level: 30, experienceInvested: 0, evolutionStage: 'True' } } })
    expect(src(<UnitPortrait catId="cat-yunque" />)).toBe(getCatPortrait('cat-yunque', 'True'))
    expect(src(<UnitPortrait catId="cat-yunque" role="enemy" />)).toBe(getCatPortrait('cat-yunque'))
    expect(src(<UnitPortrait catId="cat-yunque" form="Second" />)).toBe(getCatPortrait('cat-yunque', 'Second'))
  })

  it('sin la unidad enseña la base', () => {
    expect(src(<UnitPortrait catId="cat-yunque" />)).toBe(getCatPortrait('cat-yunque'))
  })
})
