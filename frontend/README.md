# Frontend — SENTINEL

Interface web du projet SENTINEL, construite avec **Next.js** (App Router) et **TypeScript**.

L'application frontend est en phase de démarrage : la page d'accueil interroge actuellement l'API backend (`GET /`) et affiche son statut.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- ESLint
- Gestionnaire de paquets : `pnpm`

## Structure du dossier

```text
frontend/
├── app/                    # App Router (routes, layout, styles globaux)
│   ├── layout.tsx          # Layout racine (polices Geist, structure HTML)
│   ├── page.tsx            # Page d'accueil (affiche le statut de l'API)
│   ├── globals.css         # Styles globaux
│   └── favicon.ico
├── public/                 # Fichiers statiques publics
├── next.config.ts          # Configuration Next.js
├── eslint.config.mjs       # Configuration ESLint
├── tsconfig.json           # Configuration TypeScript
├── package.json            # Scripts et dépendances
├── pnpm-lock.yaml
└── README.md
```

> Le projet utilise le dossier `app/` (et non `src/`) comme racine applicative.

## Prérequis

- [Node.js](https://nodejs.org/) (version compatible avec Next.js 16)
- [pnpm](https://pnpm.io/) (la version du projet est indiquée dans `package.json`)

## Installation

Depuis le dossier `frontend/` :

```bash
pnpm install
```

## Configuration (API backend)

La page d'accueil appelle l'API backend via la variable d'environnement :

- `NEXT_PUBLIC_API_URL` (optionnelle)
- Valeur par défaut : `http://localhost:8000`

Exemple (`frontend/.env.local`) :

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Assurez-vous que le backend est lancé pour voir le statut de l'API sur la page d'accueil.

## Lancer le frontend (développement)

Depuis le dossier `frontend/` :

```bash
pnpm dev
```

Puis ouvrir [http://localhost:3000](http://localhost:3000).

## Scripts disponibles

```bash
pnpm dev      # Lance le serveur de développement Next.js
pnpm build    # Build de production
pnpm start    # Lance le serveur en mode production (après build)
pnpm lint     # Vérifie le code avec ESLint
```

## Notes de développement

- Le frontend utilise l'App Router (`frontend/app`).
- `app/page.tsx` est un composant client (`"use client"`) qui récupère l'état du backend au chargement.
- Les styles globaux sont définis dans `app/globals.css` (Tailwind CSS v4).
