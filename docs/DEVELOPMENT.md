# Developer notes

Day-to-day work on this app. For first-time setup see
[README.md → Quick start](../README.md#quick-start); for the design, see
[ARCHITECTURE.md](ARCHITECTURE.md).

## Setting up a machine

1. **Node.js** from `.nvmrc` (`nvm use`) and pnpm through Corepack
   (`corepack enable`). pnpm refuses packages released less than a day ago
   (`minimumReleaseAge`); see "Upgrading" below.
2. **Package access.** Follow the library's
   [PACKAGE-ACCESS.md](https://github.com/rensaar/rensaar-ui/blob/main/docs/PACKAGE-ACCESS.md)
   once. In short, it sets up:
   - a classic GitHub token with `read:packages`, kept in your keychain;
   - `NPM_TOKEN` exported from your shell profile.

   Check it with `npm view @rensaar/ui version`. It prints a version, or
   E401/E403 if the token is wrong.

3. `pnpm install`, then `pnpm exec playwright install chromium` for the e2e
   tests.
4. Editor: use the workspace TypeScript, and turn on the ESLint and Prettier
   extensions. Tailwind IntelliSense reads `app/globals.css`.

## Running

| You want                    | Run                                                            | Notes                                                                             |
| --------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| To develop                  | `pnpm dev`                                                     | http://localhost:3000. The Next.js dev overlay shows which parts block navigation |
| What users get              | `pnpm build && pnpm start`                                     | Caching and prerendering behave as in production only here                        |
| To see the error boundaries | `REF_APP_FAULTS=1 pnpm start`, then `/invoices?fault=anything` | Each `fault` token fails once, so **Try again** recovers                          |
| Clean data                  | Restart the server                                             | The store is in memory                                                            |

## Adding a feature

Work from the inside out. Each step has its own check.

1. **Domain.** Add the rule to `domain/<context>/` with a unit test next to
   it (`*.test.ts`; see [What gets a test](#what-gets-a-test)), e.g. "an invoice can be cancelled only before it is
   paid". Throw a `DomainError` with a code when the rule is broken: add the
   code to `DomainErrorCode`, and its words to `refusals` in
   `messages/en.json` (the typecheck fails until you do).
   Run `pnpm test`.
2. **Use case.** Add a command or query to `application/<context>/`. Test it
   with `InMemoryInvoiceRepository` and fake ports, as
   `application/invoicing/commands.test.ts` does. If the UI needs to know
   whether the action is allowed, add a field to the view (`canBeCancelled`).
3. **Composition root.** Expose it from `server/<context>.ts`:
   - for a read: `"use cache"`, `cacheTag`, `cacheLife`;
   - for a write: call `updateTag` after a success.
4. **Server Action.** In `app/…/actions.ts`, check the input's shape with Zod
   (`lib/validation`), call `server/`, map `DomainError` codes to
   fields, and put refusals into words with `refusal()`.
5. **UI.** Server Component page first; client components only for what's
   interactive. Build it from `@rensaar/ui` parts, never a lookalike of
   one. If a part is missing that any product could use, record a finding
   ([CLAUDE.md](../CLAUDE.md#library-findings)).
6. **Words.** Put every string a person reads in `messages/en.json`, then read
   it as `messages.…`. For values use `fill()`, for counts `plural()`, and for
   an element inside a sentence `<Sentence>` (`components/sentence.tsx`).
7. **States.**
   - Add `loading.tsx`, `error.tsx` and `not-found.tsx` if it is a new route.
   - Leave out `loading.tsx` if the page reads no data: a long prerendered page
     would show its skeleton first, and a keyboard would find nothing in it.
   - Put request-time reads inside `<Suspense>`.
   - Give skeletons the frame of what they stand in for.
8. **Every width.** Check 360, 768 and 1280 px in both themes. A phone layout
   is designed, not squeezed.
9. **Tests.** Add the flow to `e2e/` if it crosses layers, and the page to `PAGES` in
   `e2e/pages.spec.ts`, which runs axe on it.

## Testing

### What gets a test

Tests check logic: a rule, a calculation, parsing, or a flow that crosses
layers. Before you add one, name the bug in our code that would make it fail.
If you can't, don't write it.

- **Test each thing once, at the lowest layer that can show it.** Cases and
  limits go in unit tests. An end-to-end test proves that a flow works, not
  every case of it.
- **Leave out:**
  - what a library already tests: `@rensaar/ui` parts, the theme, the skip
    link, Next.js;
  - what can't really break: a link's address, a fixed string, a default;
  - tests written to raise coverage. There is no coverage target.
- **Assert the result exactly:** the id, the amount, the refusal's code. "It
  rendered" or "it didn't throw" is not a result.
- **The one exception** is the page checks in `e2e/pages.spec.ts` (axe, sideways
  scroll, script errors). They are not logic: they hold the accessibility and
  phone rules, and make this app the smoke test for `@rensaar/ui` releases.

### How they run

| Layer             | Tool             | Where                      | Runs in                      |
| ----------------- | ---------------- | -------------------------- | ---------------------------- |
| Domain rules      | Vitest           | `domain/**/*.test.ts`      | milliseconds, no browser     |
| Use cases         | Vitest, fakes    | `application/**/*.test.ts` | milliseconds                 |
| Parsing, messages | Vitest           | `lib/**/*.test.ts`         | milliseconds                 |
| Pages, flows      | Playwright + axe | `e2e/*.spec.ts`            | a production build, 3 widths |

The e2e server has three settings that a normal build never has:

- `REF_APP_FAULTS=1` turns on fault injection.
- `EXPOSE_TESTING_API=1` enables Next's testing API, so that `instant()`
  from `@next/playwright` can pause a navigation and check the static shell.
- It runs on port 3200, so it doesn't clash with `pnpm dev`.

Tests that change data run one at a time (one server, one store). Each
viewport works on different invoices (`ROW` in `e2e/flows.spec.ts`).

Useful commands:

```bash
pnpm test:e2e --project=mobile
```

```bash
pnpm test:e2e --ui
```

```bash
pnpm exec playwright show-trace test-results/<test>/trace.zip
```

Locally, Playwright reuses a server already on port 3200. Stop it after
changing code, or the tests run against the old build.

## Lint rules this app adds

`pnpm lint` runs the Next.js and React rules, the layer boundaries
([ARCHITECTURE.md](ARCHITECTURE.md#1-domain-driven-layers)) and these three:

| Rule                         | Where                                    | Stops                                                                             | Doesn't see                                                                 |
| ---------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `rensaar/no-literals`        | every `.ts` and `.tsx` file except tests | a hex or `rgb()` colour, a px size, an arbitrary Tailwind value such as `p-[4px]` | a named colour, such as `red`                                               |
| `rensaar/no-unknown-classes` | `.tsx` files except tests                | a class the theme does not have, such as a misspelt one                           | a class kept in a constant outside `cn()` and `cva()`                       |
| `react/jsx-no-literals`      | `.tsx` files in `app/` and `components/` | text between tags that isn't from the catalog                                     | text in props (`label="…"`), objects and `.ts` files: look for it in review |

## Upgrading

- **`@rensaar/*`:** after each release, move the app to it on a branch:
  `pnpm add @rensaar/ui@^<version> @rensaar/tokens@^<version>` and
  `pnpm add -D @rensaar/eslint-config@^<version>`, then the checks and a pull request. CI is the smoke test: if it passes, merge
  it. There is no Renovate (PLAN §9, decision 8).
- **Next.js:** read the upgrade guide in `node_modules/next/dist/docs/` and
  follow the reminders `next build` prints (`AGENTS.md`). Keep `AGENTS.md`
  committed.
- **Anything else:** check the version with `npm view <pkg> version` first.
  pnpm won't install a release younger than a day; wait rather than adding
  an exception. The only exception is `@rensaar/*`, in
  `pnpm-workspace.yaml` (PLAN §9, decision 5).

## Troubleshooting

| Symptom                                                 | Cause and fix                                                                                                                 |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install`: E401 for `@rensaar/*`                   | `NPM_TOKEN` not set in this shell, or expired. `echo ${NPM_TOKEN:+set}`; open a new terminal; see PACKAGE-ACCESS              |
| `pnpm install`: `ERR_PNPM_NO_MATURE_MATCHING_VERSION`   | The version is under a day old. Wait, or pin the previous version                                                             |
| Build: "encountered URL data … outside of `<Suspense>`" | A `params`/`searchParams` read or a client URL hook in the shell. Move it into a Suspense boundary (see `app-sidebar.tsx`)    |
| Lint: `no-restricted-imports` with a layer message      | An import points outward. Move the code to the right layer, or go through `server/`                                           |
| Lint: `rensaar/no-literals`                             | A value from outside the design system (a hex, px, `-[...]` or an off-grid step). Use a theme utility; never silence the rule |
| Lint: `react/jsx-no-literals`                           | Text written between tags. Move it to `messages/en.json` and read it through `lib/messages.ts`                                |
| "No value for {…}"                                      | A message has a `{slot}` that the call to `fill()` or `<Sentence>` gave no value. The names must match                        |
| Lint: `react-hooks/set-state-in-effect`                 | Derived state in an effect. React to the action's result in the action wrapper, or use `useSyncExternalStore`                 |
| A page looks stale after a change                       | `pnpm start` serves the last build: rebuild. Data changes need `updateTag` in `server/`                                       |
| e2e runs against old code                               | A server is still on port 3200. Stop it                                                                                       |
| Styles missing for a component                          | `app/globals.css` must `@source` the library's `dist`                                                                         |
