/**
 * specs/057 (FR-013–FR-015, research R8). Decide qué certificados de casa hay que crear y qué IP usar. Funciones
 * puras, sin Node ni OpenSSL, para poder probarlas; `openssl.ts` hace el trabajo y `movil.ts` lo orquesta.
 */

/** Se rehace el certificado del PC si le quedan menos días que estos. */
export const RENEW_BEFORE_DAYS = 30
/** Validez del certificado del PC: por debajo del tope de 825 días de iOS para autoridades instaladas por el usuario. */
export const SERVER_CERT_DAYS = 800
export const CA_DAYS = 3650

export interface ServerCertInfo {
  notAfter: Date
  /** Nombres alternativos normalizados: `IP:192.168.1.20`, `DNS:localhost`. */
  sans: string[]
}

export interface CertPlanInput {
  caExists: boolean
  server: ServerCertInfo | null
  lanIp: string
  previousIp: string | null
  now: Date
}

export interface CertPlan {
  createCa: boolean
  createServer: boolean
  /** La dirección cambió desde la última vez: en el teléfono será otro sitio, sin la partida anterior (FR-014). */
  ipChanged: boolean
  reasons: string[]
}

const DAY_MS = 24 * 60 * 60 * 1000

export function planCertificates({ caExists, server, lanIp, previousIp, now }: CertPlanInput): CertPlan {
  const reasons: string[] = []
  let createServer = false
  if (!caExists) {
    reasons.push('no hay autoridad de casa: se crea (instálala en cada teléfono)')
    createServer = true
  } else if (!server) {
    reasons.push('falta el certificado del PC')
    createServer = true
  } else if (server.notAfter.getTime() - now.getTime() < RENEW_BEFORE_DAYS * DAY_MS) {
    reasons.push('el certificado del PC caduca pronto')
    createServer = true
  } else if (!server.sans.includes(`IP:${lanIp}`)) {
    reasons.push(`el certificado del PC no incluye la IP ${lanIp}`)
    createServer = true
  }
  return { createCa: !caExists, createServer, ipChanged: previousIp !== null && previousIp !== lanIp, reasons }
}

/** Pasa el `subjectAltName` de Node (`DNS:localhost, IP Address:192.168.1.20`) al formato de `ServerCertInfo.sans`. */
export function normalizeSans(subjectAltName: string | undefined): string[] {
  if (!subjectAltName) return []
  return subjectAltName
    .split(',')
    .map((entry) => entry.trim().replace(/^IP Address:/, 'IP:'))
    .filter(Boolean)
}

export interface NetworkAddress {
  address: string
  family: string | number
  internal: boolean
}

const VIRTUAL = /vEthernet|VirtualBox|VMware|WSL|Hyper-V|Docker|Loopback|Tailscale|ZeroTier|Bluetooth/i

export function isPrivateIpv4(address: string): boolean {
  const [a, b] = address.split('.').map(Number)
  return a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31)
}

/** Primera IPv4 privada de una interfaz real; `forced` (BC_LAN_IP) manda si se da. */
export function pickLanIp(interfaces: Record<string, NetworkAddress[] | undefined>, forced?: string): string | null {
  if (forced) return forced
  for (const [name, addresses] of Object.entries(interfaces)) {
    if (VIRTUAL.test(name)) continue
    for (const { address, family, internal } of addresses ?? []) {
      if (!internal && (family === 'IPv4' || family === 4) && isPrivateIpv4(address)) return address
    }
  }
  return null
}

/** Nombre del equipo apto para DNS, para el SAN `<equipo>.local`. */
export function localHostname(hostname: string): string {
  const label = hostname.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '')
  return `${label || 'pc'}.local`
}
