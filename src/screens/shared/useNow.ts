import { useEffect, useState } from 'react'

/** Hora actual refrescada cada segundo. Usar solo en componentes hoja (Constitución § VI). */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}
