import Link from "next/link";
import type { Route } from "next";
import { Button, SkipLink, ThemeSwitch } from "@rensaar/ui";
import {
  SiteFooter,
  SiteFooterColumn,
  SiteFooterLink,
  SiteLogo,
  SiteNav,
  SiteNavLink,
} from "@rensaar/ui/marketing";

const SECTIONS = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#details", label: "Details" },
] as const;

const FOOTER: {
  title: string;
  links: readonly { href: Route; label: string }[];
}[] = [
  { title: "Product", links: SECTIONS },
  {
    title: "Invoices",
    links: [
      { href: "/invoices/new", label: "New invoice" },
      { href: "/invoices", label: "All invoices" },
    ],
  },
  {
    title: "App",
    links: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/settings", label: "Settings" },
    ],
  },
];

// The public pages: the site's bar and footer, never the App shell. The design
// system keeps SiteNav for marketing pages and the App shell for an app's
// sections, and no screen shows both. Every link points at the landing page's
// sections or into the app. The page starts with a skip link past the bar to
// <main>, as the App shell does.
export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-default">
      <SkipLink />
      <SiteNav
        brand={
          <SiteLogo asChild>
            <Link href="/" />
          </SiteLogo>
        }
        action={
          <Button asChild variant="primary" size="sm">
            <Link href="/dashboard">Start invoicing</Link>
          </Button>
        }
      >
        {SECTIONS.map((s) => (
          <SiteNavLink key={s.href} asChild>
            <Link href={s.href}>{s.label}</Link>
          </SiteNavLink>
        ))}
      </SiteNav>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter
        brand={
          <SiteLogo asChild>
            <Link href="/" />
          </SiteLogo>
        }
        description="GST-ready invoices for freelancers, studios and small firms in India."
        legal="© 2026 Rensaar Private Limited"
        legalLinks={<ThemeSwitch />}
      >
        {FOOTER.map((column) => (
          <SiteFooterColumn key={column.title} title={column.title}>
            {column.links.map((l) => (
              <SiteFooterLink key={l.href} asChild>
                <Link href={l.href}>{l.label}</Link>
              </SiteFooterLink>
            ))}
          </SiteFooterColumn>
        ))}
      </SiteFooter>
    </div>
  );
}
