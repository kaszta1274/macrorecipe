import type { Macros } from '../api/types'

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '')
}

interface MacroBadgesProps {
  macros: Macros
}

export function MacroBadges({ macros }: MacroBadgesProps) {
  return (
    <div className="flex flex-wrap gap-1.5 text-xs">
      <span className="badge badge-primary font-medium">
        {Math.round(macros.calories)} kcal
      </span>
      <span className="badge bg-base-200 text-base-content border-base-300">
        P {fmt(macros.protein)}g
      </span>
      <span className="badge bg-base-200 text-base-content border-base-300">
        F {fmt(macros.fat)}g
      </span>
      <span className="badge bg-base-200 text-base-content border-base-300">
        C {fmt(macros.carbohydrates)}g
      </span>
    </div>
  )
}
