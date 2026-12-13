"use client";

import { SectionError } from "@/components/section-error";

export default function InvoiceError(props: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <SectionError title="Invoice" {...props} />;
}
