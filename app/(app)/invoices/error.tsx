"use client";

import { SectionError } from "@/components/section-error";

export default function InvoicesError(props: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <SectionError title="Invoices" {...props} />;
}
