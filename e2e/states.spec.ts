import { instant } from "@next/playwright";
import { expect, test } from "@playwright/test";
import { openNav } from "./helpers";

test.describe("loading and errors", () => {
  test("the invoices list streams behind a skeleton on navigation", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await openNav(page);
    await instant(page, async () => {
      await page
        .getByRole("navigation", { name: "Main" })
        .getByRole("link", { name: "Invoices" })
        .click();
      await page.waitForURL("/invoices");
      // The shell and header are there at once; the rows are not yet.
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Invoices",
      );
      await expect(page.locator("[aria-busy=true]").first()).toBeAttached();
      await expect(
        page.getByRole("link", { name: "INV-2026-0143" }),
      ).toHaveCount(0);
    });
    await expect(
      page.getByRole("link", { name: "INV-2026-0143" }).first(),
    ).toBeVisible();
  });

  test("an error shows the section's boundary, and Try again recovers", async ({
    page,
  }, info) => {
    // Each token fails once (see server/faults.ts).
    await page.goto(`/invoices?fault=list-${info.project.name}`);
    // Not getByRole("alert") alone: Next's route announcer is an alert too.
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "Invoices could not be loaded." }),
    ).toBeVisible();
    // Only the section failed: the page around it stays.
    await expect(
      page.getByRole("heading", { level: 1, name: "Invoices" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(
      page.getByRole("link", { name: "INV-2026-0143" }).first(),
    ).toBeVisible();
  });
});
