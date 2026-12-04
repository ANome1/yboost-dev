import unicodedata
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import db
from models import Recette, RecetteCreate, RecetteUpdate


@asynccontextmanager
async def lifespan(app):
    db.initialiser()
    yield


app = FastAPI(title="yboost - API Recettes du monde", version="0.3.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def normaliser(texte):
    texte = unicodedata.normalize("NFD", texte.lower())
    return "".join(c for c in texte if not unicodedata.combining(c))


def recette_ou_404(id):
    recette = db.lire(id)
    if recette is None:
        raise HTTPException(status_code=404, detail="Recette non trouvée")
    return recette


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/recettes", response_model=list[Recette])
def lister_recettes(
    recherche: Optional[str] = None,
    pays: Optional[str] = None,
    categorie: Optional[str] = None,
    difficulte: Optional[str] = None,
    regime: Optional[str] = None,
):
    resultats = db.lire_toutes()

    if pays:
        resultats = [r for r in resultats if normaliser(r["pays"]) == normaliser(pays)]
    if categorie:
        resultats = [r for r in resultats if normaliser(r["categorie"]) == normaliser(categorie)]
    if difficulte:
        resultats = [r for r in resultats if normaliser(r["difficulte"]) == normaliser(difficulte)]
    if regime:
        voulu = normaliser(regime)

        def a_le_regime(r):
            tags = [normaliser(t) for t in r["tags"]]
            return voulu in tags or (voulu == "vegetarien" and "vegan" in tags)

        resultats = [r for r in resultats if a_le_regime(r)]
    if recherche:
        terme = normaliser(recherche)

        def correspond(r):
            ingredients = " ".join(i["nom"] for i in r["ingredients"])
            return terme in normaliser(f"{r['titre']} {r['pays']} {ingredients}")

        resultats = [r for r in resultats if correspond(r)]

    return resultats


@app.get("/recettes/{id}", response_model=Recette)
def obtenir_recette(id: int):
    return recette_ou_404(id)


@app.post("/recettes", response_model=Recette, status_code=201)
def creer_recette(recette: RecetteCreate):
    return db.lire(db.ajouter(recette.model_dump()))


@app.put("/recettes/{id}", response_model=Recette)
def modifier_recette(id: int, changements: RecetteUpdate):
    recette = recette_ou_404(id)
    recette.update(changements.model_dump(exclude_unset=True))
    db.modifier(id, recette)
    return recette


@app.delete("/recettes/{id}", status_code=204)
def supprimer_recette(id: int):
    recette_ou_404(id)
    db.supprimer(id)
