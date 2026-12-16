# Backend — SENTINEL

API backend du projet SENTINEL, construite avec **FastAPI** (Python).

Le backend couvre actuellement deux parties :
- une **API HTTP** minimale (point d'entrée FastAPI) ;
- une **démo locale de reconnaissance faciale** (webcam) basée sur InsightFace/ONNX.

> Certaines briques applicatives sont encore en cours de mise en place (modules `database/*`, `facial_recognition/*` côté API).

## Stack

- Python 3.13+
- FastAPI
- SQLAlchemy / Alembic / PostgreSQL + pgvector (prévu)
- InsightFace + OpenCV + ONNX Runtime (démo / reconnaissance faciale)
- Gestionnaire de dépendances : [`uv`](https://docs.astral.sh/uv/)

## Structure du dossier

```text
backend/
├── app/                        # Code applicatif de l'API
│   ├── main.py                 # Point d'entrée FastAPI (CORS + route /)
│   ├── core/
│   │   └── config.py           # Chargement de la configuration (.env)
│   ├── database/               # Couche base de données (squelette)
│   │   ├── engine.py
│   │   ├── session.py
│   │   └── entity.py
│   ├── facial_recognition/     # Module reconnaissance faciale API (squelette)
│   │   ├── route.py
│   │   ├── controller.py
│   │   ├── service.py
│   │   └── repository.py
│   └── test/
├── demo/                       # Démo locale webcam (fonctionnelle)
│   ├── main.py                 # Lancement de la démo (enrôler/reconnaître/supprimer)
│   ├── face_engine.py          # Détection + embeddings (InsightFace)
│   ├── face_store.py           # Stockage local des visages (JSON)
│   ├── enroll.py               # Script d'enrôlement
│   ├── config.py
│   └── faces_db.json           # Base locale de visages (démo)
├── assets/                     # Ressources (images de test, etc.)
├── docker-compose.yml          # Service PostgreSQL + pgvector
├── pyproject.toml              # Dépendances et config outils (ruff/pyrefly)
├── uv.lock
└── README.md
```

## Prérequis

- [Python 3.13+](https://www.python.org/)
- [uv](https://docs.astral.sh/uv/getting-started/installation/)
- [Docker](https://www.docker.com/) (recommandé pour PostgreSQL/pgvector)
- Une webcam (pour la démo de reconnaissance faciale)

## Installation

Depuis le dossier `backend/` :

```bash
uv sync
```

Cela crée l'environnement virtuel et installe les dépendances définies dans `pyproject.toml`.

## Configuration

L'API lit ses variables depuis un fichier `.env` placé dans `backend/.env` (voir `app/core/config.py`).

Exemple de variables (adaptées depuis la racine du projet / `docker-compose.yml`) :

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=sentinelle_vector
POSTGRES_PORT=5432
POSTGRES_HOST=localhost
```

Pour démarrer la base PostgreSQL + pgvector avec Docker (depuis `backend/`) :

```bash
docker compose up -d
```

## Lancer l'API (développement)

Depuis le dossier `backend/` :

```bash
uv run fastapi dev app/main.py
```

L'API est disponible par défaut sur `http://localhost:8000`.

- Endpoint de santé : `GET /`  
- Documentation Swagger : `http://localhost:8000/docs`

Alternative (Uvicorn) :

```bash
uv run uvicorn app.main:app --reload
```

## Lancer la démo de reconnaissance faciale

La démo utilise la webcam et une base locale JSON (`demo/faces_db.json`).

Depuis le dossier `backend/demo/` :

```bash
uv run main.py
```

Commandes clavier dans la fenêtre vidéo :
- `e` : enrôler le visage le plus proche (saisie du nom dans le terminal)
- `d` : supprimer un nom de la base locale
- `q` : quitter

## Commandes utiles

Depuis `backend/` :

```bash
# Lint
uv run ruff check .

# Formatage
uv run ruff format .

# Vérification de types (si utilisé dans le workflow)
uv run pyrefly check
```

## Notes

- Le module `app/facial_recognition/` et la couche `app/database/` sont des squelettes en cours d'implémentation.
- La démo (`backend/demo`) est indépendante de l'API FastAPI et sert de prototype local.
- Les dépendances incluent `onnxruntime-gpu` et des paquets OpenCV ; selon la machine, l'installation peut prendre du temps.