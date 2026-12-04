import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { exportSave, serializeSave } from '../../../src/save/backup'
import { SettingsScreen } from '../../../src/screens/SettingsScreen'
import { useMetaStore } from '../../../src/state/useMetaStore'

const pick = (text: string) =>
  fireEvent.change(screen.getByTestId('save-file'), { target: { files: [new File([text], 'copia.json', { type: 'application/json' })] } })

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
  await ensureDefaultProfile()
  await useMetaStore.getState().hydrate()
})

describe('specs/058 — Ajustes › Partida', () => {
  it('un archivo ajeno muestra un error y no pide confirmación', async () => {
    render(<SettingsScreen onNavigate={vi.fn()} />)
    pick('{"hola":1}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ese archivo no es una copia de este juego.')
    expect(screen.queryByRole('dialog', { name: '¿Cargar esta copia?' })).toBeNull()
  })

  it('una copia válida pide confirmación; cancelar no cambia nada', async () => {
    const text = serializeSave(await exportSave())
    await db.playerProfile.update(1, { currency: 99 })
    render(<SettingsScreen onNavigate={vi.fn()} />)
    pick(text)
    await screen.findByRole('dialog', { name: '¿Cargar esta copia?' })
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect((await db.playerProfile.get(1))?.currency).toBe(99)
  })

  it('confirmar sustituye la partida, la vuelve a leer y cierra Ajustes', async () => {
    await db.playerProfile.update(1, { currency: 777 })
    const text = serializeSave(await exportSave())
    await db.playerProfile.update(1, { currency: 5 })
    await useMetaStore.getState().hydrate()
    const onNavigate = vi.fn()
    render(<SettingsScreen onNavigate={onNavigate} />)

    pick(text)
    fireEvent.click(await screen.findByRole('button', { name: 'Cargar y sustituir' }))

    await vi.waitFor(() => expect(onNavigate).toHaveBeenCalled())
    expect(useMetaStore.getState().currency).toBe(777)
  })
})
