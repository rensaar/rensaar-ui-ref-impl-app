"use client";

import { useEffect } from "react";
import { Alert, Button } from "@rensaar/ui";
import { fill, messages } from "@/lib/messages";
import { Page } from "./page";
import { Sentence } from "./sentence";

const text = messages.states;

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
        title={fill(text.sectionNotLoaded, { section: title })}
        role="alert"
        className="max-w-prose"
        actions={
          <Button size="sm" onClick={() => retry()}>
            {text.tryAgain}
          </Button>
        }
      >
        <Sentence
          message={text.sectionNotLoadedDetail}
          values={{
            reference: <code>{error.digest ?? text.noReference}</code>,
          }}
        />
      </Alert>
    </Page>
  );
}
