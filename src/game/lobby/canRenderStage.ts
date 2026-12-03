let cachedSupport: boolean | undefined

/** Comprueba WebGL una sola vez y suelta el contexto de prueba (los móviles admiten pocos). */
export function canRenderStage(): boolean {
  if (cachedSupport === undefined) {
    cachedSupport = false
    if (typeof WebGLRenderingContext !== 'undefined') {
      try {
        const canvas = document.createElement('canvas')
        const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
        cachedSupport = gl !== null
        gl?.getExtension('WEBGL_lose_context')?.loseContext()
      } catch {
        cachedSupport = false
      }
    }
  }
  return cachedSupport
}
