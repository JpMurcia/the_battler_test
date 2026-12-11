import { db } from '../db'
import { isNativeApp } from '../native/nativeApp'
import { shareTextFile } from '../native/shareFile'

/** specs/058 (FR-001). Identifica el archivo como copia de este juego. */
export const SAVE_FORMAT = 'battle-cats-web-save'
const SAVE_FILE_VERSION = 1

export interface SaveFile {
  format: typeof SAVE_FORMAT
  version: number
  /** Versión del esquema de Dexie con la que se hizo la copia. */
  dbVersion: number
  exportedAt: number
  tables: Record<string, Record<string, unknown>[]>
}

export type SaveProblem = 'notSave' | 'newer' | 'damaged'
export type ParsedSave = { ok: true; save: SaveFile } | { ok: false; reason: SaveProblem }

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/** Todas las tablas de la partida, leídas a la vez. */
export async function exportSave(now = Date.now()): Promise<SaveFile> {
  const tables: SaveFile['tables'] = {}
  await db.transaction('r', db.tables, async () => {
    for (const table of db.tables) tables[table.name] = (await table.toArray()) as Record<string, unknown>[]
  })
  return { format: SAVE_FORMAT, version: SAVE_FILE_VERSION, dbVersion: db.verno, exportedAt: now, tables }
}

export const serializeSave = (save: SaveFile) => JSON.stringify(save, null, 1)

/** specs/058 (FR-002). Valida sin tocar la base de datos. */
export function parseSave(text: string, currentDbVersion = db.verno, knownTables = db.tables.map((table) => table.name)): ParsedSave {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, reason: 'notSave' }
  }
  if (!isRecord(data) || data.format !== SAVE_FORMAT) return { ok: false, reason: 'notSave' }
  if (typeof data.version !== 'number' || data.version > SAVE_FILE_VERSION) return { ok: false, reason: 'newer' }
  if (typeof data.dbVersion !== 'number' || data.dbVersion > currentDbVersion) return { ok: false, reason: 'newer' }
  if (typeof data.exportedAt !== 'number' || !Number.isFinite(data.exportedAt) || !isRecord(data.tables)) return { ok: false, reason: 'damaged' }

  const tables: SaveFile['tables'] = {}
  for (const [name, rows] of Object.entries(data.tables)) {
    if (!knownTables.includes(name) || !Array.isArray(rows) || !rows.every(isRecord)) return { ok: false, reason: 'damaged' }
    tables[name] = rows
  }
  const profile = tables.playerProfile
  if (!profile || profile.length !== 1 || profile[0].id !== 1) return { ok: false, reason: 'damaged' }

  return { ok: true, save: { format: SAVE_FORMAT, version: data.version, dbVersion: data.dbVersion, exportedAt: data.exportedAt, tables } }
}

/** specs/058 (FR-003). Sustituye toda la partida en una sola transacción; las tablas ausentes quedan vacías
 * y `hydrate()` (vía `ensureDefaultProfile`) les pone sus valores por defecto. */
export async function importSave(save: SaveFile): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear()
      const rows = save.tables[table.name]
      if (rows?.length) await table.bulkPut(rows)
    }
  })
}

const pad = (n: number) => String(n).padStart(2, '0')

export function backupFileName(at: number): string {
  const date = new Date(at)
  return `battle-cats-partida-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`
}

/** Descarga el archivo desde el navegador (Chrome Android y Safari iOS lo guardan en Descargas/Archivos).
 * En la APK (specs/079) abre el menú de compartir; devuelve falso si el jugador lo cierra sin elegir. */
export async function downloadSave(save: SaveFile): Promise<boolean> {
  if (isNativeApp()) return shareTextFile(backupFileName(save.exportedAt), serializeSave(save))
  const url = URL.createObjectURL(new Blob([serializeSave(save)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = backupFileName(save.exportedAt)
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}
