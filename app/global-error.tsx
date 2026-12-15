"use client";

// The last line of defence: an error in the root layout itself. It replaces
// the root layout, so it brings its own <html>, stylesheet and theme script.
import { Button, CableRouteArt, SystemPage, ThemeScript } from "@rensaar/ui";
import { fill, messages, pageTitle } from "@/lib/messages";
import "./globals.css";

const text = messages.states;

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
        <title>{pageTitle(text.appNotLoaded)}</title>
      </head>
      <body>
        <main>
          <SystemPage
            art={<CableRouteArt />}
            code="500"
            title={text.appNotLoaded}
            actions={
              <Button variant="primary" onClick={() => retry()}>
                {text.tryAgain}
              </Button>
            }
            meta={fill(text.reference, {
              reference: error.digest ?? text.noReference,
            })}
          >
            {text.appNotLoadedDetail}
          </SystemPage>
        </main>
      </body>
    </html>
  );
}
