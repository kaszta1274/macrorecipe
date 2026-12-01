import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/client'
import {
  addRecipeIngredient,
  createRecipe,
  deleteRecipeImage,
  deleteRecipeIngredient,
  getRecipe,
  updateRecipe,
  updateRecipeIngredient,
  uploadRecipeImage,
} from '../api/recipes'
import { RecipeImagePicker } from '../components/RecipeImagePicker'
import {
  RecipeIngredientEditor,
  type DraftIngredient,
} from '../components/RecipeIngredientEditor'
import { useAuth } from '../context/useAuth'

export function RecipeFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const { user } = useAuth()
  const navigate = useNavigate()

  const [loadedId, setLoadedId] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [forbidden, setForbidden] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [portions, setPortions] = useState('1')
  const [instructions, setInstructions] = useState('')
  const [ingredients, setIngredients] = useState<DraftIngredient[]>([])
  const initialAmountsRef = useRef<Map<string, number>>(new Map())

  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [removeExistingImage, setRemoveExistingImage] = useState(false)

  // Remember a newly created recipe ID so retrying after a partial ingredient/image error updates instead of duplicating.
  const createdIdRef = useRef<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const loading = isEdit && loadedId !== id

  useEffect(() => {
    if (!id) return
    let active = true

    getRecipe(id)
      .then((recipe) => {
        if (!active) return
        const canEdit = user?.id === recipe.author.id || user?.role === 'admin'
        if (!canEdit) {
          setForbidden(true)
          setLoadError(null)
          return
        }
        setForbidden(false)
        setLoadError(null)
        setName(recipe.name)
        setDescription(recipe.description)
        setPortions(String(recipe.portions))
        setInstructions(recipe.instructions)
        setExistingImageUrl(recipe.image_url)
        setImageFile(null)
        setRemoveExistingImage(false)

        const drafts: DraftIngredient[] = recipe.ingredients.map((ing) => ({
          ingredientId: ing.ingredient_id,
          name: ing.ingredient_name,
          protein: ing.protein,
          fat: ing.fat,
          carbohydrates: ing.carbohydrates,
          amount: String(ing.amount),
        }))
        setIngredients(drafts)

        const map = new Map<string, number>()
        for (const ing of recipe.ingredients) {
          map.set(ing.ingredient_id, ing.amount)
        }
        initialAmountsRef.current = map
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(err instanceof ApiError ? err.message : 'Failed to load recipe.')
      })
      .finally(() => {
        if (active) setLoadedId(id)
      })

    return () => {
      active = false
    }
  }, [id, user?.id, user?.role])

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitError(null)

    const parsedPortions = Number.parseInt(portions, 10)
    if (!Number.isInteger(parsedPortions) || parsedPortions < 1 || parsedPortions > 100) {
      setSubmitError('Portions must be a whole number between 1 and 100.')
      return
    }

    for (const item of ingredients) {
      const grams = Number(item.amount)
      if (!Number.isFinite(grams) || grams <= 0) {
        setSubmitError(`Enter a valid amount (> 0 g) for ${item.name}.`)
        return
      }
    }

    setSubmitting(true)
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        instructions: instructions.trim(),
        portions: parsedPortions,
      }

      let recipeId = id ?? createdIdRef.current
      if (recipeId) {
        await updateRecipe(recipeId, payload)
      } else {
        const created = await createRecipe(payload)
        recipeId = created.id
        createdIdRef.current = created.id
      }

      // Sync ingredients against what is already saved on the server.
      const prevMap = initialAmountsRef.current
      const nextMap = new Map<string, number>()
      for (const item of ingredients) {
        nextMap.set(item.ingredientId, Number(item.amount))
      }

      const ops: Promise<void>[] = []
      for (const [ingId] of prevMap) {
        if (!nextMap.has(ingId)) {
          ops.push(deleteRecipeIngredient(recipeId, ingId))
        }
      }
      for (const [ingId, amount] of nextMap) {
        const prevAmount = prevMap.get(ingId)
        if (prevAmount === undefined) {
          ops.push(addRecipeIngredient(recipeId, ingId, amount))
        } else if (prevAmount !== amount) {
          ops.push(updateRecipeIngredient(recipeId, ingId, amount))
        }
      }
      await Promise.all(ops)
      initialAmountsRef.current = nextMap

      if (imageFile) {
        const uploaded = await uploadRecipeImage(recipeId, imageFile)
        setExistingImageUrl(uploaded.image_url)
        setImageFile(null)
      } else if (removeExistingImage && existingImageUrl) {
        await deleteRecipeImage(recipeId)
        setExistingImageUrl(null)
        setRemoveExistingImage(false)
      }

      navigate(`/recipes/${recipeId}`, { replace: true })
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Could not save recipe.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading" />
      </div>
    )
  }

  if (forbidden) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-sm max-w-lg mx-auto">
        <div className="card-body items-center text-center py-12">
          <h1 className="card-title text-2xl">Access denied</h1>
          <p className="text-base-content/70">You do not have permission to edit this recipe.</p>
          <Link to={id ? `/recipes/${id}` : '/'} className="btn btn-primary btn-sm mt-2">
            Back to Recipe
          </Link>
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto">
        <div role="alert" className="alert alert-error alert-soft">
          <span>{loadError}</span>
        </div>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft className="size-4" />
          Back to Explore
        </Link>
      </div>
    )
  }

  const backTo = id ? `/recipes/${id}` : '/'
  const parsedPortions = Math.max(1, Number.parseInt(portions, 10) || 1)

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link to={backTo} className="btn btn-ghost btn-xs mb-1 -ml-2">
            <ArrowLeft className="size-3.5" />
            {isEdit ? 'Back to Recipe' : 'Back to Explore'}
          </Link>
          <h1 className="text-2xl font-bold">{isEdit ? 'Edit Recipe' : 'New Recipe'}</h1>
        </div>
      </div>

      {submitError && (
        <div role="alert" className="alert alert-error alert-soft text-sm">
          <span>{submitError}</span>
        </div>
      )}

      <section className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body gap-3">
          <h2 className="card-title text-lg">Details</h2>

          <fieldset className="fieldset">
            <label className="label" htmlFor="recipe-name">
              Name
            </label>
            <input
              id="recipe-name"
              type="text"
              className="input w-full"
              placeholder="e.g. Chicken and Rice Bowl"
              minLength={2}
              maxLength={100}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label className="label mt-2" htmlFor="recipe-description">
              Description
            </label>
            <textarea
              id="recipe-description"
              className="textarea w-full"
              rows={2}
              placeholder="Short summary of the dish..."
              minLength={2}
              maxLength={1000}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label className="label mt-2" htmlFor="recipe-portions">
              Portions
            </label>
            <input
              id="recipe-portions"
              type="number"
              className="input w-32"
              min={1}
              max={100}
              required
              value={portions}
              onChange={(e) => setPortions(e.target.value)}
            />

            <label className="label mt-2" htmlFor="recipe-instructions">
              Instructions
            </label>
            <textarea
              id="recipe-instructions"
              className="textarea w-full"
              rows={5}
              placeholder="Step-by-step preparation instructions..."
              minLength={2}
              maxLength={2000}
              required
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </fieldset>
        </div>
      </section>

      <RecipeImagePicker
        existingImageUrl={existingImageUrl}
        file={imageFile}
        removeExisting={removeExistingImage}
        onSelectFile={(picked) => {
          setImageFile(picked)
          setRemoveExistingImage(false)
        }}
        onRemoveImage={() => {
          setImageFile(null)
          setRemoveExistingImage(true)
        }}
      />

      <RecipeIngredientEditor
        items={ingredients}
        portions={parsedPortions}
        onChange={setIngredients}
      />

      <div className="flex items-center justify-end gap-3">
        <Link to={backTo} className="btn btn-ghost">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <Save className="size-4" />
          )}
          {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Create recipe'}
        </button>
      </div>
    </form>
  )
}
