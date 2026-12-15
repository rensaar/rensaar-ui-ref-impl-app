"use client";

import { SectionError } from "@/components/section-error";
import { messages } from "@/lib/messages";

export default function InvoiceError(props: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <SectionError title={messages.invoice.name} {...props} />;
}
