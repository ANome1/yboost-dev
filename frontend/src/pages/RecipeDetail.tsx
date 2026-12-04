import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { API_URL, type Recipe } from '@/api'

function RecipeDetail() {
  // On récupère l'id dans l'URL : /recette/:id
  const { id } = useParams()

  // Recette reçue de l'API (null = pas encore chargée)
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [error, setError] = useState(false)

  // Note donnée par l'utilisateur (0 = pas encore noté)
  const [myRating, setMyRating] = useState(0)

  // On demande la recette à l'API quand la page s'ouvre
  useEffect(() => {
    fetch(`${API_URL}/recettes/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Recette introuvable') // par exemple une erreur 404
        return res.json()
      })
      .then((data: Recipe) => setRecipe(data))
      .catch(() => setError(true))
  }, [id])

  if (error) {
    return <p>Recette introuvable. <Link to="/" className="text-orange-600">Retour</Link></p>
  }

  if (!recipe) {
    return <p className="text-stone-500">Chargement...</p>
  }

  function share() {
    navigator.clipboard.writeText(window.location.href)
    alert('Lien copié !')
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <Link to="/" className="text-sm text-orange-600 hover:underline">← Retour</Link>

      <p className="mt-4 text-sm font-medium uppercase text-orange-600">
        {recipe.pays} · {recipe.categorie}
      </p>
      <h1 className="text-3xl font-bold">{recipe.titre}</h1>
      <p className="mb-4 text-stone-500">
        Préparation {recipe.temps_preparation_min} min · Cuisson {recipe.temps_cuisson_min} min ·{' '}
        {recipe.nb_personnes} personnes · <span className="capitalize">{recipe.difficulte}</span>
      </p>

      {/* Tags : végétarien, sans gluten, épicé... */}
      <div className="mb-6 flex flex-wrap gap-2">
        {recipe.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-orange-100 px-3 py-1 text-xs text-orange-700">
            {tag}
          </span>
        ))}
      </div>

      {/* Actions : partage, note */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button onClick={share} className="rounded-lg border border-orange-300 px-4 py-2 hover:bg-orange-50">
          🔗 Partager
        </button>

        <div className="sm:ml-auto">
          <span className="text-sm text-stone-500">Votre note : </span>
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} onClick={() => setMyRating(star)} className="text-2xl text-amber-400">
              {star <= myRating ? '★' : '☆'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="mb-2 text-lg font-semibold">Ingrédients</h2>
          <ul className="list-inside list-disc">
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient.nom}>
                {ingredient.nom} : {ingredient.quantite}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 text-lg font-semibold">Préparation</h2>
          <ol className="list-inside list-decimal">
            {recipe.etapes.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

export default RecipeDetail
