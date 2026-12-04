/**
 * specs/057 (FR-009, US4). Pide una sola vez al navegador que no borre la partida por falta de espacio. La marca va en
 * `localStorage` porque no es progreso del jugador (Constitución § V): así Dexie no cambia.
 */
export const PERSIST_ASKED_KEY = 'battle-cats-web:persist-asked'

export interface StorageLike {
  persisted?: () => Promise<boolean>
  persist?: () => Promise<boolean>
}

export interface FlagStore {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

let askedThisSession = false

/** Solo para pruebas: olvida la petición de esta sesión. */
export function resetPersistenceSession(): void {
  askedThisSession = false
}

function defaultFlags(): FlagStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/**
 * Devuelve `true` si llegó a pedirlo. Nunca lanza: si el navegador lo niega o falla, no insiste.
 * Sin `localStorage` usable, lo pide como mucho una vez por sesión.
 */
export async function requestPersistenceOnce(
  storage: StorageLike | undefined = typeof navigator === 'undefined' ? undefined : navigator.storage,
  flags: FlagStore | null = defaultFlags(),
): Promise<boolean> {
  try {
    if (!storage?.persist || askedThisSession) return false
    if (readFlag(flags)) return false
    if (storage.persisted && (await storage.persisted())) return false
    askedThisSession = true
    writeFlag(flags)
    await storage.persist()
    return true
  } catch {
    return false
  }
}

function readFlag(flags: FlagStore | null): boolean {
  try {
    return flags?.getItem(PERSIST_ASKED_KEY) === '1'
  } catch {
    return false
  }
}

function writeFlag(flags: FlagStore | null): void {
  try {
    flags?.setItem(PERSIST_ASKED_KEY, '1')
  } catch {
    // Sin almacenamiento local: basta con la marca de la sesión.
  }
}
