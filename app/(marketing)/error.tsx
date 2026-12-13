"use client";

import { useEffect } from "react";
import { Alert, Button, Container, Heading } from "@rensaar/ui";

// An error on a public page. The Nav and footer stay, so the person can try
// again or go elsewhere.
export default function MarketingError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    // A real app reports to its error tracker here.
    console.error(error);
  }, [error]);
  return (
    <Container className="grid max-w-tablet gap-4 py-8">
      <Heading level={1}>Page not loaded</Heading>
      <Alert tone="error" role="alert">
        This page could not be loaded. Try again. If the error happens again,
        quote this reference: <code>{error.digest ?? "none"}</code>.
      </Alert>
      <div>
        <Button variant="primary" onClick={() => retry()}>
          Try again
        </Button>
      </div>
    </Container>
  );
}
