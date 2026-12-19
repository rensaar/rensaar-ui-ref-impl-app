# Architecture

This app is a template, so this document explains why it is built the way it
is as well as what it does. Each section names the files to read.

## 1. Domain-driven layers

```
            ┌──────────────────────────────────────────────┐
  browser → │ app/ + components/   (Next.js routes, React) │
            └───────────────┬──────────────────────────────┘
                            │ Server Actions, Server Components
            ┌───────────────▼──────────────────────────────┐
            │ server/   composition root, caching          │
            └───────┬───────────────────────────┬──────────┘
                    │ use cases                 │ wires adapters
            ┌───────▼──────────────┐   ┌────────▼───────────┐
            │ application/         │   │ infrastructure/    │
            │ commands, queries,   │◄──┤ repository,        │
            │ ports, views         │   │ notifier, seed     │
            └───────┬──────────────┘   └────────┬───────────┘
                    │                           │ implements
            ┌───────▼───────────────────────────▼──────────┐
            │ domain/   entities, value objects, rules,    │
            │           repository interface               │
            └──────────────────────────────────────────────┘
```

Dependencies only point inward. `eslint.config.mjs` enforces it: a domain
file that imports `next`, or a page that imports an adapter, fails `pnpm lint`.

### `domain/` (the business)

Plain TypeScript with no framework. It is what changes least and matters
most.

| File            | Holds                                                                                                                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invoice.ts`    | The `Invoice` entity (immutable) and its rules: a new invoice is a draft; only sent or overdue invoices can be paid; only drafts can be deleted (an issued invoice is a tax document); reminders only for money owed |
| `invoice-id.ts` | `InvoiceId`, a branded value object (`INV-2026-0143`), and how the next number is chosen (restarts each year)                                                                                                        |
| `money.ts`      | `Money` in whole paise, so sums never drift; the amount limits                                                                                                                                                       |
| `errors.ts`     | `DomainError`: a rule was broken. `code` says which and `values` about what; the words are in the catalog                                                                                                            |
| `repository.ts` | `InvoiceRepository`, the interface the domain needs. The domain says what it needs; infrastructure provides it                                                                                                       |

Rules live here and nowhere else. The UI asks the views (`canBePaid`,
`canBeDeleted`) rather than repeating a rule. The Server Action doesn't check
them either: the use case calls the domain, and the domain refuses.

### `application/` (what the app does)

| File          | Holds                                                                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `commands.ts` | Writes: `createDraft`, `markPaidMany`, `deleteDrafts`, `sendReminder`. Each one loads, applies the domain, and saves. Bulk commands report what they did and why they refused the rest |
| `queries.ts`  | Reads: a page of invoices, one invoice, the summary, the recent invoices, client names. They return views, never entities                                                              |
| `views.ts`    | `InvoiceView` and friends: plain, serialisable data for the UI. Money becomes rupees here, at the edge                                                                                 |
| `ports.ts`    | What a use case may touch outside: the repository, a notifier, the clock. Tests pass fakes                                                                                             |

### `infrastructure/` (adapters)

`InMemoryInvoiceRepository` implements `InvoiceRepository` with a `Map`.
`consoleNotifier` stands in for email. `seed.ts` holds the sample data. A real
app adds, say, `postgres-invoice-repository.ts` behind the same interface,
and only `server/` changes to use it.

### `server/` (the composition root)

`server/invoicing.ts` is the only place that knows everything. It:

- builds the dependencies (the repository, kept on `globalThis` so it
  survives dev reloads; the notifier; the clock);
- wraps each query in `"use cache"` with `cacheTag("invoices")` and
  `cacheLife("hours")`;
- wraps each command so that a successful write calls
  `updateTag("invoices")`.

Every module here starts with `import "server-only"`, so the build fails if
it is ever imported into client code.

### `app/` and `components/` (the interface)

- Pages are Server Components. They call `server/` and render views.
- `components/` holds the app's own components, built from `@rensaar/ui`: the
  ones that know what an invoice or a project is. A part that an unrelated
  product could use unchanged belongs in the library instead
  ([ADR 0024](https://github.com/rensaar/rensaar-ui/blob/main/docs/adr/0024-app-components-live-in-the-app.md)).
- Server Actions (`app/(app)/invoices/actions.ts`):
  - check the shape of the input with Zod (`lib/validation`);
  - call `server/`;
  - turn domain refusals into field errors, in words (`refusal()`).
- Client components (`"use client"`) are only the interactive parts: the
  sidebar's current marker, the table's selection, the forms and dialogs.

### `messages/` (the words)

`messages/en.json` holds every word the app shows. `lib/messages.ts` is the
only file that reads it:

- `messages` for a fixed string, `fill()` for one with values, `plural()` for
  one that depends on a count, and `pageTitle()` for a browser title;
- `<Sentence>` (`components/sentence.tsx`) puts an element, such as a
  `<code>`, inside a sentence that stays whole in the catalog.

The domain has no words. It refuses with a code, and `refusal()` looks the
code up. The map is typed by `DomainErrorCode`, so a new rule without words
fails the typecheck. Words built into `@rensaar/ui` (the theme switch, the
skip link) stay in the library. Client components import the catalog too, so
it is part of the browser's JavaScript.

## 2. A request, end to end

**Marking invoices paid** (`components/invoices/invoice-table.tsx`):

1. The person picks rows and clicks **Mark paid**.
2. In a transition, `useOptimistic` marks the payable rows paid at once.
3. The `markInvoicesPaid(ids)` Server Action checks that `ids` is an array of
   short strings.
4. `server/invoicing.ts`'s `markPaid` runs the `markPaidMany` use case.
5. For each id, the use case loads the invoice and calls the domain's
   `markPaid`. That refuses a draft with a `DomainError`, which is collected
   as "refused".
6. Saved invoices go to the repository; `updateTag("invoices")` expires every
   cached read.
7. The action returns `{ done, refused }`, with each refusal in words. The
   table shows a toast: success,
   or a warning that gives the domain's reason.
8. Next.js re-renders the page with fresh data, which replaces the optimistic
   state. The dashboard's figures are fresh on the next visit.

## 3. Next.js patterns, and where they are

| Pattern                                  | Where                                                                        | Why                                                                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Cache Components + Partial Prefetching   | `next.config.ts`                                                             | A static shell is prerendered; request-time parts stream in. Navigations are instant                                 |
| `"use cache"` + `cacheTag` / `updateTag` | `server/invoicing.ts`                                                        | Reads are cached across requests and expire exactly when a write changes them                                        |
| URL data inside `<Suspense>`             | `app/(app)/invoices/page.tsx`, `[id]/page.tsx`, `components/app-sidebar.tsx` | `searchParams`, `params` and `usePathname()` are per-URL; reading them outside Suspense would block the shared shell |
| Parallel streaming                       | `app/(app)/dashboard/page.tsx`                                               | The figures and the recent invoices each have their own boundary, so there is no waterfall                           |
| Skeletons with the page's frame          | `components/table-skeleton.tsx`, `figures.tsx`                               | Same columns, same card frames: nothing jumps when data arrives                                                      |
| `loading.tsx` per route that reads data  | `app/(app)/**/loading.tsx`                                                   | Shown at once on navigation. Not on the landing page, which reads no data and arrives whole                          |
| `error.tsx` per route, `retry()`         | `components/section-error.tsx`                                               | The shell stays; the person can try again or go elsewhere. `retry()` (16.x) re-fetches; prefer it to `reset()`       |
| `global-error.tsx`                       | `app/global-error.tsx`                                                       | The last line of defence: it brings its own `<html>`, stylesheet and theme script                                    |
| `not-found.tsx` + `notFound()`           | `app/not-found.tsx`, `app/(app)/invoices/[id]/not-found.tsx`                 | A 404 for unknown URLs, and one inside the shell for unknown invoice numbers                                         |
| Server Actions + `useActionState`        | `reminder-dialog.tsx`, `new-invoice-form.tsx`                                | Forms post to the server, which validates and returns errors by field; `pending` disables the button                 |
| `useOptimistic`                          | `invoice-table.tsx`                                                          | Bulk changes show at once and roll back if the action fails                                                          |
| `redirect()` after create                | `createInvoice` in `actions.ts`                                              | Post/redirect/get: a reload doesn't resubmit                                                                         |
| Typed routes                             | `typedRoutes: true`, `PageProps<…>`, `LayoutProps<…>`                        | Links and params are type-checked                                                                                    |
| React Compiler                           | `reactCompiler: true`                                                        | Memoisation without `useMemo`; its lint rules keep effects honest                                                    |
| Metadata                                 | `app/layout.tsx`, `generateMetadata` in `[id]/page.tsx`                      | A title template, `noindex` for the demo, and `themeColor` from the tokens                                           |
| No theme flash                           | `ThemeScript` in `app/layout.tsx`                                            | Sets `data-theme` in the `<head>` before the first paint                                                             |

## 4. Responsive design

The design system has three viewports: mobile below 600px, tablet from 600px
(`tablet:`) and desktop from 1024px (`desktop:`). Each one gets a layout
designed for it:

- **App shell:** the full sidebar on desktop; below that, a sheet behind the
  menu button. The bar holds the breadcrumb; the page's `h1` and its one
  action sit in the page itself (`components/page.tsx`).
- **Invoices:** a Record list on phones, the design system's pattern
  (`components/invoices/invoice-rows.tsx` maps an invoice to a record). From tablet up, the full table with sort
  headers. On phones, a "Sort by" select stands in for the headers.
- **Figures:** one to a row on phones, two on tablet, four on a wide screen.
- **Forms:** one column. On phones the buttons are full width with the
  primary on top, as in the design system's dialogs.
- **Bulk actions:** the bar floats at the foot of the screen at every width,
  on one row.

The e2e suite checks that no page scrolls sideways at any width.

## 5. Security notes

- Server Actions are public endpoints. Each one validates its input; a real
  app also checks who is calling and what they may change (see the comment
  at the top of `actions.ts`).
- `server/` modules are `server-only`.
- Fault injection only runs when the server has `REF_APP_FAULTS=1`, and each
  token fails once.
- No Content Security Policy yet. `ThemeScript` takes a `nonce` for when one
  is added.
