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
      <Heading level={1}>Something went wrong</Heading>
      <Alert tone="error" title="This page couldn't load." role="alert">
        Try again. If it keeps happening, quote this reference:{" "}
        <code>{error.digest ?? "none"}</code>.
      </Alert>
      <div>
        <Button variant="primary" onClick={() => retry()}>
          Try again
        </Button>
      </div>
    </Container>
  );
}
