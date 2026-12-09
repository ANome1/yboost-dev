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
| POST    | `/auth/inscription` | Créer un compte `{email, mot_de_passe}` (201, 409 si email déjà utilisé) |
| POST    | `/auth/connexion`   | Se connecter (200 + cookie `session`, 401 si identifiants invalides) |
| GET     | `/auth/moi`         | Utilisateur connecté (401 sinon)    |
| POST    | `/auth/deconnexion` | Se déconnecter (204, supprime la session et le cookie) |

Filtres de `GET /recettes` (optionnels, combinables, insensibles à la casse et aux accents) :
`recherche` (titre, ingrédient, pays), `pays`, `categorie` (entrée/plat/dessert/boisson),
`difficulte` (facile/moyen/difficile), `regime` (végétarien, vegan, sans gluten…).

## Authentification

- À la connexion, le jeton de session est posé dans un cookie `session` **httpOnly**
  (`SameSite=Lax`, `Secure` en prod avec `COOKIE_SECURE=true`, durée 7 jours).
- Le jeton n'est **jamais** renvoyé dans le JSON et ne doit jamais aller dans `localStorage` :
  le futur serveur SSR lit les cookies, pas le `localStorage`, et un cookie httpOnly est hors de portée du JavaScript.
- Le front doit appeler l'API avec `credentials: "include"` (fetch) pour que le navigateur envoie le cookie
  (le CORS de l'API autorise déjà les credentials pour les origines du front).
- Pour protéger une route, ajouter la dépendance `utilisateur_connecte` (401 si pas connecté) :

```python
@app.post("/recettes")
def creer_recette(recette: RecetteCreate, utilisateur=Depends(utilisateur_connecte)):
    ...
```

Test rapide avec curl :

```bash
curl -c jar.txt -b jar.txt -H "Content-Type: application/json" -d '{"email":"a@b.fr","mot_de_passe":"motdepasse"}' http://localhost:8000/auth/inscription
curl -c jar.txt -b jar.txt -H "Content-Type: application/json" -d '{"email":"a@b.fr","mot_de_passe":"motdepasse"}' http://localhost:8000/auth/connexion
curl -b jar.txt http://localhost:8000/auth/moi
curl -c jar.txt -b jar.txt -X POST http://localhost:8000/auth/deconnexion
```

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
