/** Desde esta densidad los dientes de sierra no se aprecian. */
const DENSE_SCREEN = 1.5

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i

/** Falso si el navegador dibuja por software: rechaza el contexto o lo dice en el nombre del dibujador. */
function hasHardwareWebgl(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  if (!gl) return false
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return !SOFTWARE_RENDERER.test(renderer)
}

/**
 * specs/043 (FR-014). El suavizado múltiple cuesta más que todos los personajes juntos y solo afecta a torres, anillos y
 * barras: las piezas ya traen sus bordes suavizados. Se reserva para pantallas de densidad baja con tarjeta gráfica.
 */
export function shouldAntialias(density = globalThis.devicePixelRatio || 1, hardware: () => boolean = hasHardwareWebgl): boolean {
  return density < DENSE_SCREEN && hardware()
}
