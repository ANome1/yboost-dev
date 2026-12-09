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

  // Devient true quand le lien a été copié
  const [copied, setCopied] = useState(false)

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
    return (
      <p>
        Cette recette n'existe pas ou a été supprimée.{' '}
        <Link to="/" className="underline">Voir toutes les recettes</Link>
      </p>
    )
  }

  if (!recipe) {
    return <p className="text-gris">Chargement de la recette…</p>
  }

  function share() {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
  }

  return (
    <article>
      <Link to="/" className="text-base hover:underline">← Toutes les recettes</Link>

      <h1 className="mt-6 border-t-2 border-encre pt-4 font-cursive text-4xl leading-normal sm:text-6xl sm:leading-normal">
        {recipe.titre}
      </h1>

      {/* Le chapô : l'essentiel en une phrase */}
      <p className="mt-4 text-xl font-bold leading-relaxed">
        {recipe.pays}, pour {recipe.nb_personnes} personnes. {recipe.temps_preparation_min} min de préparation,{' '}
        {recipe.temps_cuisson_min > 0 ? `${recipe.temps_cuisson_min} min de cuisson` : 'sans cuisson'}, niveau {recipe.difficulte}.
      </p>

      <p className="mt-3 text-base text-gris">Mots-clés : {recipe.tags.join(', ')}</p>

      {/* Actions : partage, note */}
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-encre py-3">
        <button onClick={share} className="border border-encre px-4 py-1.5 hover:bg-encre hover:text-papier">
          {copied ? 'Lien copié' : 'Copier le lien'}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-gris">Votre note</span>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setMyRating(star)}
              aria-label={`Noter ${star} sur 5`}
              className="text-3xl leading-none text-paprika"
            >
              {star <= myRating ? '★' : '☆'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-[2fr_1fr]">
        {/* L'encadré des ingrédients : à droite sur grand écran, en premier sur mobile */}
        <aside className="self-start border border-encre bg-papier-fonce p-5 md:order-last">
          <h2 className="mb-2 font-cursive text-2xl leading-normal">Ingrédients</h2>
          <ul>
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient.nom} className="flex justify-between gap-4 border-t border-encre/20 py-2">
                <span>{ingredient.nom}</span>
                <span className="text-right font-bold">{ingredient.quantite}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Le corps de l'article : les étapes, numérotées en paprika */}
        <section>
          <h2 className="mb-2 font-cursive text-2xl leading-normal">Préparation</h2>
          <ol>
            {recipe.etapes.map((step, index) => (
              <li key={step} className="mb-4 text-xl leading-relaxed">
                <span className="font-bold text-paprika">{index + 1}.</span> {step}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  )
}

export default RecipeDetail
