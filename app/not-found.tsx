import type { Metadata } from "next";
import Link from "next/link";
import { Button, NoResultsArt, SystemPage } from "@rensaar/ui";
import { messages } from "@/lib/messages";

const text = messages.states;

export const metadata: Metadata = { title: text.pageNotFound };

// Any URL that matches no route. Outside the App shell, like a 404 should be.
export default function NotFound() {
  return (
    <main>
      <SystemPage
        art={<NoResultsArt />}
        code="404"
        title={text.pageNotFound}
        actions={
          <>
            <Button asChild variant="primary">
              <Link href="/dashboard">{text.goToDashboard}</Link>
            </Button>
            <Button asChild>
              <Link href="/">{text.goHome}</Link>
            </Button>
          </>
        }
      >
        {text.pageNotFoundDetail}
      </SystemPage>
    </main>
  );
}
