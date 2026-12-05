import { useCallback, useState } from 'react'
import { readRegistry, type PlayerRegistry } from './playerRegistry'

/** specs/065. Lista de jugadores en estado de React; `refresh` tras crear, renombrar o cambiar. */
export function usePlayers(): [PlayerRegistry, () => void] {
  const [registry, setRegistry] = useState<PlayerRegistry>(() => readRegistry())
  const refresh = useCallback(() => setRegistry(readRegistry()), [])
  return [registry, refresh]
}
