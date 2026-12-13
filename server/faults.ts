import "server-only";

const seen = globalThis as unknown as { __faults?: Set<string> };

/**
 * Fault injection for the end-to-end tests of the error boundaries. Only when
 * the server runs with `REF_APP_FAULTS=1` (the Playwright server does; a
 * normal build never does): `?fault=<token>` fails the request once per
 * token, so the boundary's "Try again" can be seen to recover.
 *
 * Expect one "Unexpected cache miss after cache warming phase" in the server
 * log per fault: Next renders a request twice (a warm-up pass, then the
 * real one) and only the first pass throws. That is this test hook, not the
 * app.
 */
export function maybeFail(token: string | undefined): void {
  if (process.env.REF_APP_FAULTS !== "1" || !token) return;
  seen.__faults ??= new Set();
  if (seen.__faults.has(token)) return;
  seen.__faults.add(token);
  throw new Error(`Injected fault (${token})`);
}
