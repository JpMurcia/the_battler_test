/**
 * specs/057 (research R8). Crea la autoridad de casa y el certificado del PC con el OpenSSL que trae Git para Windows.
 * Todo se escribe en una carpeta fuera del repositorio; la clave de la autoridad nunca sale de ella.
 */
import { spawnSync } from 'node:child_process'
import { X509Certificate } from 'node:crypto'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { CA_DAYS, SERVER_CERT_DAYS, normalizeSans, type ServerCertInfo } from './certPlan.ts'

const CANDIDATES = ['C:\\Program Files\\Git\\mingw64\\bin\\openssl.exe', 'C:\\Program Files\\Git\\usr\\bin\\openssl.exe']

export const CA_KEY = 'ca.key'
export const CA_CERT = 'ca.crt'
export const SERVER_KEY = 'server.key'
export const SERVER_CERT = 'server.crt'

/** OpenSSL del PATH o, si no, el de Git para Windows. `null` si no hay ninguno. */
export function findOpenssl(): string | null {
  for (const candidate of ['openssl', ...CANDIDATES]) {
    if (candidate !== 'openssl' && !existsSync(candidate)) continue
    const probe = spawnSync(candidate, ['version'], { encoding: 'utf8' })
    if (probe.status === 0) return candidate
  }
  return null
}

function run(openssl: string, args: string[], cwd: string): void {
  const result = spawnSync(openssl, args, { cwd, encoding: 'utf8' })
  if (result.status !== 0) throw new Error(`openssl ${args[0]} falló: ${result.stderr || result.error?.message}`)
}

/** Autoridad de casa: RSA 2048, SHA-256, 10 años, solo para firmar certificados. */
export function createCa(openssl: string, dir: string): void {
  run(
    openssl,
    [
      'req', '-x509', '-newkey', 'rsa:2048', '-sha256', '-days', String(CA_DAYS), '-nodes',
      '-keyout', CA_KEY, '-out', CA_CERT,
      '-subj', '/CN=Battle Cats Web - CA de casa/O=Battle Cats Web (red de casa)',
      '-addext', 'basicConstraints=critical,CA:TRUE',
      '-addext', 'keyUsage=critical,keyCertSign,cRLSign',
    ],
    dir,
  )
}

/** Certificado del PC firmado por la autoridad, con la IP de casa, `localhost` y `<equipo>.local`. */
export function createServerCert(openssl: string, dir: string, ip: string, hostname: string): void {
  const ext = [
    `subjectAltName=IP:${ip},IP:127.0.0.1,DNS:localhost,DNS:${hostname}`,
    'basicConstraints=CA:FALSE',
    'keyUsage=critical,digitalSignature,keyEncipherment',
    'extendedKeyUsage=serverAuth',
  ].join('\n')
  writeFileSync(join(dir, 'server.ext'), `${ext}\n`)
  try {
    run(openssl, ['req', '-new', '-newkey', 'rsa:2048', '-nodes', '-keyout', SERVER_KEY, '-out', 'server.csr', '-subj', '/CN=Battle Cats Web (casa)'], dir)
    run(
      openssl,
      [
        'x509', '-req', '-in', 'server.csr', '-CA', CA_CERT, '-CAkey', CA_KEY, '-CAcreateserial',
        '-out', SERVER_CERT, '-days', String(SERVER_CERT_DAYS), '-sha256', '-extfile', 'server.ext',
      ],
      dir,
    )
  } finally {
    rmSync(join(dir, 'server.csr'), { force: true })
    rmSync(join(dir, 'server.ext'), { force: true })
  }
}

/** Caducidad y nombres del certificado del PC, leídos con Node; `null` si no existe o no se puede leer. */
export function readServerCert(dir: string): ServerCertInfo | null {
  const path = join(dir, SERVER_CERT)
  if (!existsSync(path) || !existsSync(join(dir, SERVER_KEY))) return null
  try {
    const cert = new X509Certificate(readFileSync(path))
    return { notAfter: new Date(cert.validTo), sans: normalizeSans(cert.subjectAltName) }
  } catch {
    return null
  }
}
