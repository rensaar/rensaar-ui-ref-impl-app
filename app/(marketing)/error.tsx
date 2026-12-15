"use client";

import { useEffect } from "react";
import { Button, CableRouteArt, SystemPage } from "@rensaar/ui";

// An error on a public page. The bar and footer stay, so the person can try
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
    <SystemPage
      role="alert"
      className="min-h-full"
      art={<CableRouteArt />}
      code="500"
      title="Page not loaded"
      actions={
        <Button variant="primary" onClick={() => retry()}>
          Try again
        </Button>
      }
      meta={`Reference: ${error.digest ?? "none"}`}
    >
      This page could not be loaded. The fault is ours. Try again. If it happens
      again, quote the reference below.
    </SystemPage>
  );
}
