import type { Metadata } from "next";
import Link from "next/link";
import { Button, Container, EmptyState } from "@rensaar/ui";
import { Compass } from "lucide-react";

export const metadata: Metadata = { title: "Page not found" };

// Any URL that matches no route. Outside the App shell, like a 404 should be.
export default function NotFound() {
  return (
    <Container className="py-8">
      <main>
        {/* TODO(finding 5): EmptyState with titleLevel={1} once the library allows it. */}
        <h1 className="sr-only">Page not found</h1>
        <EmptyState
          icon={Compass}
          titleLevel={2}
          title="Page not found"
          description="The address may be mistyped, or the page has moved."
          action={
            <Button asChild variant="primary">
              <Link href="/">Go to the dashboard</Link>
            </Button>
          }
        />
      </main>
    </Container>
  );
}
