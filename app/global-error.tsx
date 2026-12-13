"use client";

// The last line of defence: an error in the root layout itself. It replaces
// the root layout, so it brings its own <html>, stylesheet and theme script.
import { Alert, Button, Container, Heading, ThemeScript } from "@rensaar/ui";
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
        <title>Something went wrong · Rensaar reference app</title>
      </head>
      <body>
        <Container className="grid gap-4 py-8">
          <Heading level={1}>Something went wrong</Heading>
          <Alert tone="error" title="The app couldn't load.">
            Try again. If it keeps happening, quote this reference:{" "}
            <code>{error.digest ?? "none"}</code>.
          </Alert>
          <div>
            <Button variant="primary" onClick={() => retry()}>
              Try again
            </Button>
          </div>
        </Container>
      </body>
    </html>
  );
}
