# Web Mockup — SENTINEL

Maquette web du portail d'administration SENTINEL (console de supervision biométrique).

Cette application Next.js sert une interface de démonstration : la page d'accueil embarque le dashboard statique `public/sentinelle-dashboard.html` dans une iframe.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Gestionnaire de paquets : `pnpm` (version indiquée dans `package.json`)

## Prérequis

- [Node.js](https://nodejs.org/) (version compatible avec Next.js 16)
- [pnpm](https://pnpm.io/)

## Installation

Depuis le dossier `web-mockup/` :

```bash
pnpm install
```

## Lancer le projet (développement)

```bash
pnpm dev
```

Puis ouvrir [http://localhost:3000](http://localhost:3000).

## Build et exécution en production

```bash
pnpm build
pnpm start
```

`pnpm start` lance le serveur Next.js en mode production (après le build).

## Scripts disponibles

```bash
pnpm dev      # Lance le serveur de développement Next.js
pnpm build    # Génère le build de production
pnpm start    # Lance le serveur en mode production
```

## Structure du dossier

```text
web-mockup/
├── app/
│   ├── layout.tsx      # Layout racine (métadonnées, thème)
│   ├── page.tsx        # Page d'accueil (affiche le dashboard en iframe)
│   └── globals.css     # Styles globaux
├── components/         # Composants UI
├── lib/                # Utilitaires
├── public/
│   └── sentinelle-dashboard.html  # Dashboard statique embarqué
├── next.config.mjs
├── package.json
└── tsconfig.json
```

## Notes

- Le contenu principal du mockup se trouve dans `public/sentinelle-dashboard.html`.
- Aucune API backend n'est requise pour lancer cette maquette.
