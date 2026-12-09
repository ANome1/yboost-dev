import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { API_URL, type Recipe } from '@/api'
import RecipeCard from '@/components/RecipeCard'

// Les rubriques du journal, dans l'ordre d'un repas (ancre = lien depuis le sommaire)
const sections = [
  { categorie: 'entrée', titre: 'Entrées', ancre: 'entrees' },
  { categorie: 'plat', titre: 'Plats', ancre: 'plats' },
  { categorie: 'dessert', titre: 'Desserts', ancre: 'desserts' },
  { categorie: 'boisson', titre: 'Boissons', ancre: 'boissons' },
]

function Home() {
  // Filtres choisis par l'utilisateur
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('')
  const [category, setCategory] = useState('')
  const [diet, setDiet] = useState('')

  // Données reçues de l'API (null = pas encore chargées)
  const [recipes, setRecipes] = useState<Recipe[] | null>(null)
  const [countries, setCountries] = useState<string[]>([])
  const [featured, setFeatured] = useState<Recipe | null>(null)
  const [error, setError] = useState(false)

  // Au premier affichage : on récupère toutes les recettes pour la liste des pays et la recette du jour
  useEffect(() => {
    fetch(`${API_URL}/recettes`)
      .then((res) => res.json())
      .then((data: Recipe[]) => {
        const allCountries = data.map((recipe) => recipe.pays)
        const uniqueCountries = [...new Set(allCountries)]
        setCountries(uniqueCountries.sort((a, b) => a.localeCompare(b)))

        // La recette du jour change chaque jour du mois
        setFeatured(data[new Date().getDate() % data.length])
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

  // Vrai dès qu'un filtre est utilisé : on cache alors la une pour montrer les résultats
  const filtering = search !== '' || country !== '' || category !== '' || diet !== ''

  // Un clic sur un pays du tour du monde : on filtre, puis on remonte voir les résultats
  function chooseCountry(name: string) {
    setCountry(name)
    window.scrollTo(0, 0)
  }

  function clearFilters() {
    setSearch('')
    setCountry('')
    setCategory('')
    setDiet('')
  }

  return (
    <div>
      <h1 className="sr-only">Recettes du monde entier</h1>

      {/* Recherche : un grand champ souligné, puis les trois filtres */}
      <div className="mb-10 flex flex-col gap-3 lg:flex-row lg:items-end">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Plat, ingrédient ou pays"
          aria-label="Chercher une recette"
          className="border-b-2 border-encre bg-transparent px-1 py-2 text-2xl placeholder:text-gris lg:flex-1"
        />
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          aria-label="Pays"
          className="border border-encre bg-papier px-3 py-2"
        >
          <option value="">Tous les pays</option>
          {countries.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Catégorie"
          className="border border-encre bg-papier px-3 py-2"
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
          aria-label="Régime"
          className="border border-encre bg-papier px-3 py-2"
        >
          <option value="">Tous les régimes</option>
          <option value="végétarien">Végétarien</option>
          <option value="vegan">Vegan</option>
          <option value="sans gluten">Sans gluten</option>
        </select>
        {filtering && (
          <button onClick={clearFilters} className="px-1 py-2 text-left underline">
            Tout effacer
          </button>
        )}
      </div>

      {error && (
        <p className="text-paprika">
          Les recettes n'ont pas pu être chargées : l'API ne répond pas sur {API_URL}. Lancez-la puis rechargez la page.
        </p>
      )}
      {!error && recipes === null && <p className="text-gris">Chargement des recettes…</p>}
      {!error && recipes?.length === 0 && (
        <p className="text-gris">Aucune recette ne correspond. Essayez un autre mot ou retirez un filtre.</p>
      )}

      {/* La une : la recette du jour, racontée comme l'article principal du journal */}
      {!error && !filtering && featured && recipes && (
        <section className="mb-10 grid gap-8 border-b-4 border-double border-encre pb-10 md:grid-cols-[2fr_1fr]">
          <article>
            <p className="text-center text-base text-gris">Recette du jour</p>
            <Link
              to={`/recette/${featured.id}`}
              className="block break-words text-center font-cursive text-4xl leading-normal hover:underline sm:text-6xl sm:leading-normal"
            >
              {featured.titre}
            </Link>
            <p className="mx-auto mt-3 max-w-2xl text-center text-xl font-bold leading-relaxed">
              {featured.pays}, pour {featured.nb_personnes} personnes. {featured.temps_preparation_min} min de préparation,{' '}
              {featured.temps_cuisson_min > 0 ? `${featured.temps_cuisson_min} min de cuisson` : 'sans cuisson'}, niveau{' '}
              {featured.difficulte}.
            </p>

            {/* Les étapes en deux colonnes justifiées ; la première commence par une grande lettrine */}
            <div className="mt-6 gap-8 border-t border-encre pt-6 text-justify hyphens-auto sm:columns-2 [column-rule:1px_solid_var(--color-trait)]">
              {featured.etapes.map((step, index) => (
                <p
                  key={step}
                  className={
                    index === 0
                      ? 'mb-3 first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.85] first-letter:text-paprika'
                      : 'mb-3'
                  }
                >
                  {step}
                </p>
              ))}
            </div>
            <Link to={`/recette/${featured.id}`} className="font-bold underline">
              Lire la recette complète
            </Link>
          </article>

          <aside className="md:border-l md:border-trait md:pl-8">
            {/* Encadré : les ingrédients de la recette du jour */}
            <div className="border border-encre bg-papier-fonce p-4">
              <h2 className="mb-2 text-center font-cursive text-2xl leading-normal">Il vous faut</h2>
              <ul>
                {featured.ingredients.map((ingredient) => (
                  <li key={ingredient.nom} className="flex justify-between gap-3 border-t border-encre/20 py-1.5 text-base">
                    <span>{ingredient.nom}</span>
                    <span className="text-right font-bold">{ingredient.quantite}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sommaire : un lien vers chaque rubrique, avec le nombre de recettes */}
            <h2 className="mt-8 mb-2 text-center font-cursive text-2xl leading-normal">Au sommaire</h2>
            <ul>
              {sections.map((section) => (
                <li key={section.ancre} className="flex justify-between border-t border-trait py-1.5">
                  <a href={`#${section.ancre}`} className="hover:underline">{section.titre}</a>
                  <span className="text-gris">
                    {recipes.filter((recipe) => recipe.categorie === section.categorie).length}
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </section>
      )}

      {/* Le tour du monde : tous les pays, un clic choisit le pays */}
      {!error && !filtering && countries.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-2 text-center font-cursive text-3xl leading-normal">Le tour du monde</h2>
          <p className="text-justify leading-relaxed">
            {countries.map((c, index) => (
              <span key={c}>
                <button onClick={() => chooseCountry(c)} className="hover:text-paprika hover:underline">
                  {c}
                </button>
                {index < countries.length - 1 ? ', ' : '.'}
              </span>
            ))}
          </p>
        </section>
      )}

      {/* Une rubrique par catégorie : Entrées, Plats, Desserts, Boissons */}
      {!error && recipes && sections.map((section) => {
        const sectionRecipes = recipes.filter((recipe) => recipe.categorie === section.categorie)

        // On n'affiche pas une rubrique vide
        if (sectionRecipes.length === 0) return null

        return (
          <section key={section.categorie} id={section.ancre} className="mb-12 scroll-mt-4">
            <h2 className="border-y border-encre py-1 text-center font-cursive text-3xl leading-normal">
              {section.titre}
            </h2>
            <p className="mt-1 mb-6 text-center text-base text-gris">
              {sectionRecipes.length} {sectionRecipes.length > 1 ? 'recettes' : 'recette'}
            </p>

            {/* Les articles en colonnes étroites, séparées par un filet, comme dans un journal */}
            <div className="gap-8 sm:columns-2 lg:columns-3 [column-rule:1px_solid_var(--color-trait)]">
              {sectionRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default Home
