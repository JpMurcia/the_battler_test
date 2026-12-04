import { Castle, Heart, Pause, ShieldCheck, Target, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { useGameStore } from '../../state/useGameStore'
import { useMetaStore } from '../../state/useMetaStore'

/** Los selectores devuelven enteros: el HUD solo se repinta cuando cambia lo que se lee (Constitución § VI). */
function Bar({ value, max, tone = '' }: { value: number; max: number; tone?: string }) {
  return (
    <span className="progress-bar" aria-hidden="true">
      <span className={`progress-bar__fill${tone}`} style={{ width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%` }} />
    </span>
  )
}

function Readout({ icon, label, value, max, tone }: { icon: ReactNode; label: string; value: number; max: number; tone?: string }) {
  return (
    <div className="hud-chip battle-readout" title={label}>
      {icon}
      <span className="sr-only">{label}: </span>
      <span className="battle-readout__value">
        {value}/{max}
      </span>
      <Bar value={value} max={max} tone={tone} />
    </div>
  )
}

export function PlayerBaseReadout() {
  const { t } = useTranslation()
  const hp = useGameStore((state) => Math.max(0, Math.ceil(state.playerBase.hp)))
  const max = useGameStore((state) => state.playerBase.maxHp)
  return <Readout icon={<Heart size={16} aria-hidden="true" color="var(--ui-accent-info)" />} label={t('battle.playerBase')} value={hp} max={max} />
}

export function EnemyBaseReadout() {
  const { t } = useTranslation()
  const hp = useGameStore((state) => Math.max(0, Math.ceil(state.enemyBase.hp)))
  const max = useGameStore((state) => state.enemyBase.maxHp)
  const barrier = useGameStore((state) => state.bossBarrierActive)
  const icon = barrier ? (
    <span role="img" aria-label={t('battle.barrier')} className="battle-readout__barrier">
      <ShieldCheck size={18} aria-hidden="true" />
    </span>
  ) : (
    <Castle size={16} aria-hidden="true" color="var(--ui-accent-danger)" />
  )
  return <Readout icon={icon} label={t('battle.enemyBase')} value={hp} max={max} tone=" progress-bar__fill--danger" />
}

export function EnergyReadout() {
  const { t } = useTranslation()
  const current = useGameStore((state) => Math.floor(state.energy.current))
  const max = useGameStore((state) => Math.floor(state.energy.max))
  return <Readout icon={<Zap size={16} aria-hidden="true" color="var(--ui-accent-gold)" />} label={t('battle.energy')} value={current} max={max} tone=" progress-bar__fill--gold" />
}

/** specs/029 (US1) y specs/041: cañón con el efecto de su cabeza. */
export function CannonControl() {
  const { t } = useTranslation()
  const ready = useGameStore((state) => state.specialCannon.rechargeRemaining <= 0)
  const pct = useGameStore(({ specialCannon: { rechargeRemaining, rechargeDurationSeconds } }) =>
    rechargeDurationSeconds > 0 ? Math.round((1 - rechargeRemaining / rechargeDurationSeconds) * 50) * 2 : 100,
  )
  const head = useMetaStore((state) => state.ototoBuildings.cannonHead)
  const effect = head && t(head === 'Knockback' ? 'ability.kind.Knockback' : `ability.${head}`)
  return (
    <button data-sfx="none" className={`btn battle-cannon${ready ? ' btn-primary' : ''}`} disabled={!ready} onClick={() => useGameStore.getState().activateSpecialCannon()}>
      <Target size={16} aria-hidden="true" />
      <span>{effect ? `${t('battle.cannon')} · ${effect}` : t('battle.cannon')}</span>
      <Bar value={pct} max={100} tone=" progress-bar__fill--gold" />
    </button>
  )
}

/** specs/029 (US2): x1/x2 escalan el tiempo simulado; la pausa lo detiene. */
export function SpeedControls() {
  const { t } = useTranslation()
  const speed = useGameStore((state) => state.speedMultiplier)
  return (
    <div className="battle-speed" role="group" aria-label={t('battle.speed')}>
      {([1, 2] as const).map((value) => (
        <button key={value} className={`btn${speed === value ? ' btn-primary' : ''}`} aria-pressed={speed === value} onClick={() => useGameStore.getState().setSpeedMultiplier(value)}>
          x{value}
        </button>
      ))}
      <button className="btn btn-icon" aria-label={t('battle.pause')} onClick={() => useGameStore.getState().setPaused(true)}>
        <Pause size={18} aria-hidden="true" />
      </button>
    </div>
  )
}
