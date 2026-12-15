# Rensaar reference app

The reference implementation of a Rensaar web app. It is a small invoicing
app built only from [`@rensaar/ui`](https://github.com/rensaar/rensaar-ui) and
`@rensaar/tokens`. When you start a new Rensaar app, copy its structure and
patterns.

It has three jobs:

1. **Template.** It shows how a Rensaar app should be put together:
   - domain-driven layers;
   - Next.js 16 with Cache Components, Server Actions and streaming;
   - loading, error and not-found states for every route;
   - layouts designed for phones, tablets and desktops (not a shrunken
     desktop page);
   - accessible in both themes;
   - tested from unit tests to end-to-end tests.
2. **Release smoke test.** It installs `@rensaar/*` from GitHub Packages
   exactly as a real app does. If a library release breaks this app, it
   would break real apps too ([RELEASING.md][releasing]).
3. **Proof that the library README works.** It was set up by following that
   README word for word, and fixes go back to the README.

The figures are sample data and the client names are placeholders
(`[CLIENT A]`). The data lives in memory on the server and resets on restart.

## Contents

- [Quick start](#quick-start)
- [Scripts](#scripts)
- [What's in it](#whats-in-it)
- [Project layout](#project-layout)
- [Starting a new app from this one](#starting-a-new-app-from-this-one)
- [Documents](#documents)

## Quick start

### 1. Prerequisites

| Tool    | Version                                        | How                                           |
| ------- | ---------------------------------------------- | --------------------------------------------- |
| Node.js | 22.12 or later (`.nvmrc` pins the one CI uses) | `nvm use`, or Homebrew `node`                 |
| pnpm    | the one in `package.json` → `packageManager`   | `corepack enable` picks it up                 |
| Access  | a `read:packages` token for `@rensaar/*`       | [PACKAGE-ACCESS.md][access], once per machine |

`@rensaar/*` are private packages on GitHub Packages. This repo's `.npmrc`
points the `@rensaar` scope there; the token comes from your own `~/.npmrc`,
which names the `NPM_TOKEN` environment variable (PACKAGE-ACCESS sets this
up). pnpm ignores `${NPM_TOKEN}` in a project's `.npmrc`, so the line can't
live here; CI writes the same line to the runner's `~/.npmrc`. The token
never goes in a file in this repo. If
`pnpm install` fails with E401 or E403, the cause is the token; see
[PACKAGE-ACCESS.md][access] → Troubleshooting.

### 2. Install and run

```bash
pnpm install
```

```bash
pnpm dev
```

Open <http://localhost:3000>. To run the production build instead:

```bash
pnpm build && pnpm start
```

### 3. Check your work

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm format:check
```

```bash
pnpm test:e2e
```

`test:e2e` builds the app, starts it on port 3200 and runs Playwright at 360,
768 and 1280 px wide in light and dark. The first time, install the browser
with `pnpm exec playwright install chromium`.

## Scripts

| Script           | What it does                                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`       | Dev server with Turbopack                                                                                                   |
| `pnpm build`     | Production build                                                                                                            |
| `pnpm start`     | Serve the production build                                                                                                  |
| `pnpm lint`      | ESLint: Next.js and React Compiler rules, the layer boundaries, design-system values only, and no literal text; no warnings |
| `pnpm typecheck` | Generate route types (`next typegen`), then `tsc --noEmit`                                                                  |
| `pnpm test`      | Vitest: domain rules, use cases and the message helpers, no browser                                                         |
| `pnpm test:e2e`  | Playwright and axe against a production build, three widths, two themes                                                     |
| `pnpm format`    | Prettier, write (`format:check` only checks)                                                                                |

## What's in it

| Route            | Shows                                                                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`              | The landing page, a marketing page for the invoicing product, built from `@rensaar/ui/marketing`: `SiteNav`, hero, features, steps, questions and a footer. Static, prerendered |
| `/dashboard`     | Dashboard: headline figures (`StatGrid`, `StatCard`) and recent invoices; each part streams behind its own skeleton                                                             |
| `/invoices`      | Filter, sort and page through invoices, all held in the URL. Choose rows, then mark them paid or delete drafts from the bulk bar; the change shows at once (`useOptimistic`)    |
| `/invoices/[id]` | One invoice, with the dialog flow: send a reminder, validated on the server. A 404 inside the shell for an unknown number                                                       |
| `/invoices/new`  | A form in three steps with every field type the library has, posted to a Server Action; errors come back by field                                                               |
| `/settings`      | The theme switch (system, light, dark), with no flash on reload                                                                                                                 |

Two route groups split the app. `app/(marketing)` holds the public pages
under `SiteNav`; `app/(app)` holds every App shell screen, and is where a
sign-in check would go. Route groups don't change URLs. No screen shows both
`SiteNav` and the App shell, as the design system requires.

Every route has `error.tsx`, and every route that reads data has
`loading.tsx`. The app also has
`global-error.tsx` and a root `not-found.tsx`. The App shell gives a sidebar
on desktop and a sheet behind a menu button below that. On phones, invoice
tables become lists and the figures stack.

## Project layout

```
domain/          The business rules: entities, value objects, repository interfaces. Plain TypeScript.
application/     Use cases (commands and queries), their ports, and the views the UI gets.
infrastructure/  Adapters: the in-memory repository, the console notifier, the seed data.
server/          The composition root: wires use cases to adapters and to Next.js caching. Server-only.
app/             Next.js routes: pages, layouts, loading/error/not-found, Server Actions.
components/      The app's own compositions of @rensaar/ui parts (sidebar, tables, forms).
lib/             UI helpers: messages, URL state, formatting, Zod schemas for form input.
messages/        Every word the app shows, in one catalog per language (en.json).
e2e/             Playwright specs.
docs/            ARCHITECTURE.md, DEVELOPMENT.md, PLAN.md.
```

Dependencies point inward: `app → server → application → domain`, with
`infrastructure` implementing the inner layers' interfaces. ESLint enforces
this (`eslint.config.mjs`). [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
explains each layer and each Next.js pattern, with the file to look at.

## Starting a new app from this one

1. Copy the repo. Keep `.npmrc`, `.nvmrc`, `pnpm-workspace.yaml`,
   `eslint.config.mjs`, `next.config.ts`, `app/layout.tsx`,
   `app/global-error.tsx`, `app/(app)/layout.tsx`, `app/(marketing)/layout.tsx`,
   `components/page.tsx` and `components/app-sidebar.tsx`.
2. Replace `domain/invoicing` with your own bounded context. Start with the
   rules and their unit tests, then the use cases, then the adapters, then
   `server/<context>.ts`, and the pages last.
3. Swap `InMemoryInvoiceRepository` for a real adapter (a database) behind the
   same interface. Nothing above `infrastructure/` changes.
4. Delete the "Sample data" badge in `components/page.tsx`, the fault injection
   (`server/faults.ts`) if you don't want it, and the `robots: noindex` in
   `app/layout.tsx` once the app is public.
5. Read [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) → "Adding a feature".

## Documents

| Document                                     | Read it for                                                         |
| -------------------------------------------- | ------------------------------------------------------------------- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | The layers, the request flow, and every Next.js pattern, with files |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)   | Day-to-day work: adding a feature, testing, debugging, upgrading    |
| [CLAUDE.md](CLAUDE.md)                       | The standing rules (for people and for Claude Code)                 |
| [docs/PLAN.md](docs/PLAN.md)                 | How the app was planned, and what it found in the library           |
| [PACKAGE-ACCESS.md][access] (library)        | Setting up a machine, CI or Vercel to install `@rensaar/*`          |
| [RELEASING.md][releasing] (library)          | How library releases work, and this app's part in them              |
| `AGENTS.md`                                  | Written by `next dev`; Next.js asks for it to be committed          |

[access]: https://github.com/rensaar/rensaar-ui/blob/main/docs/PACKAGE-ACCESS.md
[releasing]: https://github.com/rensaar/rensaar-ui/blob/main/docs/RELEASING.md
