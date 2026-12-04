import json
import os
from pathlib import Path

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

FICHIER_RECETTES = Path(__file__).parent / "recettes.json"

URL = os.environ.get("DATABASE_URL", "postgresql://yboost:yboost@localhost:5432/yboost")

COLONNES_JSON = ["ingredients", "etapes", "tags"]
COLONNES = [
    "titre", "pays", "categorie", "temps_preparation_min", "temps_cuisson_min",
    "difficulte", "nb_personnes", "ingredients", "etapes", "tags",
]


def connexion():
    return psycopg.connect(URL, row_factory=dict_row)


def vers_ligne(recette):
    ligne = dict(recette)
    for c in COLONNES_JSON:
        ligne[c] = Jsonb(ligne[c])
    return ligne


def lire_toutes():
    with connexion() as conn:
        return conn.execute("SELECT * FROM recettes ORDER BY id").fetchall()


def lire(id):
    with connexion() as conn:
        return conn.execute("SELECT * FROM recettes WHERE id = %s", (id,)).fetchone()


def ajouter(recette):
    with connexion() as conn:
        ligne = conn.execute(
            f"INSERT INTO recettes ({', '.join(COLONNES)}) "
            f"VALUES ({', '.join(f'%({c})s' for c in COLONNES)}) RETURNING id",
            vers_ligne(recette),
        ).fetchone()
    return ligne["id"]


def modifier(id, recette):
    with connexion() as conn:
        conn.execute(
            "UPDATE recettes SET " + ", ".join(f"{c} = %({c})s" for c in COLONNES) + " WHERE id = %(id)s",
            vers_ligne({**recette, "id": id}),
        )


def supprimer(id):
    with connexion() as conn:
        conn.execute("DELETE FROM recettes WHERE id = %s", (id,))


def initialiser():
    with connexion() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS recettes (
                id SERIAL PRIMARY KEY,
                titre TEXT NOT NULL,
                pays TEXT NOT NULL,
                categorie TEXT NOT NULL,
                temps_preparation_min INTEGER NOT NULL,
                temps_cuisson_min INTEGER NOT NULL,
                difficulte TEXT NOT NULL,
                nb_personnes INTEGER NOT NULL,
                ingredients JSONB NOT NULL,
                etapes JSONB NOT NULL,
                tags JSONB NOT NULL
            )
            """
        )
        if conn.execute("SELECT COUNT(*) AS n FROM recettes").fetchone()["n"] == 0:
            for recette in json.loads(FICHIER_RECETTES.read_text(encoding="utf-8")):
                conn.execute(
                    f"INSERT INTO recettes ({', '.join(COLONNES)}) "
                    f"VALUES ({', '.join(f'%({c})s' for c in COLONNES)})",
                    vers_ligne({"tags": [], **recette}),
                )
