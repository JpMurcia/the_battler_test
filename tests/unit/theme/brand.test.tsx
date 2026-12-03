import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { GachaScreen } from '../../../src/screens/GachaScreen'
import { HubScreen } from '../../../src/screens/HubScreen'
import { NewsPanel } from '../../../src/screens/NewsPanel'
import { MissionsPanel } from '../../../src/screens/MissionsPanel'
import { ShopPanel } from '../../../src/screens/ShopPanel'
import { TitleScreen } from '../../../src/screens/TitleScreen'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { db, ensureDefaultProfile } from '../../../src/db'
import { BRANDS, fillBrand, type BrandText } from '../../../src/theme/brandConfig'
import { BrandContext } from '../../../src/theme/useBrand'

const sources = import.meta.glob<string>(['/src/screens/**/*.tsx', '/src/i18n/*.ts'], { query: '?raw', import: 'default', eager: true })
const es = (t: BrandText) => t.es
const CLASSIC_ONLY = /Battle Cats|Gamatoto|Ototo|Cápsula de Gatos|Cat Combos|\bNP\b|\bXP\b/

beforeEach(() => {
  useMetaStore.setState({ settings: { musicVolume: 1, sfxVolume: 1, language: 'fr' } })
})

describe('marca (specs/046 FR-010)', () => {
  it('fillBrand no toca classic y sustituye palabras completas en otra marca', () => {
    const text = 'Cápsula de Gatos: intercambio por XP o NP. XPLORA'
    expect(fillBrand(text, BRANDS.classic, es)).toBe(text)
    expect(fillBrand(text, BRANDS.zarpaReal, es)).toBe('Cápsula: intercambio por Monedas o Esencia. XPLORA')
  })

  it('Zarpa Real no deja nombres de la marca anterior, y sin traducción usa español', () => {
    const { container } = render(
      <BrandContext value={BRANDS.zarpaReal}>
        <TitleScreen onNavigate={() => {}} />
        <HubScreen onNavigate={() => {}} />
        <GachaScreen onNavigate={() => {}} />
        <NewsPanel />
        <MissionsPanel />
        <ShopPanel />
      </BrandContext>,
    )
    expect(screen.getByText('Zarpa Real')).toBeInTheDocument()
    expect(container.textContent).not.toMatch(CLASSIC_ONLY)
    expect([...container.querySelectorAll('[title]')].map((e) => e.getAttribute('title')).join()).not.toMatch(CLASSIC_ONLY)
  })

  it('las pantallas no escriben nombres de marca: texto JSX y cadenas salen de brandConfig', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(15)
    const bad = Object.entries(sources).flatMap(([file, src]) =>
      src
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('\n')
        .filter((line) => !/^\s*(\/\/|import )/.test(line))
        .filter((line) => /(>|^\s*|['"` ])(Battle Cats Web|Gamatoto|Cuerpo Ototo|Cápsula de Gatos|Cat Combos|[Mm]oneda|NP|XP)(?=\s*[:<)'"`]|\s*$)/.test(line))
        .filter((line) => !/case '|PanelId|id: '|open\('|=== '/.test(line))
        .map((line) => `${file}: ${line.trim()}`),
    )
    expect(bad).toEqual([])
  })
})

describe('tema persistido (specs/046 FR-006)', () => {
  it('una fila antigua sin themeId hidrata y updateSettings guarda el tema sin tocar lo demás', async () => {
    await ensureDefaultProfile()
    await useMetaStore.getState().hydrate()
    expect(useMetaStore.getState().settings.themeId).toBeUndefined()
    useMetaStore.getState().updateSettings({ themeId: 'sky-anime' })
    await expect.poll(async () => (await db.settings.get(1))?.themeId).toBe('sky-anime')
    useMetaStore.setState({ settings: { musicVolume: 0, sfxVolume: 0, language: 'en' } })
    await useMetaStore.getState().hydrate()
    expect(useMetaStore.getState().settings).toMatchObject({ themeId: 'sky-anime', musicVolume: 1, language: 'es' })
  })
})
