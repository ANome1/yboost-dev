import hashlib
import hmac
import json
import os
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

FICHIER_RECETTES = Path(__file__).parent / "recettes.json"

URL = os.environ.get("DATABASE_URL", "postgresql://yboost:yboost@localhost:5432/yboost")

ITERATIONS = 200000
DUREE_SESSION = timedelta(days=7)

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
            CREATE TABLE IF NOT EXISTS utilisateurs (
                id SERIAL PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                mot_de_passe_hash TEXT NOT NULL,
                cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                jeton TEXT PRIMARY KEY,
                utilisateur_id INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
                expire_le TIMESTAMPTZ NOT NULL
            )
            """
        )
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


def hacher_mot_de_passe(mdp):
    sel = os.urandom(16)
    h = hashlib.pbkdf2_hmac("sha256", mdp.encode("utf-8"), sel, ITERATIONS)
    return f"{sel.hex()}${h.hex()}"


def verifier_mot_de_passe(mdp, stocke):
    try:
        sel_hex, hash_hex = stocke.split("$")
        sel = bytes.fromhex(sel_hex)
        attendu = bytes.fromhex(hash_hex)
    except ValueError:
        return False
    h = hashlib.pbkdf2_hmac("sha256", mdp.encode("utf-8"), sel, ITERATIONS)
    return hmac.compare_digest(h, attendu)


def creer_utilisateur(email, mot_de_passe):
    email = email.strip().lower()
    try:
        with connexion() as conn:
            return conn.execute(
                "INSERT INTO utilisateurs (email, mot_de_passe_hash) VALUES (%s, %s) "
                "RETURNING id, email, cree_le",
                (email, hacher_mot_de_passe(mot_de_passe)),
            ).fetchone()
    except psycopg.errors.UniqueViolation:
        return None


def utilisateur_par_email(email):
    with connexion() as conn:
        return conn.execute(
            "SELECT id, email, mot_de_passe_hash, cree_le FROM utilisateurs WHERE email = %s",
            (email.strip().lower(),),
        ).fetchone()


def creer_session(utilisateur_id):
    jeton = secrets.token_urlsafe(32)
    with connexion() as conn:
        conn.execute(
            "INSERT INTO sessions (jeton, utilisateur_id, expire_le) VALUES (%s, %s, %s)",
            (jeton, utilisateur_id, datetime.now(timezone.utc) + DUREE_SESSION),
        )
    return jeton


def utilisateur_par_session(jeton):
    with connexion() as conn:
        return conn.execute(
            "SELECT u.id, u.email, u.cree_le FROM sessions s "
            "JOIN utilisateurs u ON u.id = s.utilisateur_id "
            "WHERE s.jeton = %s AND s.expire_le > now()",
            (jeton,),
        ).fetchone()


def supprimer_session(jeton):
    with connexion() as conn:
        conn.execute("DELETE FROM sessions WHERE jeton = %s", (jeton,))
