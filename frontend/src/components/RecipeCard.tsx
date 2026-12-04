import { Link } from 'react-router'
import type { Recipe } from '@/api'

type Props = {
  recipe: Recipe
}

function RecipeCard({ recipe }: Props) {
  const totalTime = recipe.temps_preparation_min + recipe.temps_cuisson_min

  return (
    <Link
      to={`/recette/${recipe.id}`}
      className="block rounded-xl border border-orange-100 bg-white p-4 shadow-sm hover:shadow-md"
    >
      <p className="mb-1 text-xs font-medium uppercase text-orange-600">
        {recipe.pays} · {recipe.categorie}
      </p>
      <h2 className="mb-3 font-semibold">{recipe.titre}</h2>

      <div className="flex gap-3 text-xs text-stone-500">
        <span>⏱ {totalTime} min</span>
        <span>👥 {recipe.nb_personnes} pers.</span>
        <span className="capitalize">{recipe.difficulte}</span>
      </div>
    </Link>
  )
}

export default RecipeCard
