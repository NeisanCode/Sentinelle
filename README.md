# SENTINEL

Plateforme de gestion des présences et de sécurité par reconnaissance faciale, déployée à l'ESGAE Makani (Brazzaville).

Pour une vue d'ensemble du projet, commencer par [`docs/ABOUT.md`](./docs/ABOUT.md).

## Arborescence

```
sentinel/
├── api/          # Fake API standalone pour le frontend  → README dans le dossier
├── backend/      # Le backend réel (FastAPI)  → README dans le dossier
├── frontend/     # Les quatre portails (Next.js)  → README dans le dossier
├── docs/
│   ├── ABOUT.md
│   ├── DESIGN.md
│   ├── architecture.excalidraw
│   └── SENTINEL_Consolide_16p.pdf
└── README.md
```

## Liens

| Dossier | Contenu | README |
|---|---|---|
| `api/` | Fake API pour le développement frontend | [api/README.md](./api/README.md) |
| `backend/` | Architecture du backend | [backend/README.md](./backend/README.md) |
| `frontend/` | Architecture du frontend | [frontend/README.md](./frontend/README.md) |

## Documentation

| Fichier | Contenu |
|---|---|
| [`docs/ABOUT.md`](./docs/ABOUT.md) | Présentation du projet pour l'équipe |
| [`docs/DESIGN.md`](./docs/DESIGN.md) | Conception et flux de données |
| [`docs/architecture.excalidraw`](./docs/architecture.excalidraw) | Schéma d'architecture (extension VS Code *Excalidraw*) |
| [`docs/SENTINEL_Consolide_16p.pdf`](./docs/SENTINEL_Consolide_16p.pdf) | Cahier des charges v2.0 et complément |

> Aucune biométrie réelle sans autorisation légale préalable. Voir la section « Règles du jeu » de [`docs/ABOUT.md`](./docs/ABOUT.md).