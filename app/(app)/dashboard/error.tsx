"use client";

import { SectionError } from "@/components/section-error";
import { messages } from "@/lib/messages";

export default function DashboardError(props: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <SectionError title={messages.nav.dashboard} {...props} />;
}
