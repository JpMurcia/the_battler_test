import { beforeEach, describe, expect, it, vi } from 'vitest'

const native = vi.hoisted(() => ({
  isNative: true,
  back: undefined as undefined | (() => void),
  minimizeApp: vi.fn(),
  writeFile: vi.fn(async () => ({ uri: 'file:///cache/copia.json' })),
  share: vi.fn(async () => ({})),
  stack: 0,
}))

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => native.isNative } }))
vi.mock('@capacitor/app', () => ({ App: { addListener: async (_: string, fn: () => void) => void (native.back = fn), minimizeApp: native.minimizeApp } }))
vi.mock('@capacitor/filesystem', () => ({ Directory: { Cache: 'CACHE' }, Encoding: { UTF8: 'utf8' }, Filesystem: { writeFile: native.writeFile } }))
vi.mock('@capacitor/share', () => ({ Share: { share: native.share } }))
vi.mock('../../../src/navigation/backStack', () => ({ backStackSize: () => native.stack }))

const { listenAndroidBack } = await import('../../../src/native/nativeApp')
const { shareTextFile } = await import('../../../src/native/shareFile')
const { downloadSave } = await import('../../../src/save/backup')

beforeEach(() => vi.clearAllMocks())

describe('specs/079 — app de Android', () => {
  it('Atrás cierra lo abierto y, sin nada abierto, manda la app al fondo', async () => {
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})
    await listenAndroidBack()
    native.stack = 1
    native.back!()
    expect(back).toHaveBeenCalledOnce()
    expect(native.minimizeApp).not.toHaveBeenCalled()
    native.stack = 0
    native.back!()
    expect(native.minimizeApp).toHaveBeenCalledOnce()
    back.mockRestore()
  })

  it('la copia de la partida se comparte como archivo', async () => {
    const saved = await downloadSave({ format: 'battle-cats-web-save', version: 1, dbVersion: 1, exportedAt: new Date(2026, 11, 10).getTime(), tables: {} })
    expect(saved).toBe(true)
    expect(native.writeFile).toHaveBeenCalledWith(expect.objectContaining({ path: 'battle-cats-partida-2026-12-10.json' }))
    expect(native.share).toHaveBeenCalledWith({ files: ['file:///cache/copia.json'] })
  })

  it('cerrar el menú de compartir no es un fallo; otro error sí', async () => {
    native.share.mockRejectedValueOnce(new Error('Share canceled'))
    await expect(shareTextFile('a.json', '{}')).resolves.toBe(false)
    native.share.mockRejectedValueOnce(new Error('sin permiso'))
    await expect(shareTextFile('a.json', '{}')).rejects.toThrow('sin permiso')
  })
})
