import { beforeEach, describe, expect, it } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { backupFileName, exportSave, importSave, parseSave, SAVE_FORMAT, serializeSave } from '../../../src/save/backup'

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
  await ensureDefaultProfile()
})

describe('specs/058 — copia de seguridad', () => {
  it('ida y vuelta: la partida queda exactamente como en la copia', async () => {
    await db.playerProfile.update(1, { currency: 4321, highestUnlockedLevelIndex: 7 })
    await db.levelProgress.put({ levelId: 'nivel-1', isCompleted: true, completedAtTimestamp: 1 })
    await db.gachaStorage.add({ catId: 'cat-recluta', rarity: 'Raro' })
    const text = serializeSave(await exportSave(Date.UTC(2026, 11, 4)))

    await db.playerProfile.update(1, { currency: 0 })
    await db.levelProgress.clear()
    await db.missions.put({ id: 1, resetDateKey: '2026-12-04', progress: {}, claimedMissionIds: ['x'] })

    const parsed = parseSave(text)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    await importSave(parsed.save)

    expect((await db.playerProfile.get(1))?.currency).toBe(4321)
    expect(await db.levelProgress.toArray()).toEqual([{ levelId: 'nivel-1', isCompleted: true, completedAtTimestamp: 1 }])
    expect(await db.gachaStorage.toArray()).toEqual([expect.objectContaining({ catId: 'cat-recluta' })])
    // La copia se hizo sin fila de misiones: no queda la que se escribió después.
    expect(await db.missions.get(1)).toBeUndefined()
  })

  it('incluye todas las tablas y la versión del esquema', async () => {
    const save = await exportSave()
    expect(save.format).toBe(SAVE_FORMAT)
    expect(save.dbVersion).toBe(db.verno)
    expect(Object.keys(save.tables).sort()).toEqual(db.tables.map((table) => table.name).sort())
  })

  it('rechaza un archivo que no es una copia', () => {
    expect(parseSave('no es json')).toEqual({ ok: false, reason: 'notSave' })
    expect(parseSave('{"hola":1}')).toEqual({ ok: false, reason: 'notSave' })
  })

  it('rechaza una copia de una versión más nueva del juego', async () => {
    const save = await exportSave()
    expect(parseSave(JSON.stringify({ ...save, dbVersion: db.verno + 1 }))).toEqual({ ok: false, reason: 'newer' })
  })

  it('rechaza una copia dañada: tabla desconocida, filas que no son objetos o sin perfil', async () => {
    const save = await exportSave()
    expect(parseSave(JSON.stringify({ ...save, tables: { ...save.tables, rara: [] } }))).toEqual({ ok: false, reason: 'damaged' })
    expect(parseSave(JSON.stringify({ ...save, tables: { ...save.tables, ownedCats: [1, 2] } }))).toEqual({ ok: false, reason: 'damaged' })
    expect(parseSave(JSON.stringify({ ...save, tables: { ...save.tables, playerProfile: [] } }))).toEqual({ ok: false, reason: 'damaged' })
  })

  it('acepta una copia antigua sin las tablas nuevas', async () => {
    const save = await exportSave()
    const { ototoCorps: _ototo, gamatoto: _gamatoto, ...older } = save.tables
    const parsed = parseSave(JSON.stringify({ ...save, dbVersion: 13, tables: older }))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    await importSave(parsed.save)
    expect(await db.ototoCorps.count()).toBe(0)
    expect(await db.playerProfile.count()).toBe(1)
  })

  it('nombra el archivo con la fecha local', () => {
    expect(backupFileName(new Date(2026, 0, 5, 12).getTime())).toBe('battle-cats-partida-2026-01-05.json')
  })
})
