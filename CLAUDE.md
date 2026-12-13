# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Proyecto

SaaS multi-academia de música: cursos por instrumento, clases presenciales y online, cuotas y pagos. Plan completo en `docs/plan.md`.

Estado actual: el repo sigue siendo la plantilla de `create-next-app` (Next.js 16.5.1, React 19.3, TypeScript strict, Tailwind v4). Del stack previsto, nada más está instalado aún.

## Stack previsto

Next.js 16 (App Router) + TypeScript, Prisma + PostgreSQL, Better Auth, Tailwind + shadcn/ui, Zod, Vitest, Playwright.

## Reglas

- Toda query de negocio filtra por `academyId` y valida el rol del usuario en esa academia.
- Las páginas no usan Prisma directo: usan `src/modules/<modulo>/queries.ts` y `actions.ts`.
- Validar toda entrada con Zod. Montos en centavos (`Int`).
- Pagos solo a través de la interfaz `PaymentProvider`.
- Una tarea termina con typecheck, lint y tests en verde.

## Forma de trabajo

- El usuario es desarrollador junior y está aprendiendo: explicá el porqué de cada decisión.
- Proponé un plan antes de editar y avanzá en pasos chicos.

## Commands

- `npm run dev`: dev server at http://localhost:3000 (Turbopack, on-demand compilation, Fast Refresh)
- `npm run build` / `npm run start`: production build, then serve it
- `npm run typecheck`: `tsc --noEmit`
- `npm run lint`: ESLint (flat config in `eslint.config.mjs`, using `eslint-config-next` core-web-vitals and typescript)

There is no test runner yet (Vitest and Playwright are planned).

## Next.js 16: things that differ from older Next.js

Check `node_modules/next/dist/docs/` before relying on remembered APIs. This project's config (`next.config.ts`) enables:

- **`cacheComponents: true`**: data fetching is dynamic by default, and caching is opt-in through the `"use cache"` directive, `cacheLife` and `cacheTag`. Partial Prerendering is the default: a static shell is served first and dynamic parts stream in. Do not use the `runtime` route segment config or the old `experimental.ppr`/`dynamicIO`/`useCache` flags. Client-side navigation keeps previous routes mounted in React `<Activity>` (hidden), so their state is preserved.
- **`partialPrefetching: true`**: `<Link>` prefetches one shared App Shell per route. Use `<Link prefetch={true}>` to also prefetch URL-specific data. It requires `cacheComponents`.
- **Tailwind runs through Turbopack, not PostCSS**: `turbopack.rules["*.css"]` uses the `@tailwindcss/turbopack` loader, and there is intentionally no `postcss.config.*`. Tailwind v4 is configured in CSS (`@import "tailwindcss"` and `@theme inline` in `src/app/globals.css`); there is no `tailwind.config.js`. The loader scans class names from the project root (`process.cwd()`), which covers `src/`. Theme colors (`background`/`foreground`) and fonts come from CSS variables defined there and from the `next/font` variables set in `src/app/layout.tsx`.
- **Generated route types**: `LayoutProps<"/">` and `PageProps` are global helpers generated into `.next/dev/types/` and pulled in through `next-env.d.ts` (which is generated and gitignored). If they are missing, run `npm run dev` or `npm run build` once.

## Architecture

- All application code lives in `src/`. There must be no `app/` at the repo root: if there is one, Next.js ignores `src/app`.
- App Router only (`src/app/`). Components are Server Components unless marked `"use client"`.
- `src/app/layout.tsx` is the root layout. It loads the Geist fonts through `next/font/google` and imports `globals.css`.
- `src/modules/<modulo>/` holds business logic: `queries.ts` (reads) and `actions.ts` (Server Actions). Pages import from here and never use Prisma directly.
- The import alias `@/*` maps to `src/*` (e.g. `@/modules/cursos/queries`).
- `public/` (static assets served from `/`) and all config files (`next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.env*`) stay at the repo root.
