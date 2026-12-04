import { localHostname, normalizeSans, pickLanIp, planCertificates, type ServerCertInfo } from '../../../scripts/https/certPlan'

const NOW = new Date('2026-12-04T12:00:00Z')
const days = (n: number) => new Date(NOW.getTime() + n * 24 * 60 * 60 * 1000)
const valid = (ip = '192.168.1.20'): ServerCertInfo => ({ notAfter: days(400), sans: [`IP:${ip}`, 'IP:127.0.0.1', 'DNS:localhost'] })

describe('planCertificates (specs/057 FR-013–FR-015)', () => {
  it('sin autoridad crea la autoridad y el certificado del PC', () => {
    const plan = planCertificates({ caExists: false, server: valid(), lanIp: '192.168.1.20', previousIp: null, now: NOW })
    expect(plan).toMatchObject({ createCa: true, createServer: true, ipChanged: false })
  })

  it('con todo vigente no crea nada', () => {
    const plan = planCertificates({ caExists: true, server: valid(), lanIp: '192.168.1.20', previousIp: '192.168.1.20', now: NOW })
    expect(plan).toEqual({ createCa: false, createServer: false, ipChanged: false, reasons: [] })
  })

  it('crea el certificado del PC si falta', () => {
    expect(planCertificates({ caExists: true, server: null, lanIp: '192.168.1.20', previousIp: null, now: NOW }).createServer).toBe(true)
  })

  it('lo rehace si caduca en menos de 30 días', () => {
    const server = { ...valid(), notAfter: days(20) }
    const plan = planCertificates({ caExists: true, server, lanIp: '192.168.1.20', previousIp: '192.168.1.20', now: NOW })
    expect(plan.createServer).toBe(true)
    expect(plan.createCa).toBe(false)
  })

  it('si cambia la IP lo rehace y avisa', () => {
    const plan = planCertificates({ caExists: true, server: valid('192.168.1.20'), lanIp: '192.168.1.33', previousIp: '192.168.1.20', now: NOW })
    expect(plan).toMatchObject({ createCa: false, createServer: true, ipChanged: true })
  })
})

describe('pickLanIp', () => {
  const nets = {
    'vEthernet (WSL)': [{ address: '172.20.0.1', family: 'IPv4', internal: false }],
    'Loopback Pseudo-Interface 1': [{ address: '127.0.0.1', family: 'IPv4', internal: true }],
    'Wi-Fi': [
      { address: 'fe80::1', family: 'IPv6', internal: false },
      { address: '192.168.1.20', family: 'IPv4', internal: false },
    ],
  }

  it('elige la IPv4 privada de la interfaz real e ignora las virtuales', () => {
    expect(pickLanIp(nets)).toBe('192.168.1.20')
  })

  it('respeta BC_LAN_IP', () => {
    expect(pickLanIp(nets, '10.0.0.5')).toBe('10.0.0.5')
  })

  it('sin red de casa devuelve null', () => {
    expect(pickLanIp({ Ethernet: [{ address: '8.8.8.8', family: 'IPv4', internal: false }] })).toBeNull()
  })
})

describe('normalizeSans y localHostname', () => {
  it('pasa el formato de Node al de los SAN', () => {
    expect(normalizeSans('DNS:localhost, IP Address:192.168.1.20, IP Address:127.0.0.1')).toEqual(['DNS:localhost', 'IP:192.168.1.20', 'IP:127.0.0.1'])
    expect(normalizeSans(undefined)).toEqual([])
  })

  it('deja un nombre de equipo válido para DNS', () => {
    expect(localHostname('DESKTOP-ABC 12')).toBe('desktop-abc-12.local')
    expect(localHostname('***')).toBe('pc.local')
  })
})
