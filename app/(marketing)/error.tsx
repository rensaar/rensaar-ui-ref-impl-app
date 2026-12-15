"use client";

import { useEffect } from "react";
import { Button, CableRouteArt, SystemPage } from "@rensaar/ui";
import { fill, messages } from "@/lib/messages";

const text = messages.states;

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
      title={text.pageNotLoaded}
      actions={
        <Button variant="primary" onClick={() => retry()}>
          {text.tryAgain}
        </Button>
      }
      meta={fill(text.reference, {
        reference: error.digest ?? text.noReference,
      })}
    >
      {text.pageNotLoadedDetail}
    </SystemPage>
  );
}
