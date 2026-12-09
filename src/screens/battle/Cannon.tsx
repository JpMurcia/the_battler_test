import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { CannonPowerId } from '../../data/cannonPowers'
import { useTranslation } from '../../i18n/useTranslation'
import { useGameStore } from '../../state/useGameStore'
import { useEquippedPower } from './useEquippedPower'

const RING_RADIUS = 28
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
/** Lo que dura la estela y el golpe del botón tras disparar. */
const FIRE_FEEDBACK_MS = 1100

export function CannonIcon({ power, size = 42 }: { power: CannonPowerId; size?: number }) {
  return <img className="cannon-icon" src={`/ui/cannon/${power}.svg`} width={size} height={size} alt="" />
}

const powerStyle = (color: string) => ({ '--pw': color }) as CSSProperties

/**
 * specs/077: el cañón como una ficha alta con el dibujo del poder dentro de un anillo de carga.
 * Cargando se ve el porcentaje; al llenarse brilla y dice «¡Fuego!»; si una regla lo quita, queda tachado.
 */
export function CannonControl() {
  const { t } = useTranslation()
  const power = useEquippedPower()
  const disabledByRule = useGameStore((state) => state.rules?.noCannon === true)
  const ready = useGameStore((state) => state.specialCannon.rechargeRemaining <= 0)
  const pct = useGameStore(({ specialCannon: { rechargeRemaining, rechargeDurationSeconds } }) =>
    rechargeDurationSeconds > 0 ? Math.round((1 - rechargeRemaining / rechargeDurationSeconds) * 50) * 2 : 100,
  )
  const recharge = useGameStore((state) => state.specialCannon.rechargeDurationSeconds)
  const fired = useFiredFlag(ready)
  const state = disabledByRule ? 'off' : ready ? 'ready' : fired ? 'fired' : 'charging'
  const headline = { off: t('cannon.off'), ready: t('cannon.fire'), fired: t('cannon.recharging'), charging: `${pct} %` }[state]
  const subline = state === 'off' ? t('cannon.rule') : state === 'fired' ? `${Math.round(recharge)} s` : t(power.name)
  return (
    <button
      data-sfx="none"
      className={`battle-cannon battle-cannon--${state}`}
      style={powerStyle(power.color)}
      disabled={!ready || disabledByRule}
      aria-label={`${t('battle.cannon')}: ${t(power.name)}`}
      onClick={() => useGameStore.getState().activateSpecialCannon()}
    >
      <span className="battle-cannon__ring">
        <svg viewBox="0 0 66 66" aria-hidden="true">
          <circle className="battle-cannon__track" cx="33" cy="33" r={RING_RADIUS} />
          <circle className="battle-cannon__fill" cx="33" cy="33" r={RING_RADIUS} strokeDasharray={RING_LENGTH} strokeDashoffset={RING_LENGTH * (1 - (ready ? 1 : pct / 100))} />
        </svg>
        <CannonIcon power={power.id} />
      </span>
      <span className="battle-cannon__head">{headline}</span>
      <span className="battle-cannon__sub">{subline}</span>
    </button>
  )
}

/** Verdadero un momento justo después de disparar (el cañón pasa de listo a recargando). */
function useFiredFlag(ready: boolean): boolean {
  const [fired, setFired] = useState(false)
  const wasReady = useRef(ready)
  useEffect(() => {
    if (wasReady.current && !ready) {
      setFired(true)
      const timer = setTimeout(() => setFired(false), FIRE_FEEDBACK_MS)
      wasReady.current = ready
      return () => clearTimeout(timer)
    }
    wasReady.current = ready
  }, [ready])
  return fired
}

const SHOT: Record<CannonPowerId, (color: string) => ReactNode> = {
  base: (c) => (
    <>
      <path d="M0 70Q200 40 400 70" stroke={c} strokeWidth="10" fill="none" strokeLinecap="round" opacity=".85" />
      <circle cx="390" cy="70" r="16" fill={c} opacity=".9" />
    </>
  ),
  Knockback: (c) => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${120 + i * 80} 20q30 40 0 80`} stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" opacity={0.4 + i * 0.18} />
      ))}
    </>
  ),
  Weaken: (c) => (
    <>
      <path d="M0 70H400" stroke={c} strokeWidth="12" strokeDasharray="26 14" strokeLinecap="round" />
      {[260, 320, 370].map((x) => (
        <path key={x} d={`M${x} 40v24m-6-8l6 8 6-8`} stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" />
      ))}
    </>
  ),
  Freeze: (c) => (
    <>
      <path d="M0 72H400" stroke={c} strokeWidth="14" strokeLinecap="round" opacity=".7" />
      {[240, 290, 340, 385].map((x) => (
        <path key={x} d={`M${x - 12} 88L${x} 44L${x + 12} 88z`} fill="var(--ui-text-primary)" stroke={c} strokeWidth="3" />
      ))}
    </>
  ),
  Slow: (c) => (
    <>
      <path d="M0 76Q100 60 200 76T400 76" stroke={c} strokeWidth="14" fill="none" strokeLinecap="round" opacity=".8" />
      {[250, 320, 380].map((x) => (
        <ellipse key={x} cx={x} cy="86" rx="16" ry="6" fill={c} />
      ))}
    </>
  ),
  Curse: (c) => (
    <>
      <path d="M0 70C80 30 120 100 200 60S320 40 400 66" stroke={c} strokeWidth="9" fill="none" strokeLinecap="round" opacity=".85" />
      {[260, 330, 380].map((x) => (
        <circle key={x} cx={x} cy="40" r="7" fill="none" stroke={c} strokeWidth="3" />
      ))}
    </>
  ),
}

/**
 * specs/077: la estela del disparo cruza el carril con el color del poder. Va sobre el escenario, sin capturar toques,
 * y solo se monta un momento tras disparar (no hay repintados por fotograma).
 */
export function CannonShot() {
  const power = useEquippedPower()
  const ready = useGameStore((state) => state.specialCannon.rechargeRemaining <= 0)
  const fired = useFiredFlag(ready)
  if (!fired) return null
  return (
    <div className="battle-shot" aria-hidden="true">
      <svg viewBox="0 0 400 100" preserveAspectRatio="none">
        {SHOT[power.id](power.color)}
      </svg>
    </div>
  )
}
