import { tn } from '../../i18n/content'
import { Info, X, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { audio } from '../../audio/audioEngine'
import { CATS, type Cat } from '../../data/cats'
import { getDeployCost } from '../../data/deployCost'
import { getRuleDeployBlock } from '../../data/stageRules'
import { useTranslation } from '../../i18n/useTranslation'
import { useGameStore } from '../../state/useGameStore'
import { MAX_ACTIVE_TEAM_SIZE, useMetaStore } from '../../state/useMetaStore'
import { UnitPortrait } from '../shared/UnitPortrait'

const LONG_PRESS_MS = 450
/** Aguanta más de 20 golpes de los suyos: está para recibir, no para pegar. */
const isWall = (cat: Cat) => cat.attackType === 'Single' && cat.hp >= cat.damage * 20

function DeployCard({ cat, infoMode, onInfo }: { cat: Cat; infoMode: boolean; onInfo: () => void }) {
  const { t } = useTranslation()
  const levelId = useGameStore((state) => state.levelId)
  const cost = getDeployCost(cat.cost, levelId)
  // Medio segundo de resolución: la cuenta se lee bien y no repinta por fotograma.
  const wait = useGameStore((state) => Math.ceil((state.deployCooldowns[cat.id] ?? 0) * 2) / 2)
  const affordable = useGameStore((state) => state.energy.current >= cost)
  // specs/066: una regla de la etapa lo impide (rareza, coste, una vez, máximo en el campo).
  const ruleBlocked = useGameStore(
    (state) => state.rules !== undefined && getRuleDeployBlock(state.rules, cat, state.deployedCatIds, state.units.filter((unit) => unit.team === 'Player').length) !== null,
  )
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const heldRef = useRef(false)
  useEffect(() => () => clearTimeout(timerRef.current), [])

  const ready = wait <= 0 && affordable && !ruleBlocked
  const status = ruleBlocked ? t('rule.blocked') : wait > 0 ? t('battle.recharging') : affordable ? '' : t('battle.noEnergy')
  const cancelHold = () => clearTimeout(timerRef.current)
  return (
    <button
      data-sfx="none"
      className={`deploy-card${ruleBlocked ? ' deploy-card--poor deploy-card--ruled' : wait > 0 ? ' deploy-card--wait' : affordable ? '' : ' deploy-card--poor'}`}
      aria-label={[tn(cat.name), `${t('battle.cost')} ${cost}`, status].filter(Boolean).join(', ')}
      aria-disabled={!ready && !infoMode}
      aria-keyshortcuts="i"
      onPointerDown={() => {
        heldRef.current = false
        cancelHold()
        timerRef.current = setTimeout(() => {
          heldRef.current = true
          onInfo()
        }, LONG_PRESS_MS)
      }}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => event.key.toLowerCase() === 'i' && onInfo()}
      onClick={() => {
        if (heldRef.current) {
          heldRef.current = false
          return
        }
        if (infoMode) onInfo()
        // specs/055: el despliegue suena desde el store; el rechazo, aquí.
        else if (!ready || !useGameStore.getState().deployUnit(cat.id)) audio.play('denied')
      }}
    >
      <span className="deploy-card__art">
        <UnitPortrait catId={cat.id} role="ally" />
      </span>
      <span className="deploy-card__name">{tn(cat.name)}</span>
      <span className="deploy-card__cost">
        <Zap size={14} aria-hidden="true" />
        {cost}
      </span>
      {wait > 0 && (
        <span className="deploy-card__wait" aria-hidden="true">
          <b>{Math.ceil(wait)}</b>
          <span className="progress-bar">
            <span className="progress-bar__fill" style={{ width: `${Math.max(0, 100 - (wait / Math.max(cat.cooldownSeconds, 0.5)) * 100)}%` }} />
          </span>
        </span>
      )}
    </button>
  )
}

/** Quién es y contra quién sirve, sin cifras (FR-018). No detiene la batalla ni roba el foco. */
function UnitInfo({ cat, onClose }: { cat: Cat; onClose: () => void }) {
  const { t } = useTranslation()
  const abilities = [
    ...(cat.abilities ?? []).map((ability) => {
      const against = 'targetClassifications' in ability ? ` ${ability.targetClassifications.map((id) => t(`trait.${id}`)).join(', ')}` : ''
      return t(`ability.kind.${ability.kind}`) + against
    }),
    ...(cat.appliesEffect ? [t(`ability.${cat.appliesEffect.type}`)] : []),
    ...(cat.immuneEffects?.length || cat.immuneAbilities?.length
      ? [`${t('ability.immune')}: ${[...(cat.immuneEffects ?? []).map((id) => t(`ability.${id}`)), ...(cat.immuneAbilities ?? []).map((id) => t(`ability.kind.${id}`))].join(', ')}`]
      : []),
  ]
  return (
    <section className="unit-info" aria-label={tn(cat.name)} role="status">
      <div className="unit-info__head">
        <b>{tn(cat.name)}</b>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label={`${t('ui.close')} ${tn(cat.name)}`}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <p>
        {t('battle.role')}: <b>{t(isWall(cat) ? 'role.wall' : `role.${cat.attackType}`)}</b>
      </p>
      <p>
        {t('heroes.trait')}: <b>{t(`trait.${cat.classification}`)}</b>
      </p>
      {abilities.length > 0 ? (
        <ul>
          {abilities.map((text, index) => (
            <li key={index}>{text}</li>
          ))}
        </ul>
      ) : (
        <p>{t('battle.noAbilities')}</p>
      )}
    </section>
  )
}

/** specs/066 (cinta): los gatos llegan solos; tocar uno lo despliega gratis. */
function ConveyorCards() {
  const { t } = useTranslation()
  const cards = useGameStore((state) => state.conveyor?.cards)
  if (!cards) return null
  return (
    <div className="deploy-cards deploy-cards--conveyor" role="group" aria-label={t('rule.conveyor')}>
      {cards.map((catId, index) => {
        const cat = CATS.find((candidate) => candidate.id === catId)
        if (!cat) return null
        return (
          <button
            key={`${index}-${catId}`}
            data-sfx="none"
            className="deploy-card"
            aria-label={tn(cat.name)}
            onClick={() => {
              if (!useGameStore.getState().deployUnit(cat.id)) audio.play('denied')
            }}
          >
            <span className="deploy-card__art">
              <UnitPortrait catId={cat.id} role="ally" />
            </span>
            <span className="deploy-card__name">{tn(cat.name)}</span>
          </button>
        )
      })}
    </div>
  )
}

export function DeployBar() {
  const { t } = useTranslation()
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const team = useMetaStore((state) => state.activeTeamCatIds)
  const fixedTeam = useGameStore((state) => state.rules?.fixedTeam?.catIds)
  const conveyor = useGameStore((state) => state.rules?.conveyor !== undefined)
  const [infoMode, setInfoMode] = useState(false)
  const [infoId, setInfoId] = useState<string | null>(null)
  const infoCat = CATS.find((cat) => cat.id === infoId)

  // specs/023 (FR-016): los equipos heredados de más de 6 se recortan.
  // specs/066: con equipo fijo se juega con esos gatos, los tengas o no.
  const cats = fixedTeam
    ? CATS.filter((cat) => fixedTeam.includes(cat.id))
    : CATS.filter((cat) => cat.id in ownedCats && (team.length === 0 || team.includes(cat.id))).slice(0, MAX_ACTIVE_TEAM_SIZE)
  const close = () => setInfoId(null)
  return (
    <div className="deploy" onKeyDown={(event) => event.key === 'Escape' && (close(), setInfoMode(false))}>
      {infoCat && <UnitInfo cat={infoCat} onClose={close} />}
      {conveyor ? (
        <ConveyorCards />
      ) : (
        <div className="deploy-cards" role="group" aria-label={t('battle.deploy')}>
          {cats.map((cat) => (
            <DeployCard key={cat.id} cat={cat} infoMode={infoMode} onInfo={() => setInfoId(cat.id)} />
          ))}
        </div>
      )}
      <button
        className={`btn btn-icon deploy__info${infoMode ? ' btn-primary' : ''}`}
        aria-label={t('battle.info')}
        aria-pressed={infoMode}
        title={t('battle.infoHint')}
        onClick={() => {
          setInfoMode(!infoMode)
          close()
        }}
      >
        <Info size={18} aria-hidden="true" />
      </button>
    </div>
  )
}
