import { useEffect, useRef } from 'react'

/**
 * specs/054 (FR-002). Botón Atrás del navegador o del celular.
 *
 * Cada ventana abierta o pantalla con «volver» registra qué hacer al pulsar Atrás; manda la última registrada.
 * Mientras haya alguna, una entrada extra en el historial absorbe el Atrás. Sin ninguna, Atrás hace lo de siempre.
 */
type Handler = () => void

const stack: { current: Handler }[] = []
let armed = false
let ignoreNextPop = false
let listening = false

function arm() {
  if (armed || stack.length === 0) return
  armed = true
  history.pushState({ backGuard: true }, '')
}

/** Si ya nadie escucha Atrás, quita la entrada extra para que el siguiente Atrás salga con normalidad. */
function disarmLater() {
  setTimeout(() => {
    if (!armed || stack.length > 0) return
    armed = false
    ignoreNextPop = true
    history.back()
  }, 0)
}

function onPopState() {
  if (ignoreNextPop) {
    ignoreNextPop = false
    return
  }
  armed = false
  stack[stack.length - 1]?.current()
  // El manejador puede haber cerrado la ventana o abierto otra: se rearma tras el render.
  setTimeout(arm, 0)
}

function listen() {
  if (listening || typeof window === 'undefined') return
  listening = true
  window.addEventListener('popstate', onPopState)
}

/** Registra `handler` mientras `active` sea cierto. Siempre llama a la última versión de `handler`. */
export function useBackHandler(handler: Handler, active = true) {
  const ref = useRef(handler)
  useEffect(() => {
    ref.current = handler
  })
  useEffect(() => {
    if (!active) return
    listen()
    const entry = { current: () => ref.current() }
    stack.push(entry)
    arm()
    return () => {
      const index = stack.lastIndexOf(entry)
      if (index >= 0) stack.splice(index, 1)
      disarmLater()
    }
  }, [active])
}

/** Solo para pruebas. */
export function backStackSize() {
  return stack.length
}
