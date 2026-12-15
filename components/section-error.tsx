"use client";

import { useEffect } from "react";
import { Alert, Button } from "@rensaar/ui";
import { Page } from "./page";

/**
 * The body of every section's error.tsx. The shell and sidebar stay, so the
 * person can try again or go elsewhere.
 */
export function SectionError({
  title,
  error,
  retry,
}: {
  title: string;
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    // A real app reports to its error tracker here.
    console.error(error);
  }, [error]);
  return (
    <Page title={title}>
      <Alert
        tone="danger"
        title={`${title} could not be loaded`}
        role="alert"
        className="max-w-prose"
        actions={
          <Button size="sm" onClick={() => retry()}>
            Try again
          </Button>
        }
      >
        Try again. If the error happens again, quote this reference:{" "}
        <code>{error.digest ?? "none"}</code>.
      </Alert>
    </Page>
  );
}
