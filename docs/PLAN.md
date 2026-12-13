# Phase 6 plan: the Rensaar UI reference app

Status: **agreed 13 Dec 2026**, with the recommended choices in §9 (1–3).

## 1. What this app is for

- The **reference implementation** of a Rensaar web app: the patterns an app
  team copies, built only from `@rensaar/ui` and `@rensaar/tokens`.
- The **release smoke test**: it installs the published package from GitHub
  Packages exactly as a real app does. If a release breaks it, the release
  would break real apps.
- **Proof that the library README works**: setup follows the README word for
  word. Where the README is wrong or out of date, fix the README (in
  `rensaar-ui`) and record it here.

Sources, in order of precedence: the Rensaar design system (live artifact,
version `1797119445-ea74`, DS 1.9, which the plugin copy matches), ARCHITECTURE
§13 and §11.2, the build prompt's Phase 6, and the Next.js 16.5 docs shipped
in `node_modules/next/dist/docs`.

## 2. Stack (versions checked on 13 Dec 2026)

| Piece             | Version                                                            | Note                                                                                          |
| ----------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Next.js           | 16.5.1                                                             | App Router, Turbopack, `cacheComponents`, `partialPrefetching`, `typedRoutes`, React Compiler |
| React             | 19.3.1                                                             |                                                                                               |
| `@rensaar/ui`     | `^1.2.0`                                                           | from GitHub Packages, never a workspace link or `file:` path                                  |
| `@rensaar/tokens` | `^1.0.1`                                                           | same                                                                                          |
| Tailwind CSS      | 4.3.5 + `@tailwindcss/turbopack`                                   | Next 16.5's default (see §8, a README fix)                                                    |
| `lucide-react`    | the library's version                                              | the icons `SidebarLink` and `EmptyState` take (see §8)                                        |
| TypeScript        | 6.0.3                                                              | TS 7 is out, but Next.js still needs TypeScript's JS API; same as the library                 |
| Zod               | 4.6.7                                                              | Server Action validation                                                                      |
| ESLint            | 10 + `eslint-config-next` 16.5.1                                   | core-web-vitals and TypeScript configs (includes `jsx-a11y`)                                  |
| Prettier          | 3.10.2                                                             |                                                                                               |
| Playwright        | 1.66.0 + `@axe-core/playwright` 4.14.1 + `@next/playwright` 16.5.1 | e2e, axe, instant-navigation checks                                                           |
| Node / pnpm       | 26 / 12.5.1                                                        | same as the library                                                                           |

No other runtime dependencies: no state library, no form library, no data
fetching library. The point is to show what the platform and `@rensaar/ui`
give you.

## 3. The app

A small invoicing app for a solar EPC company. Every client name is a
`[CLIENT …]` placeholder and the whole app carries a "Sample data" tag, so no
figure reads as a real claim (brand rule: nothing invented).

Layout: the **App shell** (sidebar with the sun mark and the app's sections;
rail at 600–1023px; sheet behind a menu button below 600px). The design system
says an app with several sections uses the App shell and **never** also the top
`Nav` bar. The build prompt asks for "app shell with `Nav`"; it predates the
App shell (DS 1.8), and the design system wins: the app's screens use the App
shell only. The public landing page at `/` uses the top `Nav` instead, in its
own route group, `(marketing)` (§9, question 1; issue #3). No screen shows
both.

| Route            | Shows                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`              | **Landing page.** A marketing page for the invoicing product under the top `Nav`: headline, a framed figures table, feature cards, three steps, a quote, questions and a footer. Unknown facts stay as `[PLACEHOLDERS]`. Static.                                                                                                                                                                                                                                           |
| `/dashboard`     | **Dashboard.** Figure cards (`Card` + `Amount`, Indian grouping): billed, received, outstanding, overdue. A recent-invoices table. Each card group streams in its own `<Suspense>` with a `Skeleton` that has the same shape.                                                                                                                                                                                                                                              |
| `/invoices`      | **Data table.** Sortable columns (`TableSortHeader`), row selection (`TableSelectCell`), `BulkBar` (mark as paid, delete), status `Tag`s, `NumCell`, `Pagination`, a `Menu` (export), `EmptyState` when a filter matches nothing. Sort, page and filter live in the URL (`searchParams`), so they survive reload and share.                                                                                                                                                |
| `/invoices/[id]` | **Detail.** Breadcrumb, tabs (Details / Line items / History), actions. Unknown id → `notFound()` → the segment's `not-found.tsx`.                                                                                                                                                                                                                                                                                                                                         |
| `/invoices/new`  | **Form with every field.** `Input`, `Textarea`, `Select`, `Combobox`, `MultiCombobox`, `NumberInput` (₹ unit), `DatePicker`, `DateRangePicker`, `RadioGroup`, `SegmentedControl`, `Checkbox`, `Switch`, `DropZone` + `FileList`, a `Stepper` over three steps. Server Action + Zod; errors per field (`aria-invalid`, `FieldError`) and an `Alert` summary that takes focus; pending state on submit; a success `Toast`. Works before hydration (progressive enhancement). |
| dialog flow      | From `/invoices`: select rows → **Delete** → `Dialog` confirming with a `danger` button (the only place it is allowed) → Server Action → rows go (optimistic) → `Toast` with the count. Also "Send reminder": a `Dialog` holding a short form (recipient, message), with validation errors inside the dialog.                                                                                                                                                              |
| `/settings`      | **Settings.** Theme as a `SegmentedControl` (Light / Dark / System) through `useTheme()`; notification `Switch`es; `Tabs`; a `Drawer` for an "advanced" panel.                                                                                                                                                                                                                                                                                                             |

## 4. Next.js practices it demonstrates

Each from the Next.js 16.5 docs (production checklist, error handling,
streaming, forms, preventing flash before hydration).

**Rendering and data**

- Server Components by default; `"use client"` only at the leaves that need
  the browser (the sidebar's current link, the table's selection, forms,
  dialogs, the theme control). Client components get only the props they use.
- A `server-only` data access layer (`lib/data/`) with an in-memory store and
  a little latency, so streaming is visible. Reads are cached with
  `"use cache"` + `cacheTag`; Server Actions update with `updateTag` /
  `revalidateTag`. **Decision needed: §9, question 2** (the store is per
  server instance; fine for a reference app, not a pattern for real data).
- `cacheComponents` on (the scaffold's default): a static shell that
  prerenders, dynamic parts behind `<Suspense>`. Request-time APIs
  (`searchParams`) are read below a Suspense boundary, never in a layout.
- Parallel data fetching on the dashboard (sibling Suspense boundaries, no
  waterfalls).
- `<Link>` everywhere for prefetching and client navigation; `SidebarLink`,
  `BreadcrumbLink` and `PageLink` take `asChild` for it.

**Loading, errors, not found**

- `loading.tsx` per section, built from `Skeleton`s matching the page, plus
  finer `<Suspense>` boundaries inside pages.
- `error.tsx` per section (a Client Component with `Alert` and a **Try again**
  button calling `retry()`), so an error in one section keeps the shell and
  the sidebar.
- `app/global-error.tsx` for errors in the root layout (its own `<html>`,
  the theme stylesheet, `ThemeScript`).
- `not-found.tsx` at the root and under `/invoices/[id]`; `EmptyState` for
  "nothing here".
- Expected errors (validation, "invoice already paid") are returned from
  Server Actions as values, not thrown.

**Forms and mutations**

- Server Actions with Zod validation on the server; `useActionState` for
  errors and pending state; `useOptimistic` for the bulk actions; the form
  works without JavaScript.
- Every Server Action checks its input as if it came from anyone (no auth in
  the app, but the shape is the one a real app keeps).

**Theme without a flash**

- The library's `ThemeScript` in `<head>` (an inline script reading the saved
  choice, which is what the Next.js guide recommends) and `ThemeProvider`, as
  the README says. `suppressHydrationWarning` on `<html>` only.

**Metadata, accessibility, quality**

- Metadata API: a title template (`%s · Rensaar reference`), descriptions,
  `viewport` theme colours from the tokens, `robots` set to no-index (it is a
  demo).
- The sun mark favicon from the design system's brand-mark files, not the
  Next.js default.
- Fonts come from `@rensaar/ui/theme.css` (self-hosted Barlow, Hind, JetBrains
  Mono). No `next/font/google`: the Geist fonts in the scaffold are removed.
- `typedRoutes` on, strict TypeScript, React Compiler on.
- Skip link to the main content; one `h1` per page (the shell title);
  landmarks from the App shell; focus moves to the error summary on a failed
  submit and back to the trigger when a dialog closes.
- A strict Content Security Policy is **not** in scope: it needs nonces, which
  makes every page dynamic. Noted in the README as a step for a real app.

## 5. Tests

- **Playwright**, against `next build && next start` (production), in
  Chromium, at 360 / 768 / 1280.
  - Every page: loads, has one `h1`, no console errors, **axe passes in light
    and dark**.
  - Shell: rail at 768, sheet with focus handling at 360, current link.
  - Table: sort, select, bulk delete through the dialog, toast, URL state.
  - Form: submit empty → errors and focus on the summary; fill → success.
    Also with JavaScript disabled.
  - Theme: choose Dark, reload → no flash (the `<html>` attribute is set
    before first paint), choice kept.
  - Errors: unknown invoice → not-found page; a forced failure → the
    section's error boundary, **Try again** recovers. The failure is
    injected only when the test server runs with
    `REF_APP_FAULTS=1`, never in a normal build (**decision needed: §9,
    question 3**).
  - Instant navigation: `@next/playwright`'s `instant()` checks that each
    section's shell and skeleton show at once on navigation (the helper is
    experimental; if it proves flaky, it stays out of CI and I say so).
- **Lint, typecheck, format check, build** in CI.

## 6. CI and deploy

- **GitHub Actions** (`ci.yml`): install with `NPM_TOKEN` from a repository
  secret, named in the runner's `~/.npmrc` (pnpm ignores `${NPM_TOKEN}` in
  the project `.npmrc`; finding 10), as cross-org apps will (ARCHITECTURE §11.2), so this app proves the
  path SolarLayout apps use. Then lint, typecheck, format check, build,
  Playwright (browsers cached), report uploaded on failure. Actions pinned to
  commit SHAs, as in the library.
- **Vercel**: `NPM_TOKEN` as an environment variable; preview per pull
  request, production on `main`. Not linked without your yes. The install
  needs the token named in a user-level `.npmrc` there too (finding 10).

## 7. Repo layout

```
domain/invoicing/          pure rules: Invoice, Money, InvoiceId, errors, the repository port
application/invoicing/     use cases (queries, commands), ports, views
infrastructure/            adapters: in-memory repository, seed, console notifier
server/                    composition root (server-only): cached reads, writes, fault hook
app/
  layout.tsx               html, ThemeScript, ThemeProvider, metadata
  global-error.tsx  not-found.tsx  icon.svg  globals.css
  (marketing)/
    layout.tsx             Nav + footer
    page.tsx  loading.tsx  error.tsx            landing page at /
  (app)/
    layout.tsx             AppShell + sidebar, ToastProvider (a sign-in check goes here)
    dashboard/page.tsx  loading.tsx  error.tsx  /dashboard
    invoices/
      page.tsx  loading.tsx  error.tsx  actions.ts
      new/page.tsx
      [id]/page.tsx  not-found.tsx  error.tsx
    settings/page.tsx
components/                compositions of @rensaar/ui (sidebar, figures, invoice list and table)
lib/                       Zod validation, URL search params, formatting
e2e/                       Playwright specs (pages, states, flows) with axe
.github/workflows/ci.yml  .npmrc  .nvmrc
README.md  CLAUDE.md  AGENTS.md  docs/ (PLAN, ARCHITECTURE, DEVELOPMENT)
```

`AGENTS.md` is the block `next dev` writes (Next.js asks for it to be
committed). `CLAUDE.md` holds this app's standing rules: the design system is
the authority, nothing invented, install only from GitHub Packages, never
commit a token.

The README's "Getting started" and `CLAUDE.md` both link the library's
[`PACKAGE-ACCESS.md`](https://github.com/rensaar/rensaar-ui/blob/main/docs/PACKAGE-ACCESS.md)
(one-time machine setup to install `@rensaar/*`) and
[`RELEASING.md`](https://github.com/rensaar/rensaar-ui/blob/main/docs/RELEASING.md)
(this app is the release smoke test), rather than repeating them.

## 8. Library findings (one release fixes them all)

Every problem the app finds in `rensaar-ui` goes here, with a
`TODO(finding N)` at each workaround in the code. They are filed as a few
grouped issues on `rensaar/rensaar-ui` (not one per finding: A is
[#3](https://github.com/rensaar/rensaar-ui/issues/3), B
[#4](https://github.com/rensaar/rensaar-ui/issues/4), C
[#5](https://github.com/rensaar/rensaar-ui/issues/5), D
[#6](https://github.com/rensaar/rensaar-ui/issues/6)), fixed on one
branch there and shipped in one release; then the app moves to it and drops
the workarounds.

**Status (13 Dec 2026):** `@rensaar/ui` 1.1.0 fixed 1, 2, 3, 5 and 6; 1.1.1
finished 9 (1.1.0 only stopped the drawn box taking the click: the input was
still clipped to 1px, so the label took it). 10 (the token line in the app's
`.npmrc`) is fixed in the library's docs, ADR 0008. 4 and 7 were settled in
#6 as design system 1.10 (a skip link in the App shell, and the Record list
for an app's main collection on phones) and shipped in 1.2.0, which the app
now uses. The app's workarounds for all of them are gone. 8 was withdrawn.

| #   | Finding                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Kind      | Issue group      |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------- |
| 1   | README's Next.js step uses `@tailwindcss/postcss`; Next 16.5 and `create-next-app` use the Turbopack loader `@tailwindcss/turbopack` in `next.config.ts`. The smoke test checks only PostCSS.                                                                                                                                                                                                                                                                                                              | docs/test | A                |
| 2   | README's install step doesn't add `lucide-react`, which `SidebarLink`, `EmptyState` and `Icon` take.                                                                                                                                                                                                                                                                                                                                                                                                       | docs      | A                |
| 3   | `Combobox`, `MultiCombobox`, `DatePicker`, `DateRangePicker` can't be used in a plain `<form>`: `name` lands on the visible text input, so the form submits the label or formatted date.                                                                                                                                                                                                                                                                                                                   | bug       | B                |
| 4   | No skip link in the App shell; the design system is silent.                                                                                                                                                                                                                                                                                                                                                                                                                                                | DS call   | fixed (1.2.0)    |
| 5   | `EmptyState`'s `titleLevel` stops at 2: a page that is only an empty state (a 404) can't make it its `h1`.                                                                                                                                                                                                                                                                                                                                                                                                 | API       | C                |
| 6   | `PagePrevious`/`PageNext` ignore `asChild` (their children are replaced by the chevron), so they can't wrap a router `Link`.                                                                                                                                                                                                                                                                                                                                                                               | bug       | C                |
| 7   | The design system has no small-screen pattern for tabular records: `table-min-width` (480px) makes every table scroll sideways on a 360px phone. The app uses a list on phones.                                                                                                                                                                                                                                                                                                                            | DS call   | fixed (1.2.0)    |
| 8   | ~~`THEME_STORAGE_KEY` isn't exported.~~ It is (`@rensaar/ui/theme-provider`); withdrawn.                                                                                                                                                                                                                                                                                                                                                                                                                   | —         | —                |
| 9   | `Checkbox` / `TableSelectCell`: the decorative box (`aria-hidden` span) sits over the input and takes the pointer events, so `locator.check()` in Playwright never lands. Add `pointer-events-none`.                                                                                                                                                                                                                                                                                                       | bug       | C                |
| 10  | README and ARCHITECTURE §11 put `//npm.pkg.github.com/:_authToken=${NPM_TOKEN}` in the app's `.npmrc`. pnpm ignores `${…}` there (a cloned repo could send the token elsewhere), so installs and CI get 401. It belongs in `~/.npmrc` (or CI's), as PACKAGE-ACCESS already does.                                                                                                                                                                                                                           | docs      | fixed (ADR 0008) |
| 11  | The top `Nav` has no skip link: design system 1.10 added one to the App shell only, so a marketing page has no `.skip-link` to pass its bar. Landmarks still let screen readers skip it, and axe passes.                                                                                                                                                                                                                                                                                                   | DS call   | D                |
| 12  | No theme switch in the design system or library. The landing footer's icon-only `ThemeSwitch` (`components/theme-switch.tsx`) is built here from `SegmentedControl`, with the "System until loaded" logic in `components/use-theme-choice.ts`. `SegmentedControl` also has no visually hidden label, so the group name sits in an `sr-only` span inside its label. Proposed: a `ThemeSwitch` and the hook in `@rensaar/ui`, plus a hidden-label option on `SegmentedControl`, via the design system first. | DS call   | D                |

Also for the library, not app-facing: `ci.yml` uses action tags while
`release.yml` pins SHAs (added to issue #2).

Not library problems, noted: Next's ESLint plugins declare peers up to ESLint
9 while `create-next-app` installs ESLint 10 (upstream); pnpm's one-day
release age blocks installing a version on its release day (see §9).

## 9. Decisions

Decided 13 Dec 2026: 1, 2 and 3 as recommended; 6, 7 and 8 as written. 4 is open until CI is pushed.

1. **Navigation:** App shell only, no top `Nav`, as the design system requires
   (recommended). Or should the app also show a marketing-style page with the
   top `Nav`, as a separate route group, to demonstrate both patterns?
   **Revised 13 Dec 2026 (issue #3):** both. A landing page at `/` in
   `(marketing)` uses the `Nav`; the App shell screens are in `(app)`, and the
   dashboard moved to `/dashboard`.
2. **Data:** an in-memory store with seeded sample data (recommended, no
   service to run), or a real database (e.g. Postgres on Vercel) to show a
   production data layer?
3. **Error demo:** fault injection behind a server-only `REF_APP_FAULTS`
   variable that only the e2e server sets (recommended), or test error
   boundaries only in unit tests?
4. **GitHub and Vercel steps you'd do (or approve):** add the `NPM_TOKEN`
   repository secret (a classic `read:packages` token; for now yours, later
   the machine account from §11.2), give this repo read access to both
   packages, and later the Vercel project.
5. **Release age:** pnpm refuses versions under a day old. The app has an
   exact-version exception for each release (`@rensaar/tokens@1.0.1`,
   `@rensaar/ui@1.2.0`), added on its release day.
   Should the app keep a standing exception for `@rensaar/*` (our own
   packages; a release can then be tested in the app the same day), or wait a day
   after each release?
6. **Skip link** (finding 4): yes, decided 13 Dec 2026; design system 1.10,
   `@rensaar/ui` 1.2.0 (`AppShell` renders it).
7. **Phone layout for tables** (finding 7): the app's list, adopted as the
   design system's Record list (1.10) for an app's main collection below
   600px; `RecordList` in `@rensaar/ui` 1.2.0. Smaller tables keep scrolling.
8. **Renovate: not used** (decided 13 Dec 2026). Not worth it for a
   reference app. After each `@rensaar/*` release the app is moved to it by
   hand, on a branch, and its CI is the smoke test (DEVELOPMENT "Upgrading").
   This overrides the build prompt and ARCHITECTURE §13, which asked for
   Renovate here.

## 10. Order of work

1. Scaffold (from `create-next-app` 16.5.1), README setup steps word for word,
   the shell and one page; build and run on this machine.
2. Data layer and Server Actions; dashboard, table, detail, form, dialogs,
   settings; loading, error and not-found states.
3. Playwright + axe at three widths, both themes.
4. CI, README, `CLAUDE.md` (Renovate dropped: §9, decision 8).
5. The `rensaar-ui` README and smoke-test fixes, on their own branch.
6. All checks green locally; commits on `phase-6/reference-app`; then I ask
   before pushing anything or creating the Vercel project.
