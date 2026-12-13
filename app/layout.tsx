import type { Metadata, Viewport } from "next";
import { ThemeProvider, ThemeScript } from "@rensaar/ui";
import { color } from "@rensaar/tokens";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s · Rensaar reference app",
    default: "Rensaar reference app",
  },
  description:
    "The reference implementation of a Rensaar web app, built only from @rensaar/ui.",
  applicationName: "Rensaar reference app",
  // A demo with sample data: keep it out of search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: color.light["color-bg"] },
    { media: "(prefers-color-scheme: dark)", color: color.dark["color-bg"] },
  ],
  colorScheme: "light dark",
};

// The root layout follows the library README's "Theming" section word for
// word: ThemeScript sets data-theme before the first paint (no flash), and
// ThemeProvider keeps it in sync for useTheme().
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
