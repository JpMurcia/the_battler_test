/** specs/066. Etapas de modo: se generan a partir de su id (`modo:<tipo>:<args>`), sin lista guardada. */
export type ModeKind = 'reto' | 'estrella' | 'torre' | 'arena' | 'supervivencia' | 'expedicion' | 'puzle' | 'cinta'

export const MODE_PREFIX = 'modo:'

export const modeStageId = (kind: ModeKind, ...args: (string | number)[]) => [`${MODE_PREFIX}${kind}`, ...args].join(':')

export function parseModeStageId(id: string | null | undefined): { kind: ModeKind; args: string[] } | null {
  if (!id?.startsWith(MODE_PREFIX)) return null
  const [kind, ...args] = id.slice(MODE_PREFIX.length).split(':')
  return { kind: kind as ModeKind, args }
}

export const isModeStageId = (id: string | null | undefined) => parseModeStageId(id) !== null
