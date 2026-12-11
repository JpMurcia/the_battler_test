import { describe, expect, it } from 'vitest'
import { GACHA_BANNERS, GACHA_POOL } from '../../../src/data/gacha'
import { getCapsulePose, OPENING_SECONDS } from '../../../src/game/capsule/timeline'
import { featuredOf, mainCastOf, markNew, topRarity } from '../../../src/screens/capsule/capsuleModel'

const row = (catId: string, rarity: 'Raro' | 'Megarraro' = 'Raro') => ({ catId, rarity })

describe('cápsula (specs/049 US1)', () => {
  it('solo la primera copia de un gato ni poseído ni pendiente es nueva', () => {
    expect(markNew([row('a'), row('a'), row('b'), row('c')], ['b'], ['c'])).toEqual([true, false, false, false])
  })

  it('la apertura se tiñe de la mejor rareza', () => {
    expect(topRarity([row('a'), row('b', 'Megarraro'), row('c')])).toBe('Megarraro')
  })

  it('cada banner destaca solo gatos que puede dar', () => {
    for (const banner of GACHA_BANNERS) {
      const possible = banner.odds.flatMap(({ rarity }) => GACHA_POOL[rarity])
      const featured = featuredOf(banner)
      expect(featured.length).toBeGreaterThan(0)
      for (const { catId } of featured) expect(possible).toContain(catId)
    }
  })

  it('UBERFEST enseña solo megarraros y legendarios, y los legendarios en silueta', () => {
    const cast = mainCastOf(GACHA_BANNERS.find((banner) => banner.id === 'uberfest')!)
    expect(cast.length).toBe(GACHA_POOL.Megarraro.length + GACHA_POOL.Legendario.length)
    for (const entry of cast) {
      expect(['Megarraro', 'Legendario']).toContain(entry.rarity)
      expect(entry.secret).toBe(entry.rarity === 'Legendario')
    }
  })

  it('los demás banners enseñan solo sus principales', () => {
    for (const banner of GACHA_BANNERS.filter((candidate) => candidate.id !== 'uberfest')) {
      expect(mainCastOf(banner).map(({ catId }) => catId)).toEqual(featuredOf(banner).map(({ catId }) => catId))
    }
  })

  it('la apertura cabe en el tope y termina abierta, sin destellos repetidos', () => {
    expect(OPENING_SECONDS.single).toBeLessThanOrEqual(4)
    expect(OPENING_SECONDS.multi + 2.1).toBeLessThanOrEqual(8)
    const glows = Array.from({ length: 51 }, (_unused, i) => getCapsulePose(i / 50).glow)
    expect(glows.every((glow, i) => i === 0 || glow >= glows[i - 1])).toBe(true)
    expect(getCapsulePose(1)).toMatchObject({ open: 1, drop: 0 })
  })
})
