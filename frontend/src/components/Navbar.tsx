import { Link } from 'react-router'

// La date du jour, écrite en français : "mercredi 9 décembre 2026"
const now = new Date()
const today = now.toLocaleDateString('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

// Le numéro du journal : le jour de l'année (le 1er janvier, c'est le n° 1)
const startOfYear = new Date(now.getFullYear(), 0, 1)
const issue = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000)) + 1

// L'en-tête du journal "Le Mijoteur" (clin d'œil au Moniteur universel, un journal d'époque) : le titre entre deux "oreilles", un gros filet, puis la ligne du numéro
function Navbar() {
  return (
    <header className="mx-auto max-w-5xl px-4 pt-6">
      <div className="flex items-center justify-between gap-6">
        <p className="hidden w-44 shrink-0 border border-encre p-2 text-center text-sm leading-snug lg:block">
          Journal universel des cuisines du monde
        </p>

        <Link to="/" className="flex-1 pt-2 pb-10 text-center font-cursive text-5xl leading-normal sm:text-7xl sm:leading-normal">
          Le Mijoteur
        </Link>

        <p className="hidden w-44 shrink-0 border border-encre p-2 text-center text-sm leading-snug lg:block">
          Édition du jour, gratuite et sans abonnement
        </p>
      </div>

      <div className="border-t-4 border-encre" />
      <div className="mt-0.5 flex flex-col items-center gap-1 border-y border-encre py-1 text-base sm:flex-row sm:justify-between">
        <span>N° {issue}</span>
        <span className="inline-block first-letter:uppercase">{today}</span>
        <Link to="/" className="hover:underline">Toutes les recettes</Link>
      </div>
    </header>
  )
}

export default Navbar
