import { Link } from 'react-router'
import type { Recipe } from '@/api'

type Props = {
  recipe: Recipe
}

// Un article de journal d'époque : titre centré, origine, petit filet, puis un paragraphe justifié
function RecipeCard({ recipe }: Props) {
  const totalTime = recipe.temps_preparation_min + recipe.temps_cuisson_min

  // Tous les ingrédients, écrits comme une phrase : "avocats mûrs, tomate, oignon rouge"
  const allIngredients = recipe.ingredients.map((ingredient) => ingredient.nom).join(', ')

  return (
    <Link
      to={`/recette/${recipe.id}`}
      className="group mb-6 block break-inside-avoid border-b border-trait pb-6 text-center"
    >
      <span className="block text-xl font-bold leading-snug group-hover:underline">{recipe.titre}</span>
      <span className="mt-1 block text-base text-gris">
        {recipe.pays}, {totalTime} min, {recipe.difficulte}
      </span>
      <span className="mx-auto my-3 block w-10 border-t border-encre" />
      <span className="block text-justify hyphens-auto">
        Pour {recipe.nb_personnes} personnes : {allIngredients}.
      </span>
    </Link>
  )
}

export default RecipeCard
