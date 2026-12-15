import { expect, test } from "@playwright/test";
import { expectAccessible, openNav, useTheme } from "./helpers";

// Every page: it loads, has one h1 and the right title, the current section
// is marked, nothing overflows sideways, and axe passes in both themes.
const PAGES = [
  { path: "/dashboard", h1: "Dashboard", nav: "Dashboard" },
  { path: "/invoices", h1: "Invoices", nav: "Invoices" },
  { path: "/invoices/INV-2026-0140", h1: "INV-2026-0140", nav: "Invoices" },
  { path: "/invoices/new", h1: "New invoice", nav: "New invoice" },
  { path: "/settings", h1: "Settings", nav: "Settings" },
] as const;

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => useTheme(page, theme));

    test("/ is the landing page, outside the App shell", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "GST invoices in minutes. Paid on time.",
      );
      await expect(page).toHaveTitle(/^Rensaar Invoicing/);
      // The site's bar, never the sidebar: one pattern per screen.
      await expect(
        page.getByRole("button", { name: "Open navigation" }),
      ).toHaveCount(0);

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      await expectAccessible(page);

      // Below desktop the links fold into a sheet behind the menu button.
      const menu = page.getByRole("button", { name: "Open menu" });
      const folded = await menu.isVisible();
      if (folded) await menu.click();
      const nav = page.getByRole("navigation", { name: "Main" });
      for (const name of ["Features", "How it works", "Details"]) {
        await expect(nav.getByRole("link", { name })).toBeVisible();
      }
      if (folded) await expectAccessible(page);
      expect(errors).toEqual([]);
    });

    test("a page that doesn't exist is a 404 with a way back", async ({
      page,
    }) => {
      const response = await page.goto("/no-such-page");
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Page not found",
      );
      await expectAccessible(page);
      await expect(
        page.getByRole("link", { name: "Go to the home page" }),
      ).toHaveAttribute("href", "/");
      await page.getByRole("link", { name: "Go to the dashboard" }).click();
      await expect(page).toHaveURL("/dashboard");
    });

    test("an invoice that doesn't exist is a 404 inside the shell", async ({
      page,
    }) => {
      await page.goto("/invoices/INV-2099-9999");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Invoice not found",
      );
      await expect(
        page.getByRole("link", { name: "All invoices" }),
      ).toBeVisible();
      await expectAccessible(page);
    });

    for (const p of PAGES) {
      test(`${p.path} renders and is accessible`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(p.path);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
        await expect(page).toHaveTitle(
          new RegExp(`${p.h1} · Rensaar reference app`),
        );
        await expect(page.locator("[aria-busy=true]")).toHaveCount(0);

        // Nothing wider than the screen: phones get their own layout.
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);

        await expectAccessible(page);

        await openNav(page);
        await expect(
          page
            .getByRole("navigation", { name: "Main" })
            .getByRole("link", { name: p.nav }),
        ).toHaveAttribute("aria-current", "page");
        expect(errors).toEqual([]);
      });
    }
  });
}

test("the list's pages say where they are and fit the screen", async ({
  page,
}) => {
  await page.goto("/invoices?page=2");
  const pages = page
    .getByRole("navigation", { name: "Invoice pages" })
    .filter({ visible: true });
  await expect(pages).toContainText(/Showing 11–20 of \d+/);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await pages.getByRole("link", { name: "Previous" }).click();
  await expect(page).toHaveURL("/invoices");
  await expect(pages).toContainText(/Showing 1–10 of \d+/);
  await expect(pages.getByRole("link", { name: "Previous" })).toBeDisabled();
});

test("the skip link passes the sidebar to the page", async ({ page }) => {
  await page.goto("/invoices");
  const skip = page.getByRole("link", { name: "Skip to content" });
  // Hidden until a keyboard reaches it; it is the first thing it reaches.
  await expect(skip).not.toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  // The next Tab lands in the page, not the sidebar.
  await page.keyboard.press("Tab");
  const inMain = await page.evaluate(
    () => document.activeElement?.closest("main") !== null,
  );
  expect(inMain).toBe(true);
});

test("the landing page arrives whole, not behind a skeleton", async ({
  browser,
}) => {
  // Without JavaScript the page stays as the server sent it. A skeleton here
  // means everyone sees one first, and a keyboard finds nothing in <main>.
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(
    page.getByRole("main").getByRole("heading", { level: 1 }),
  ).toBeVisible();
  await context.close();
});

test("the skip link passes the landing page's bar to the page", async ({
  page,
}) => {
  await page.goto("/");
  const skip = page.getByRole("link", { name: "Skip to content" });
  // Hidden until a keyboard reaches it; it comes before the brand and links.
  await expect(skip).not.toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  // The next Tab lands in the page, not the bar.
  await page.keyboard.press("Tab");
  const inMain = await page.evaluate(
    () => document.activeElement?.closest("main") !== null,
  );
  expect(inMain).toBe(true);
});

test("the landing page's call to action opens the dashboard", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Start invoicing" })
    .click();
  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dashboard");
});
