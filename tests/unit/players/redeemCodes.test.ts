import { beforeEach, describe, expect, it } from 'vitest'
import { checkCode, hashCode, normalizeCode, REDEEM_CODES } from '../../../src/data/redeemCodes'
import { db, ensureDefaultProfile } from '../../../src/db'
import { useMetaStore } from '../../../src/state/useMetaStore'

const NOW = new Date(2026, 11, 5).getTime()

describe('specs/065 — códigos de regalo', () => {
  it('normaliza mayúsculas, espacios y guiones', () => {
    expect(normalizeCode(' gatos-2026 ')).toBe('GATOS2026')
  })

  it('ningún código está en claro y cada hash corresponde a su código', async () => {
    expect(await hashCode('gatos 2026')).toBe(REDEEM_CODES.find(({ id }) => id === 'gatos-2026')?.hash)
    expect(JSON.stringify(REDEEM_CODES)).not.toMatch(/GATOS2026|BIENVENIDA|MUNDOFELINO/)
  })

  it('distingue válido, no válido, ya canjeado y caducado', async () => {
    expect(await checkCode('mundofelino', [], NOW)).toMatchObject({ status: 'ok', code: { id: 'mundo-felino' } })
    expect(await checkCode('GATITO123', [], NOW)).toEqual({ status: 'invalid' })
    expect(await checkCode('ab', [], NOW)).toEqual({ status: 'invalid' })
    expect(await checkCode('MUNDOFELINO', ['mundo-felino'], NOW)).toEqual({ status: 'used' })
    expect(await checkCode('NAVIDAD2025', [], NOW)).toEqual({ status: 'expired' })
    expect(await checkCode('GATOS2026', [], new Date(2027, 0, 1).getTime())).toEqual({ status: 'expired' })
  })
})

describe('specs/065 — useMetaStore.redeemCode', () => {
  beforeEach(async () => {
    await db.delete()
    await db.open()
    await ensureDefaultProfile()
    await useMetaStore.getState().hydrate()
  })

  it('da los premios una vez y lo guarda al momento', async () => {
    const before = useMetaStore.getState()
    expect(await useMetaStore.getState().redeemCode('gatos-2026', NOW)).toMatchObject({ status: 'ok' })
    const after = useMetaStore.getState()
    expect(after.currency).toBe(before.currency + 5000)
    expect(after.npCurrency).toBe(before.npCurrency + 30)
    expect(after.gachaCurrency).toBe(before.gachaCurrency + 150)
    expect(after.battleItemInventory['speed-boost']).toBe((before.battleItemInventory['speed-boost'] ?? 0) + 2)

    expect(await useMetaStore.getState().redeemCode('GATOS2026', NOW)).toEqual({ status: 'used' })
    expect(useMetaStore.getState().currency).toBe(after.currency)

    await useMetaStore.getState().hydrate()
    const reloaded = useMetaStore.getState()
    expect(reloaded.redeemedCodeIds).toEqual(['gatos-2026'])
    expect(reloaded.currency).toBe(after.currency)
    expect(reloaded.battleItemInventory['speed-boost']).toBe(after.battleItemInventory['speed-boost'])
  })

  it('un código no válido no cambia nada', async () => {
    const before = useMetaStore.getState().currency
    expect(await useMetaStore.getState().redeemCode('NOEXISTE', NOW)).toEqual({ status: 'invalid' })
    expect(useMetaStore.getState().currency).toBe(before)
  })
})
