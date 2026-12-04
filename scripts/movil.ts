#!/usr/bin/env node
/**
 * specs/057-instalacion-sin-conexion (FR-013–FR-015, contracts/movil-command.md). Sirve el juego en la red de casa
 * con HTTPS para instalarlo en el celular y jugar sin red. Prepara la autoridad de casa y el certificado del PC (fuera
 * del repositorio), construye y arranca `vite preview` con `BC_HTTPS_DIR`.
 *
 *   npm run movil            (BC_LAN_IP=192.168.1.20 para forzar la IP)
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { hostname, networkInterfaces } from 'node:os'
import { join } from 'node:path'
import { localHostname, pickLanIp, planCertificates } from './https/certPlan.ts'
import { CA_CERT, CA_KEY, createCa, createServerCert, findOpenssl, readServerCert } from './https/openssl.ts'

const PORT = 4173

function fail(message: string): never {
  console.error(`✗ ${message}`)
  process.exit(1)
}

const openssl = findOpenssl() ?? fail('No encuentro OpenSSL. Instala Git para Windows o añade OpenSSL al PATH.')
const lanIp = pickLanIp(networkInterfaces(), process.env.BC_LAN_IP) ?? fail('No encuentro una IP de la red de casa (192.168.x.x, 10.x.x.x o 172.16–31.x.x).')

const dir = join(process.env.LOCALAPPDATA ?? join(process.env.USERPROFILE ?? '.', 'AppData', 'Local'), 'battle-cats-web', 'https')
mkdirSync(dir, { recursive: true })

const statePath = join(dir, 'state.json')
const previousIp: string | null = existsSync(statePath) ? (JSON.parse(readFileSync(statePath, 'utf8')) as { lastIp?: string }).lastIp ?? null : null
const caExists = existsSync(join(dir, CA_KEY)) && existsSync(join(dir, CA_CERT))
const plan = planCertificates({ caExists, server: readServerCert(dir), lanIp, previousIp, now: new Date() })

if (plan.createCa) {
  createCa(openssl, dir)
  console.log('· Creé la autoridad de casa: instálala en cada teléfono (docs/movil-https.md).')
}
if (plan.createServer) {
  createServerCert(openssl, dir, lanIp, localHostname(hostname()))
  console.log(`· Certificado del PC listo para ${lanIp} (${plan.reasons.join('; ')}).`)
}
if (plan.ipChanged) {
  console.warn(`⚠ La IP cambió de ${previousIp} a ${lanIp}: en el teléfono será otro sitio, sin la partida anterior. Reserva la IP en el router.`)
}
const server = readServerCert(dir)
writeFileSync(statePath, `${JSON.stringify({ lastIp: lanIp, serverSans: server?.sans ?? [], serverNotAfter: server?.notAfter ?? null }, null, 2)}\n`)

const build = spawnSync('npm run build', { stdio: 'inherit', shell: true })
if (build.status !== 0) process.exit(build.status ?? 1)

console.log(`\nJuego:       https://${lanIp}:${PORT}/`)
console.log(`Certificado: https://${lanIp}:${PORT}/certificado-casa.crt  (solo la primera vez en cada teléfono)\n`)

const preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '--port', String(PORT), '--strictPort'], {
  stdio: 'inherit',
  env: { ...process.env, BC_HTTPS_DIR: dir },
})
preview.on('exit', (code) => process.exit(code ?? 0))
process.on('SIGINT', () => preview.kill('SIGINT'))
