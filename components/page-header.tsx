import type { ReactNode } from "react";
import { AppShellHeader, AppShellTitle, Tag } from "@rensaar/ui";

/** The shell header every page uses: its h1, the sample-data tag, one action. */
export function PageHeader({
  title,
  action,
}: {
  title: ReactNode;
  action?: ReactNode;
}) {
  return (
    <AppShellHeader>
      <AppShellTitle>{title}</AppShellTitle>
      {/* Room is short on mobile: the title and the action come first. */}
      <Tag tone="outline" className="hidden tablet:inline-flex">
        Sample data
      </Tag>
      {action}
    </AppShellHeader>
  );
}
