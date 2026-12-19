# Rensaar reference app: standing rules

This app is the template every Rensaar web app copies, and the smoke test
for each `@rensaar/ui` release. Hold it to that standard: no shortcuts, no
workarounds left unexplained, no "good enough for a demo". Start with
[README.md](README.md), then [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
and [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). `AGENTS.md` holds Next.js's
own notes for agents; read the docs in `node_modules/next/dist/docs/` before
you use a Next.js API.

## The design system is the authority

- This app follows the **Rensaar Web Design System**. Its authority is the
  copy pinned in `rensaar-ui`,
  [design/web-ds](https://github.com/rensaar/rensaar-ui/tree/main/design/web-ds):
  start with its `README.md`. Before building or restyling a screen, read the
  part that covers it and say which version you used.
- The separate Rensaar Design System (the `rensaar-design-system` plugin) is
  for print, decks and documents. Never use it for this app.
- **Precedence:** Rensaar Web Design System > `@rensaar/tokens` >
  `@rensaar/ui` > this repo's docs > your own judgement.
- Build from `@rensaar/ui` components, and never build a lookalike of one. If
  a part is missing or doesn't fit, ask whether an unrelated product could use
  it unchanged:
  - **Yes:** it belongs in the library. Record a finding (below) and fix it in
    `rensaar-ui`.
  - **No, it knows about this product:** it belongs to this app, in
    `components/`, built from `@rensaar/ui`
    ([why](https://github.com/rensaar/rensaar-ui/blob/main/docs/adr/0024-app-components-live-in-the-app.md)).

## Rules

- **Nothing invented.** No hex, rgb, px or arbitrary Tailwind values
  (`-[...]`), and no spacing off the design system's steps. Use only the
  theme utilities `@rensaar/ui/theme.css` defines. No new colours, radii or
  shadows, no emoji. The `@rensaar/eslint-config` preset enforces this.
- **Words come from the catalog.** Every string a person reads, labels,
  placeholders, page titles and error messages included, is in
  `messages/en.json` and reaches the code through `lib/messages.ts`, never as
  a literal. Keep sentences whole: use a `{slot}`, not joined pieces. The
  domain refuses with a code, and `refusal()` gives the words. ESLint finds
  text between tags; props and other strings are yours to check.
- **Layers.** Dependencies point inward:
  - `app` and `components` → `server` → `application` → `domain`;
  - `infrastructure` implements ports;
  - ESLint enforces this. Never silence the rule: move the code to the
    right layer.
- **Server Actions validate.** Check the shape with Zod (`lib/validation`).
  Leave rules to the domain. Never trust what the browser sent.
- **Every route** gets `loading.tsx`, `error.tsx` and, if it takes an id,
  `not-found.tsx`. Request-time reads (`params`, `searchParams`, client URL
  hooks) go inside `<Suspense>` so the static shell stays instant. A page
  that reads no data, such as the landing page, has no `loading.tsx`: it would
  only hide the finished page behind a skeleton.
- **Phones get their own layout.** Check 360, 768 and 1280 px. No sideways
  page scroll, 44px touch targets, and no squeezed desktop tables.
- **Accessible in both themes.** axe passes in light and dark; keyboard and
  visible focus everywhere; one `h1` per page.
- **No effects for derived state.** The React Compiler lint
  (`react-hooks/set-state-in-effect`) is on. React to an action's result
  inside the action wrapper, and use `useSyncExternalStore` for browser-only
  values.
- **Tests test logic.** A rule, a calculation, parsing, or a flow that can
  break. No test for coverage's sake, and none that is vague, trivial or a
  repeat of one here or in `@rensaar/ui`. See
  [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#what-gets-a-test).
- **Never weaken a check.** Don't disable a lint rule, test or axe rule. If
  a check fails and can't be fixed cleanly, stop and report.

## Packages and secrets

- `@rensaar/*` come from GitHub Packages only. No workspace links, no
  `file:` paths, no vendored copies.
- Follow the library's
  [PACKAGE-ACCESS.md](https://github.com/rensaar/rensaar-ui/blob/main/docs/PACKAGE-ACCESS.md).
  The person creates and pastes the token. Never ask for it, read it, print
  it or write it to a file. The repo's `.npmrc` holds only the registry;
  the auth line, naming `${NPM_TOKEN}`, is in `~/.npmrc` (pnpm ignores it in
  a project `.npmrc`). Run installs
  through `zsh -i -c '…'` if your shell doesn't load the person's profile.
- Check current versions with `npm view <pkg> version` before adding a
  dependency.

## Library findings

When the app hits a gap or bug in `@rensaar/ui`:

1. Add it to `docs/PLAN.md` §8.
2. Mark any workaround in the code with `TODO(finding N)`.
3. Group the findings into a few GitHub issues on `rensaar/rensaar-ui`, not
   one per finding.

When a release fixes a finding, update the dependency, remove the
workaround and its TODO, and close the finding.

## Git

One branch per piece of work; small conventional commits; merge to `main`
only when `lint`, `typecheck`, `test`, `format:check` and `test:e2e` pass.
Ask before pushing, creating a GitHub or Vercel setting, or linking a Vercel
project.

## Commands

| Command                            | What it does                                |
| ---------------------------------- | ------------------------------------------- |
| `pnpm dev`                         | Dev server                                  |
| `pnpm build && pnpm start`         | Production build and server                 |
| `pnpm lint` / `typecheck` / `test` | ESLint (layers included), types, unit tests |
| `pnpm test:e2e`                    | Playwright + axe, 3 widths × 2 themes       |
| `pnpm format` / `format:check`     | Prettier                                    |
