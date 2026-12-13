import { expect, test } from "@playwright/test";
import { expectAccessible, openNav, useTheme } from "./helpers";

// Every page: it loads, has one h1 and the right title, the current section
// is marked, nothing overflows sideways, and axe passes in both themes.
const PAGES = [
  { path: "/", h1: "Dashboard", nav: "Dashboard" },
  { path: "/invoices", h1: "Invoices", nav: "Invoices" },
  { path: "/invoices/INV-2026-0140", h1: "INV-2026-0140", nav: "Invoices" },
  { path: "/invoices/new", h1: "New invoice", nav: "New invoice" },
  { path: "/settings", h1: "Settings", nav: "Settings" },
] as const;

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => useTheme(page, theme));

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

test("a page that doesn't exist is a 404 with a way back", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Page not found",
  );
  await page.getByRole("link", { name: "Go to the dashboard" }).click();
  await expect(page).toHaveURL("/");
  await expectAccessible(page);
});

test("an invoice that doesn't exist is a 404 inside the shell", async ({
  page,
}) => {
  await page.goto("/invoices/INV-2099-9999");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Invoice not found",
  );
  await expect(page.getByRole("link", { name: "All invoices" })).toBeVisible();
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
