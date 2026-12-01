import { UtensilsCrossed } from 'lucide-react'

interface BrandLogoProps {
  size?: 'sm' | 'lg'
}

export function BrandLogo({ size = 'sm' }: BrandLogoProps) {
  const isLarge = size === 'lg'
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex items-center justify-center rounded-lg bg-primary text-primary-content ${
          isLarge ? 'p-2' : 'p-1.5'
        }`}
      >
        <UtensilsCrossed className={isLarge ? 'size-6' : 'size-4'} aria-hidden="true" />
      </span>
      <span className={`font-bold tracking-tight ${isLarge ? 'text-3xl' : 'text-xl'}`}>
        MacroRecipe
      </span>
    </span>
  )
}
