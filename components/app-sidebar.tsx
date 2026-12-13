"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { Route } from "next";
import {
  Sidebar,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarLink,
} from "@rensaar/ui";
import {
  FilePlus,
  FileText,
  LayoutDashboard,
  Settings,
  type LucideIcon,
} from "lucide-react";

interface Section {
  href: Route;
  label: string;
  icon: LucideIcon;
  /** Also current on these deeper paths. */
  match: (path: string) => boolean;
}

const main: Section[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    match: (p) => p === "/dashboard",
  },
  {
    href: "/invoices",
    label: "Invoices",
    icon: FileText,
    match: (p) => p === "/invoices" || /^\/invoices\/INV-/.test(p),
  },
  {
    href: "/invoices/new",
    label: "New invoice",
    icon: FilePlus,
    match: (p) => p === "/invoices/new",
  },
];

const settings: Section = {
  href: "/settings",
  label: "Settings",
  icon: Settings,
  match: (p) => p.startsWith("/settings"),
};

function NavItem({ section, path }: { section: Section; path: string | null }) {
  const current = path !== null && section.match(path);
  return (
    <SidebarLink asChild icon={section.icon} current={current}>
      <Link href={section.href}>{section.label}</Link>
    </SidebarLink>
  );
}

function Links({
  sections,
  path,
}: {
  sections: Section[];
  path: string | null;
}) {
  return sections.map((s) => <NavItem key={s.href} section={s} path={path} />);
}

/** Marks the current section. The path is URL data, so it streams in. */
function CurrentLinks({ sections }: { sections: Section[] }) {
  return <Links sections={sections} path={usePathname()} />;
}

/**
 * The sidebar is part of the App Shell that Next.js prerenders once and reuses
 * for every link. The current path is only known per URL, so the links render
 * first without a current item (the Suspense fallback) and the marker streams
 * in: navigation stays instant.
 */
function NavLinks({ sections }: { sections: Section[] }) {
  return (
    <Suspense fallback={<Links sections={sections} path={null} />}>
      <CurrentLinks sections={sections} />
    </Suspense>
  );
}

export function AppSidebar() {
  return (
    <Sidebar>
      {/* The app's home is the dashboard; the landing page is outside the app. */}
      <SidebarBrand name="Rensaar" asChild>
        <Link href="/dashboard" />
      </SidebarBrand>
      <SidebarGroup>
        <NavLinks sections={main} />
      </SidebarGroup>
      <SidebarFooter>
        <NavLinks sections={[settings]} />
      </SidebarFooter>
    </Sidebar>
  );
}
