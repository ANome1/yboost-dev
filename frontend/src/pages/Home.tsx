import { useEffect, useState } from 'react'
import { API_URL, type Recipe } from '@/api'
import RecipeCard from '@/components/RecipeCard'

function Home() {
  // Filtres choisis par l'utilisateur
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('')
  const [category, setCategory] = useState('')
  const [diet, setDiet] = useState('')

  // Données reçues de l'API (null = pas encore chargées)
  const [recipes, setRecipes] = useState<Recipe[] | null>(null)
  const [countries, setCountries] = useState<string[]>([])
  const [error, setError] = useState(false)

  // Au premier affichage : on récupère toutes les recettes pour remplir la liste des pays
  useEffect(() => {
    fetch(`${API_URL}/recettes`)
      .then((res) => res.json())
      .then((data: Recipe[]) => {
        const allCountries = data.map((recipe) => recipe.pays)
        const uniqueCountries = [...new Set(allCountries)]
        setCountries(uniqueCountries.sort((a, b) => a.localeCompare(b)))
      })
      .catch(() => setError(true))
  }, [])

  // À chaque changement de filtre : on redemande les recettes à l'API
  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set('recherche', search)
    if (country) params.set('pays', country)
    if (category) params.set('categorie', category)
    if (diet) params.set('regime', diet)

    // Si un filtre change avant la réponse, on ignore l'ancienne réponse
    let ignore = false

    fetch(`${API_URL}/recettes?${params}`)
      .then((res) => res.json())
      .then((data: Recipe[]) => {
        if (!ignore) {
          setRecipes(data)
          setError(false)
        }
      })
      .catch(() => {
        if (!ignore) setError(true)
      })

    return () => {
      ignore = true
    }
  }, [search, country, category, diet])

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Recettes du monde entier</h1>

      <div className="mb-6 flex flex-col gap-2 md:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nom, ingrédient ou pays..."
          className="flex-1 rounded-lg border border-orange-200 bg-white px-3 py-2"
        />
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="rounded-lg border border-orange-200 bg-white px-3 py-2"
        >
          <option value="">Tous les pays</option>
          {countries.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-orange-200 bg-white px-3 py-2"
        >
          <option value="">Toutes les catégories</option>
          <option value="entrée">Entrée</option>
          <option value="plat">Plat</option>
          <option value="dessert">Dessert</option>
          <option value="boisson">Boisson</option>
        </select>
        <select
          value={diet}
          onChange={(e) => setDiet(e.target.value)}
          className="rounded-lg border border-orange-200 bg-white px-3 py-2"
        >
          <option value="">Tous les régimes</option>
          <option value="végétarien">Végétarien</option>
          <option value="vegan">Vegan</option>
          <option value="sans gluten">Sans gluten</option>
        </select>
      </div>

      {error && (
        <p className="text-red-600">Impossible de joindre l'API. Vérifie qu'elle est lancée sur {API_URL}.</p>
      )}
      {!error && recipes === null && <p className="text-stone-500">Chargement...</p>}
      {!error && recipes?.length === 0 && <p className="text-stone-500">Aucune recette trouvée.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {!error && recipes?.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  )
}

export default Home
