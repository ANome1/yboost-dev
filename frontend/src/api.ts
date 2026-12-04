// Adresse de l'API (lancée avec Docker sur le port 8000)
export const API_URL = 'http://localhost:8000'

// Une recette telle que l'API la renvoie (mêmes champs que backend/models.py)
export type Recipe = {
  id: number
  titre: string
  pays: string
  categorie: 'entrée' | 'plat' | 'dessert' | 'boisson'
  temps_preparation_min: number
  temps_cuisson_min: number
  difficulte: 'facile' | 'moyen' | 'difficile'
  nb_personnes: number
  ingredients: { nom: string; quantite: string }[]
  etapes: string[]
  tags: string[]
}
