import { PERSIST_ASKED_KEY, requestPersistenceOnce, resetPersistenceSession, type FlagStore, type StorageLike } from '../../../src/pwa/persistStorage'

function memoryFlags(initial: Record<string, string> = {}): FlagStore & { values: Record<string, string> } {
  const values = { ...initial }
  return { values, getItem: (key) => values[key] ?? null, setItem: (key, value) => void (values[key] = value) }
}

function fakeStorage({ persisted = false, grant = true } = {}): StorageLike & { calls: number } {
  const storage = {
    calls: 0,
    persisted: async () => persisted,
    persist: async () => {
      storage.calls++
      return grant
    },
  }
  return storage
}

describe('requestPersistenceOnce (specs/057 FR-009)', () => {
  beforeEach(() => resetPersistenceSession())

  it('sin la API no hace nada', async () => {
    expect(await requestPersistenceOnce(undefined, memoryFlags())).toBe(false)
    expect(await requestPersistenceOnce({}, memoryFlags())).toBe(false)
  })

  it('si ya es persistente no lo pide', async () => {
    const storage = fakeStorage({ persisted: true })
    expect(await requestPersistenceOnce(storage, memoryFlags())).toBe(false)
    expect(storage.calls).toBe(0)
  })

  it('con la marca guardada no lo vuelve a pedir', async () => {
    const storage = fakeStorage()
    expect(await requestPersistenceOnce(storage, memoryFlags({ [PERSIST_ASKED_KEY]: '1' }))).toBe(false)
    expect(storage.calls).toBe(0)
  })

  it('lo pide una vez y deja la marca', async () => {
    const storage = fakeStorage({ grant: false })
    const flags = memoryFlags()
    expect(await requestPersistenceOnce(storage, flags)).toBe(true)
    expect(flags.values[PERSIST_ASKED_KEY]).toBe('1')
    resetPersistenceSession()
    expect(await requestPersistenceOnce(storage, flags)).toBe(false)
    expect(storage.calls).toBe(1)
  })

  it('si el navegador falla, no lanza', async () => {
    const storage: StorageLike = { persisted: async () => false, persist: () => Promise.reject(new Error('denegado')) }
    await expect(requestPersistenceOnce(storage, memoryFlags())).resolves.toBe(false)
  })

  it('sin almacenamiento local lo pide como mucho una vez por sesión', async () => {
    const storage = fakeStorage()
    const broken: FlagStore = {
      getItem: () => {
        throw new Error('bloqueado')
      },
      setItem: () => {
        throw new Error('bloqueado')
      },
    }
    expect(await requestPersistenceOnce(storage, broken)).toBe(true)
    expect(await requestPersistenceOnce(storage, broken)).toBe(false)
    expect(storage.calls).toBe(1)
  })
})
