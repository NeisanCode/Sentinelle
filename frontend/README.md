# Sentinelle frontend

Next.js frontend for the Sentinelle platform. The FastAPI backend is a separate application; this app consumes it over HTTP.

## Architecture

```text
src/
├── app/                 # Routes, layouts and route-level composition
│   ├── (auth)/          # Auth route group (no URL segment)
│   ├── (dashboard)/     # Dashboard route group (no URL segment)
│   └── api/             # Route handlers only when needed
├── features/            # Feature-owned UI, hooks, services, schemas and types
├── components/          # ui (shadcn/ui), layout and shared components
├── lib/                 # API client, utilities and constants
└── config/              # Centralized app configuration
```

Import aliases are rooted at `src/`: use `@/app/...`, `@/features/...`, `@/components/...`, `@/lib/...` and `@/config/...`.

Server Components are the default. Add `"use client"` only for interactive UI. Keep backend calls in feature services via `@/lib/api/client`; route files and shared components should not call the API directly.

Add a feature by creating `src/features/<feature>/{components,hooks,services,schemas,types}` as needed, then compose it from a route under `src/app/`.

## Getting started

```bash
pnpm install
pnpm dev
```

Set `NEXT_PUBLIC_API_URL` to the backend base URL (defaults to `http://localhost:8000`).

Useful scripts:

```bash
pnpm build
pnpm lint
```
