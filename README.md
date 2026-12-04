# yboost-dev

API simple de recettes du monde, faite avec Python (FastAPI) et Postgres.

- 50 recettes de 40 pays, remplies automatiquement au premier démarrage
- Recherche par nom, ingrédient ou pays
- Filtres par catégorie (entrée, plat, dessert, boisson) et par régime (végétarien, vegan, sans gluten…)
- Créer, modifier et supprimer une recette

## Lancer tout le projet (front + API)

À la racine du projet :

```bash
docker compose up --build
```

- Site : http://localhost:5173
- API : http://localhost:8000 (documentation : http://localhost:8000/docs)

## Lancer l'API seule

```bash
cd backend
docker compose up --build
```

L'API tourne sur http://localhost:8000 et la documentation interactive sur http://localhost:8000/docs.

## Exemples

```
GET /recettes
GET /recettes?recherche=perou
GET /recettes?regime=végétarien
GET /recettes?categorie=dessert&regime=sans gluten
GET /recettes/1
```

## Appeler l'API depuis Python

Avec l'API lancée :

```bash
cd backend
docker compose exec api python client.py
```

Le fichier `backend/client.py` contient des fonctions simples (`lister_recettes`, `obtenir_recette`, `creer_recette`, `modifier_recette`, `supprimer_recette`).

## Structure

```
backend/    API FastAPI + base Postgres
frontend/   interface web
```

Plus de détails dans [backend/README.md](backend/README.md).
