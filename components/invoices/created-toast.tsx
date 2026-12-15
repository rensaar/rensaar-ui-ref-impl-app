"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { Toast } from "@rensaar/ui";
import { messages } from "@/lib/messages";

/** After a redirect from the new-invoice form: confirm, then tidy the URL. */
export function CreatedToast({ id }: { id: string }) {
  const created = useSearchParams().get("created") === "1";
  const router = useRouter();
  const path = usePathname();
  if (!created) return null;
  return (
    <Toast
      tone="success"
      defaultOpen
      description={id}
      onOpenChange={(open) => {
        if (!open) router.replace(path as Route, { scroll: false });
      }}
    >
      {messages.invoice.draftSaved}
    </Toast>
  );
}
