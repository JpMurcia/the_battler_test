import { describe, expect, it } from 'vitest'
import { CATS } from '../../../src/data/cats'
import { getEquippedTeam } from '../../../src/state/equippedTeam'

describe('equipo que sale a la batalla', () => {
  const owned = CATS.slice(0, 12).map((cat) => cat.id)

  it('sin formación guardada, son tus gatos hasta 10 (lo que entra a la batalla)', () => {
    expect(getEquippedTeam(owned, [])).toEqual(owned.slice(0, 10))
  })

  it('con formación, solo los de la formación que tienes', () => {
    expect(getEquippedTeam(owned, [owned[3], owned[1], 'no-existe'])).toEqual([owned[1], owned[3]])
  })
})
