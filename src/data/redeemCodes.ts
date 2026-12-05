/**
 * specs/065 (US3, FR-002). Códigos de regalo comprobados en el propio juego (no hay servidor).
 * Solo se guarda el SHA-256 de `battle-cats-web:<CÓDIGO>`; los códigos en claro están en specs/065/spec.md.
 */
export interface RedeemRewards {
  currency?: number
  np?: number
  gachaCurrency?: number
  /** `battleItems.ts` id → cantidad. */
  items?: Record<string, number>
}

export interface RedeemCode {
  id: string
  hash: string
  rewards: RedeemRewards
  /** Fin de validez (ms, exclusivo). Ausente = no caduca. */
  untilMs?: number
}

export const REDEEM_CODES: RedeemCode[] = [
  { id: 'bienvenida', hash: '85854b4fe8e5f1e580f1b8380e718affa0e0c85995111c4ecc8620623aaefc7c', rewards: { currency: 1000, gachaCurrency: 150 } },
  {
    id: 'gatos-2026',
    hash: 'b22241b03166097f522edf5c8c4ba775b5c9d66e7e06811ab749afc76e895195',
    rewards: { currency: 5000, np: 30, gachaCurrency: 150, items: { 'speed-boost': 2 } },
    untilMs: new Date(2027, 0, 1).getTime(),
  },
  { id: 'mundo-felino', hash: '1e124c00c46da1da7e5cc9333735934a829e41d695c7e9bfa9757594495a2dbd', rewards: { currency: 2000, items: { 'treasure-radar': 3 } } },
  { id: 'navidad-2025', hash: '8bfba5329c9ce085f8c635936c03c41a7dbe062d1ae2ba06a0601636db4ddf4f', rewards: { currency: 3000 }, untilMs: new Date(2026, 0, 7).getTime() },
]

const SALT = 'battle-cats-web:'

/** Mayúsculas, sin espacios, guiones ni símbolos: «gatos-2026 » = «GATOS2026». */
export const normalizeCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '')

export async function hashCode(code: string): Promise<string> {
  const bytes = new TextEncoder().encode(SALT + normalizeCode(code))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export type CodeCheck = { status: 'ok'; code: RedeemCode } | { status: 'invalid' | 'used' | 'expired' }

export async function checkCode(input: string, redeemedIds: readonly string[], nowMs: number, codes: readonly RedeemCode[] = REDEEM_CODES): Promise<CodeCheck> {
  if (normalizeCode(input).length < 4) return { status: 'invalid' }
  const hash = await hashCode(input)
  const code = codes.find((candidate) => candidate.hash === hash)
  if (!code) return { status: 'invalid' }
  if (redeemedIds.includes(code.id)) return { status: 'used' }
  if (code.untilMs !== undefined && nowMs >= code.untilMs) return { status: 'expired' }
  return { status: 'ok', code }
}
