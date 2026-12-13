import Link from "next/link";
import {
  Button,
  Container,
  Nav,
  NavBrand,
  NavLink,
  NavLinks,
  SkipLink,
  Text,
  ThemeSwitch,
} from "@rensaar/ui";

// The public pages: the top Nav bar and a footer, never the App shell. The
// design system keeps the Nav for marketing pages and the App shell for an
// app's sections, and no screen shows both. Every link in the bar points at
// the landing page's sections or into the app. The page starts with a skip
// link past the bar to <main> (design system 1.13), as the App shell does.
export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <SkipLink />
      <header>
        <Container>
          <Nav className="px-0">
            <NavBrand asChild>
              <Link href="/" />
            </NavBrand>
            <NavLinks>
              <NavLink asChild>
                <Link href="/#features">Features</Link>
              </NavLink>
              <NavLink asChild>
                <Link href="/#how-it-works">How it works</Link>
              </NavLink>
              <NavLink asChild>
                <Link href="/#details">Details</Link>
              </NavLink>
            </NavLinks>
            <Button asChild variant="primary">
              <Link href="/dashboard">Start invoicing</Link>
            </Button>
          </Nav>
        </Container>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <footer className="border-t border-divider">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-6">
          <Text variant="caption" tone="muted">
            © [YEAR] Rensaar Private Limited
          </Text>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            <NavLink asChild>
              <Link href="/#features">Features</Link>
            </NavLink>
            <NavLink asChild>
              <Link href="/#how-it-works">How it works</Link>
            </NavLink>
            <NavLink asChild>
              <Link href="/#details">Details</Link>
            </NavLink>
            <NavLink asChild>
              <Link href="/dashboard">Dashboard</Link>
            </NavLink>
          </nav>
          <ThemeSwitch />
        </Container>
      </footer>
    </div>
  );
}
