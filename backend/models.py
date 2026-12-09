from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

Categorie = Literal["entrée", "plat", "dessert", "boisson"]
Difficulte = Literal["facile", "moyen", "difficile"]


class Ingredient(BaseModel):
    nom: str
    quantite: str


class RecetteCreate(BaseModel):
    titre: str
    pays: str
    categorie: Categorie
    temps_preparation_min: int = Field(ge=0)
    temps_cuisson_min: int = Field(ge=0)
    difficulte: Difficulte
    nb_personnes: int = Field(gt=0)
    ingredients: list[Ingredient]
    etapes: list[str]
    tags: list[str] = []


class Recette(RecetteCreate):
    id: int


class RecetteUpdate(BaseModel):
    titre: Optional[str] = None
    pays: Optional[str] = None
    categorie: Optional[Categorie] = None
    temps_preparation_min: Optional[int] = Field(None, ge=0)
    temps_cuisson_min: Optional[int] = Field(None, ge=0)
    difficulte: Optional[Difficulte] = None
    nb_personnes: Optional[int] = Field(None, gt=0)
    ingredients: Optional[list[Ingredient]] = None
    etapes: Optional[list[str]] = None
    tags: Optional[list[str]] = None


class UtilisateurCreate(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    mot_de_passe: str = Field(min_length=8)


class Connexion(BaseModel):
    email: str
    mot_de_passe: str


class Utilisateur(BaseModel):
    id: int
    email: str
    cree_le: datetime
