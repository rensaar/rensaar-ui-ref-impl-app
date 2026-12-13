"use client";

import { SectionError } from "@/components/section-error";

export default function DashboardError(props: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <SectionError title="Dashboard" {...props} />;
}
