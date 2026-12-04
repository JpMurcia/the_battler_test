import { tn } from '../../i18n/content'
import { CATS } from '../../data/cats'
import { UnitPortrait } from './UnitPortrait'
import type { CSSProperties } from 'react'
import { rarityColor } from '../heroes/heroTypes'
import './panels.css'

export const catOf = (catId: string) => CATS.find((cat) => cat.id === catId)
export const rarityStyle = (catId: string) => ({ '--hero-rarity': rarityColor(catOf(catId)?.rarity ?? 'Normal') }) as CSSProperties

/** Retratos enmarcados por rareza; con `size`, completa con huecos. Con `onPick`, cada uno es un botón. */
export function UnitSlots({ catIds, size = 0, onPick, pickLabel }: { catIds: string[]; size?: number; onPick?: (catId: string) => void; pickLabel?: string }) {
  return (
    <ul className="slots">
      {catIds.map((catId) => {
        const name = tn(catOf(catId)?.name) ?? catId
        return (
          <li key={catId} className="slot" style={rarityStyle(catId)} title={name}>
            {onPick ? (
              <button onClick={() => onPick(catId)} aria-label={`${pickLabel} ${name}`}>
                <UnitPortrait catId={catId} role="ally" />
              </button>
            ) : (
              <>
                <UnitPortrait catId={catId} role="ally" />
                <span className="sr-only">{name}</span>
              </>
            )}
          </li>
        )
      })}
      {Array.from({ length: Math.max(0, size - catIds.length) }, (_unused, index) => (
        <li key={index} className="slot slot--empty" aria-hidden="true" />
      ))}
    </ul>
  )
}
