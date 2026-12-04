import { useEffect } from 'react'
import { audio } from './audioEngine'

let pendingClose: ReturnType<typeof setTimeout> | undefined

/**
 * specs/055-sonido (FR-008): una ventana suena al abrirse y al cerrarse. El cierre espera un instante para que
 * cambiar una ventana por otra (o el doble montaje de StrictMode) suene solo como apertura.
 */
export function usePanelSound(): void {
  useEffect(() => {
    clearTimeout(pendingClose)
    pendingClose = undefined
    audio.play('open')
    return () => {
      pendingClose = setTimeout(() => {
        pendingClose = undefined
        audio.play('close')
      }, 0)
    }
  }, [])
}
