# yboost — API Recettes

API FastAPI simple, base Postgres, le tout dans Docker (un conteneur `db` pour Postgres, un conteneur `api` pour Python).

## Lancer

```bash
cd backend
docker compose up --build
```

- API : http://localhost:8000
- Documentation interactive : http://localhost:8000/docs

La base Postgres est dans un volume Docker (`pgdata`) : les données survivent aux redémarrages.
Au premier démarrage, elle est remplie avec les 50 recettes de `recettes.json`.
Pour repartir de zéro : `docker compose down -v`.

## Endpoints

| Méthode | Route            | Description                            |
|---------|------------------|----------------------------------------|
| GET     | `/health`        | Statut du service                      |
| GET     | `/recettes`      | Lister / rechercher (filtres ci-dessous) |
| GET     | `/recettes/{id}` | Une recette (404 si inconnue)          |
| POST    | `/recettes`      | Créer (201, 422 si invalide)           |
| PUT     | `/recettes/{id}` | Modifier (champs partiels)             |
| DELETE  | `/recettes/{id}` | Supprimer (204)                        |

Filtres de `GET /recettes` (optionnels, combinables, insensibles à la casse et aux accents) :
`recherche` (titre, ingrédient, pays), `pays`, `categorie` (entrée/plat/dessert/boisson),
`difficulte` (facile/moyen/difficile), `regime` (végétarien, vegan, sans gluten…).

## Client Python

`client.py` montre comment appeler l'API avec `requests`. Dans le conteneur :

```bash
docker compose exec api python client.py
```

## Fichiers

```
main.py              routes FastAPI
db.py                accès Postgres
models.py            modèles Pydantic
recettes.json        recettes de départ (données)
client.py            exemple de client
Dockerfile
docker-compose.yml
```
