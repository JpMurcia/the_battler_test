import { useEffect, type RefObject } from 'react'

/**
 * specs/054 (FR-005). Marca un contenedor que se desplaza con `data-more="start|end|start end"` según queda contenido
 * oculto antes o después, y `data-axis` con el eje. `scroll-cue.css` difumina ese borde para que se note que hay más.
 */
export function useScrollCue(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => {
      const horizontal = element.scrollWidth > element.clientWidth + 1
      const vertical = element.scrollHeight > element.clientHeight + 1
      const [position, size, view] = horizontal
        ? [element.scrollLeft, element.scrollWidth, element.clientWidth]
        : [element.scrollTop, element.scrollHeight, element.clientHeight]
      const more = [position > 1 && 'start', position + view < size - 1 && 'end'].filter(Boolean).join(' ')
      if (horizontal || vertical) {
        element.dataset.axis = horizontal ? 'x' : 'y'
        element.dataset.more = more
      } else {
        delete element.dataset.axis
        delete element.dataset.more
      }
    }
    update()
    element.addEventListener('scroll', update, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(element)
    for (const child of element.children) observer?.observe(child)
    return () => {
      element.removeEventListener('scroll', update)
      observer?.disconnect()
    }
  }, [ref])
}
