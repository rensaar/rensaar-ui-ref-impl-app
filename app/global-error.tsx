"use client";

// The last line of defence: an error in the root layout itself. It replaces
// the root layout, so it brings its own <html>, stylesheet and theme script.
import { Button, CableRouteArt, SystemPage, ThemeScript } from "@rensaar/ui";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <title>App not loaded · Rensaar reference app</title>
      </head>
      <body>
        <main>
          <SystemPage
            art={<CableRouteArt />}
            code="500"
            title="App not loaded"
            actions={
              <Button variant="primary" onClick={() => retry()}>
                Try again
              </Button>
            }
            meta={`Reference: ${error.digest ?? "none"}`}
          >
            The app could not be loaded. The fault is ours. Try again. If it
            happens again, quote the reference below.
          </SystemPage>
        </main>
      </body>
    </html>
  );
}
