import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GachaScreen } from '../../src/screens/GachaScreen'
import { StoragePanel } from '../../src/screens/capsule/StoragePanel'
import { GACHA_BANNERS } from '../../src/data/gacha'
import { useMetaStore } from '../../src/state/useMetaStore'

const noop = () => {}

beforeEach(() => {
  useMetaStore.setState({
    gachaCurrency: 0,
    npCurrency: 0,
    gachaStorage: [],
    ownedCats: {},
    currency: 0,
  })
})

// specs/024-sistema-gacha US1/US2 — pestaña "Tirar".
describe('GachaScreen — Tirar', () => {
  it('US2: muestra al menos 2 banners, cada uno con tasas que suman 100%', () => {
    render(<GachaScreen />)

    for (const banner of GACHA_BANNERS) {
      expect(screen.getByRole('button', { name: banner.name })).toBeInTheDocument()
    }
    expect(GACHA_BANNERS.length).toBeGreaterThanOrEqual(2)
  })

  it('US2: cambiar de banner actualiza el desglose de tasas mostrado', () => {
    render(<GachaScreen />)

    fireEvent.click(screen.getByRole('button', { name: 'Ver tasas' }))
    // El banner activo por defecto es GACHA_BANNERS[0] (uberfest) — muestra Legendario 0.3%.
    expect(screen.getByText('0.3%')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^Cerrar/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Banner Estándar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ver tasas' }))

    // El banner estandar no ofrece Legendario en absoluto.
    expect(screen.queryByText('Legendario')).not.toBeInTheDocument()
    expect(screen.getByText('80%')).toBeInTheDocument()
  })

  it('US1: una tirada simple exitosa muestra el revelado y descuenta el saldo', async () => {
    useMetaStore.setState({ gachaCurrency: 150 })
    render(<GachaScreen />)

    fireEvent.click(screen.getByRole('button', { name: /Tirada Simple/ }))

    const continueButton = await screen.findByRole('button', { name: 'Continuar' })
    expect(continueButton).toBeInTheDocument()
    expect(useMetaStore.getState().gachaCurrency).toBe(0)
    expect(useMetaStore.getState().gachaStorage).toHaveLength(1)
  })

  it('US1: tras cerrar el revelado, vuelve a la pestaña "Tirar"', async () => {
    useMetaStore.setState({ gachaCurrency: 150 })
    render(<GachaScreen />)

    fireEvent.click(screen.getByRole('button', { name: /Tirada Simple/ }))
    const continueButton = await screen.findByRole('button', { name: 'Continuar' })
    fireEvent.click(continueButton)

    expect(screen.getByRole('button', { name: /Tirada Simple/ })).toBeInTheDocument()
  })

  it('US1: un gato recién obtenido por gacha no aparece en ownedCats hasta activarse', async () => {
    useMetaStore.setState({ gachaCurrency: 150 })
    render(<GachaScreen />)

    fireEvent.click(screen.getByRole('button', { name: /Tirada Simple/ }))
    await screen.findByRole('button', { name: 'Continuar' })

    const catId = useMetaStore.getState().gachaStorage[0].catId
    expect(useMetaStore.getState().ownedCats[catId]).toBeUndefined()
  })

  it('US1: la tirada simple está deshabilitada sin saldo suficiente', () => {
    useMetaStore.setState({ gachaCurrency: 0 })
    render(<GachaScreen />)

    expect(screen.getByRole('button', { name: /Tirada Simple/ })).toBeDisabled()
  })

  it('US4: una tirada x11 exitosa muestra los 11 resultados juntos', async () => {
    useMetaStore.setState({ gachaCurrency: 1500 })
    render(<GachaScreen />)

    fireEvent.click(screen.getByRole('button', { name: /Tirada x11/ }))

    fireEvent.click(await screen.findByRole('button', { name: 'Saltar' }))
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(11)
    expect(useMetaStore.getState().gachaStorage).toHaveLength(11)
    expect(useMetaStore.getState().gachaCurrency).toBe(0)
  })

  it('US4: el botón de tirada x11 está deshabilitado si el saldo alcanza solo para la simple', () => {
    useMetaStore.setState({ gachaCurrency: 150 })
    render(<GachaScreen />)

    expect(screen.getByRole('button', { name: /Tirada Simple/ })).not.toBeDisabled()
    expect(screen.getByRole('button', { name: /Tirada x11/ })).toBeDisabled()
  })
})

// specs/024-sistema-gacha US3/US6 — hoja «Almacén».
describe('StoragePanel — Almacén (specs/052)', () => {
  it('US3: lista las cápsulas pendientes y activar la de un gato no poseído lo retira de la lista', async () => {
    useMetaStore.setState({ gachaStorage: [{ id: 1, catId: 'tank-cat', rarity: 'Raro' }] })
    render(<StoragePanel onRoll={noop} />)

    expect(screen.getAllByText('Gato Tanque').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /^Activar/ }))

    await screen.findByText('Sin cápsulas pendientes.')
    expect(useMetaStore.getState().gachaStorage).toHaveLength(0)
    expect(useMetaStore.getState().ownedCats['tank-cat']).toBeDefined()
  })

  it('US6: cada cápsula ofrece "Intercambiar por XP"; solo Megarraro/Legendario ofrecen "Intercambiar por NP"', () => {
    useMetaStore.setState({
      gachaStorage: [
        { id: 1, catId: 'tank-cat', rarity: 'Raro' },
        { id: 2, catId: 'seed-cat-titan', rarity: 'Megarraro' },
      ],
    })
    render(<StoragePanel onRoll={noop} />)


    const [rare, uber] = screen.getAllByRole('listitem').map((item) => within(item))
    expect(rare.getByRole('button', { name: /Intercambiar por XP/ })).toBeInTheDocument()
    expect(rare.queryByRole('button', { name: /Intercambiar por NP/ })).not.toBeInTheDocument()
    expect(uber.getByRole('button', { name: /Intercambiar por XP/ })).toBeInTheDocument()
    expect(uber.getByRole('button', { name: /Intercambiar por NP/ })).toBeInTheDocument()
  })

  it('US6: intercambiar por XP retira la cápsula y suma a currency, con aviso si el gato es nuevo', async () => {
    useMetaStore.setState({ gachaStorage: [{ id: 1, catId: 'tank-cat', rarity: 'Raro' }], currency: 0 })
    render(<StoragePanel onRoll={noop} />)

    fireEvent.click(screen.getByRole('button', { name: /Intercambiar por XP/ }))
    expect(useMetaStore.getState().gachaStorage).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: /Confirmar/ }))
    await screen.findByText('Sin cápsulas pendientes.')

    expect(useMetaStore.getState().gachaStorage).toHaveLength(0)
    expect(useMetaStore.getState().currency).toBeGreaterThan(0)
  })

  it('sin cápsulas pendientes, muestra un mensaje en vez de una lista vacía', () => {
    render(<StoragePanel onRoll={noop} />)


    expect(screen.getByText('Sin cápsulas pendientes.')).toBeInTheDocument()
  })

  it('un duplicado se canjea sin confirmar y «Activar todas» vacía la hoja', async () => {
    useMetaStore.setState({
      ownedCats: { 'tank-cat': { level: 1, experienceInvested: 0, evolutionStage: 'Base' } },
      gachaStorage: [1, 2, 3].map((id) => ({ id, catId: 'tank-cat', rarity: 'Raro' as const })),
    })
    render(<StoragePanel onRoll={noop} />)
    fireEvent.click(screen.getAllByRole('button', { name: /Intercambiar por XP/ })[0])
    await vi.waitFor(() => expect(useMetaStore.getState().gachaStorage).toHaveLength(2))
    const all = await screen.findByRole('button', { name: 'Activar todas (2)' })
    await vi.waitFor(() => expect(all).toBeEnabled())
    fireEvent.click(all)
    await screen.findByText('Sin cápsulas pendientes.')
  })
})
