import type { Metadata } from "next";
import Link from "next/link";
import { Button, NoResultsArt, SystemPage } from "@rensaar/ui";

export const metadata: Metadata = { title: "Page not found" };

// Any URL that matches no route. Outside the App shell, like a 404 should be.
export default function NotFound() {
  return (
    <main>
      <SystemPage
        art={<NoResultsArt />}
        code="404"
        title="Page not found"
        actions={
          <>
            <Button asChild variant="primary">
              <Link href="/dashboard">Go to the dashboard</Link>
            </Button>
            <Button asChild>
              <Link href="/">Go to the home page</Link>
            </Button>
          </>
        }
      >
        The address may be mistyped, or the page has moved.
      </SystemPage>
    </main>
  );
}
