import { Component, lazy, Suspense, type ReactNode } from 'react'
import { canRenderStage } from '../../game/lobby/canRenderStage'
import type { LobbyStageProps } from '../../game/lobby/LobbyStage'

const LobbyStage = lazy(() => import('../../game/lobby/LobbyStage'))

/** Un fallo de la escena nunca tumba la pantalla: queda el fondo fijo (FR-013). */
export class StageBoundary extends Component<{ children: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFail?.()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function LazyStage({ onFail, ...props }: LobbyStageProps & { onFail?: () => void }) {
  return (
    <div className="lobby-stage" aria-hidden="true">
      {canRenderStage() && (
        <StageBoundary onFail={onFail}>
          <Suspense fallback={null}>
            <LobbyStage {...props} />
          </Suspense>
        </StageBoundary>
      )}
    </div>
  )
}
