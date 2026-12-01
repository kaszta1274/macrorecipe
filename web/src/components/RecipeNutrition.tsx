import type { Macros, RecipeIngredientItem } from '../api/types'

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '')
}

function MacroStats({ title, subtitle, macros }: { title: string; subtitle: string; macros: Macros }) {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body p-4 gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">{title}</h2>
          <span className="text-xs text-base-content/60">{subtitle}</span>
        </div>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="bg-primary/10 rounded-box p-2.5">
            <div className="text-xs text-base-content/70">Calories</div>
            <div className="text-lg font-bold text-primary">{Math.round(macros.calories)}</div>
            <div className="text-[11px] text-base-content/60">kcal</div>
          </div>
          <div className="bg-base-200 rounded-box p-2.5">
            <div className="text-xs text-base-content/70">Protein</div>
            <div className="text-lg font-bold">{fmt(macros.protein)}</div>
            <div className="text-[11px] text-base-content/60">g</div>
          </div>
          <div className="bg-base-200 rounded-box p-2.5">
            <div className="text-xs text-base-content/70">Fat</div>
            <div className="text-lg font-bold">{fmt(macros.fat)}</div>
            <div className="text-[11px] text-base-content/60">g</div>
          </div>
          <div className="bg-base-200 rounded-box p-2.5">
            <div className="text-xs text-base-content/70">Carbs</div>
            <div className="text-lg font-bold">{fmt(macros.carbohydrates)}</div>
            <div className="text-[11px] text-base-content/60">g</div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface RecipeNutritionProps {
  portions: number
  macrosPerPortion: Macros
  macrosTotal: Macros
  ingredients: RecipeIngredientItem[]
}

export function RecipeNutrition({
  portions,
  macrosPerPortion,
  macrosTotal,
  ingredients,
}: RecipeNutritionProps) {
  return (
    <>
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MacroStats title="Per Portion" subtitle="1 serving" macros={macrosPerPortion} />
        <MacroStats
          title="Whole Recipe"
          subtitle={`${portions} ${portions === 1 ? 'portion' : 'portions'}`}
          macros={macrosTotal}
        />
      </section>

      <section className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body gap-3">
          <h2 className="card-title text-xl">Ingredients</h2>
          {ingredients.length === 0 ? (
            <p className="text-sm text-base-content/60">No ingredients listed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Ingredient</th>
                    <th className="text-right">Amount</th>
                    <th className="text-right">Calories</th>
                    <th className="text-right">Protein</th>
                    <th className="text-right">Fat</th>
                    <th className="text-right">Carbs</th>
                  </tr>
                </thead>
                <tbody>
                  {ingredients.map((ing) => {
                    const p = round1((ing.protein * ing.amount) / 100)
                    const f = round1((ing.fat * ing.amount) / 100)
                    const c = round1((ing.carbohydrates * ing.amount) / 100)
                    const kcal = Math.round(4 * p + 9 * f + 4 * c)
                    return (
                      <tr key={ing.ingredient_id}>
                        <td className="font-medium">{ing.ingredient_name}</td>
                        <td className="text-right">{fmt(ing.amount)} g</td>
                        <td className="text-right">{kcal} kcal</td>
                        <td className="text-right">{fmt(p)} g</td>
                        <td className="text-right">{fmt(f)} g</td>
                        <td className="text-right">{fmt(c)} g</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
