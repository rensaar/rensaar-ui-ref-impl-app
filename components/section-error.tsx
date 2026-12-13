"use client";

import { useEffect } from "react";
import { Alert, AppShellBody, Button } from "@rensaar/ui";
import { PageHeader } from "./page-header";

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
    <>
      <PageHeader title={title} />
      <AppShellBody className="grid content-start max-w-tablet gap-4">
        <Alert tone="error" title={`${title} couldn't load.`} role="alert">
          Something went wrong on our side. Try again; if it keeps happening,
          quote this reference: <code>{error.digest ?? "none"}</code>.
        </Alert>
        <div>
          <Button variant="primary" onClick={() => retry()}>
            Try again
          </Button>
        </div>
      </AppShellBody>
    </>
  );
}
