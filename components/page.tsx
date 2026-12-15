import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import {
  AppShellBody,
  AppShellHeader,
  Badge,
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  cn,
  PageHeader,
} from "@rensaar/ui";
import { messages } from "@/lib/messages";

/**
 * The frame every app page uses. The bar says where the page sits; the page
 * itself starts with its h1 and its one main action, which the design system
 * keeps out of the bar.
 */
export function Page({
  title,
  description,
  parent,
  badge,
  action,
  busy = false,
  className,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** The page above this one, for a nested page. */
  parent?: { href: Route; label: string };
  badge?: ReactNode;
  action?: ReactNode;
  /** The whole page is still loading. */
  busy?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <>
      <AppShellHeader>
        <Breadcrumb>
          {parent ? (
            <BreadcrumbLink asChild>
              <Link href={parent.href}>{parent.label}</Link>
            </BreadcrumbLink>
          ) : null}
          <BreadcrumbPage>{title}</BreadcrumbPage>
        </Breadcrumb>
        <Badge tone="outline" className="ml-auto shrink-0">
          {messages.app.sampleData}
        </Badge>
      </AppShellHeader>
      <AppShellBody
        className={cn("flex flex-col gap-6", className)}
        aria-busy={busy || undefined}
      >
        <PageHeader
          title={title}
          description={description}
          badge={badge}
          actions={action}
        />
        {children}
      </AppShellBody>
    </>
  );
}
