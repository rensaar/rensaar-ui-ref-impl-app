import { expect, test, type Page } from "@playwright/test";
import { expectAccessible } from "./helpers";

// Flows that change data. The store is shared, so each project works on its
// own invoices. The bulk test lists the oldest first (`OLDEST`), where new
// drafts from the form test never land: a payable invoice (sent or overdue)
// and a paid one, which can't be paid again. The delete test takes a draft.
const OLDEST = "/invoices?sort=id&order=ascending";
const ROW: Record<string, { payable: string; paid: string; draft: string }> = {
  mobile: {
    payable: "INV-2026-0120",
    paid: "INV-2026-0118",
    draft: "INV-2026-0138",
  },
  tablet: {
    payable: "INV-2026-0123",
    paid: "INV-2026-0121",
    draft: "INV-2026-0131",
  },
  desktop: {
    payable: "INV-2026-0126",
    paid: "INV-2026-0122",
    draft: "INV-2026-0124",
  },
};

/** Choose a row, whichever layout (list or table) is showing. */
async function select(page: Page, id: string) {
  const box = page
    .getByRole("checkbox", { name: `Select ${id}` })
    .filter({ visible: true });
  await box.check();
  await expect(box).toBeChecked();
}

test("bulk mark paid changes payable invoices and explains the rest", async ({
  page,
}, info) => {
  const { payable, paid } = ROW[info.project.name]!;
  await page.goto(OLDEST);
  await select(page, payable);
  await select(page, paid);
  const bar = page.getByRole("region", { name: "Bulk actions" });
  await expect(bar).toContainText("2 selected");
  await bar.getByRole("button", { name: /Mark paid/ }).click();
  await expect(
    page.getByText("1 invoice marked paid", { exact: true }),
  ).toBeVisible();
  // The second line says what was left alone, and why.
  await expect(page.getByText(/^1 not changed\. \S/)).toBeVisible();

  await page.goto(`/invoices/${payable}`);
  await expect(page.getByText("Paid", { exact: true })).toBeVisible();
});

test("deleting asks first and removes only drafts", async ({ page }, info) => {
  const { draft } = ROW[info.project.name]!;
  await page.goto("/invoices?status=draft");
  await select(page, draft);
  await page.getByRole("button", { name: /Delete drafts/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Delete 1 draft invoice?");
  await expectAccessible(page);
  await dialog.getByRole("button", { name: "Delete drafts" }).click();
  await expect(
    page.getByText("1 invoice deleted", { exact: true }),
  ).toBeVisible();
  await page.goto(`/invoices/${draft}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Invoice not found",
  );
});

test("the reminder dialog validates on the server and confirms", async ({
  page,
}) => {
  await page.goto("/invoices/INV-2026-0140");
  await page.getByRole("button", { name: "Send reminder" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Send reminder" }).click();
  await expect(dialog.getByText("Enter an email address")).toBeVisible();
  await expect(dialog.getByText("Write at least 10 characters.")).toBeVisible();
  await expectAccessible(page);

  await dialog.getByLabel("Send to").fill("accounts@example.com");
  await dialog
    .getByLabel("Message")
    .fill("Invoice INV-2026-0140 is past due; please pay this week.");
  await dialog.getByRole("button", { name: "Send reminder" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Reminder sent", { exact: true })).toBeVisible();
  await expect(
    page.getByText("accounts@example.com", { exact: true }),
  ).toBeVisible();
});

test("the new invoice form shows every error, then saves a draft", async ({
  page,
}) => {
  await page.goto("/invoices/new");
  // Straight to the last step and submit empty: the server sends errors back
  // and the form opens the first step with one.
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "fields need a change" }),
  ).toBeVisible();
  await expect(page.getByText("Choose a client.")).toBeVisible();
  await expectAccessible(page);

  // By role: the combobox's list carries the field's label too.
  await page.getByRole("combobox", { name: "Client" }).fill("[CLIENT B]");
  await page.getByRole("option", { name: "[CLIENT B]" }).click();
  await page.getByLabel("Project").fill("Earthing design, phase 2");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Amount before tax").fill("4,82,500");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Due date").fill("31 Jan 2027");
  await page.getByLabel("Service period").fill("1 Dec 2026 – 31 Dec 2026");
  await page.getByLabel("Service period").blur();
  await page.getByRole("button", { name: "Save draft" }).click();

  await expect(page).toHaveURL(/\/invoices\/INV-2026-\d{4}\?created=1$/);
  await expect(page.getByText("Draft saved", { exact: true })).toBeVisible();
  await expect(page.getByText("₹ 4,82,500")).toBeVisible();
});

test("the theme choice persists and is applied before the first paint", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByText("Dark", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  // On reload ThemeScript sets it from the head, before React runs.
  await page.goto("/settings", { waitUntil: "commit" });
  await page.waitForSelector("body", { state: "attached" });
  expect(
    await page.evaluate(() => document.documentElement.dataset.theme),
  ).toBe("dark");
  await page.getByText("Light", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("the footer's theme switch sets the theme for the app too", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  const themes = footer.getByRole("radiogroup", { name: "Theme" });
  await expect(themes.getByRole("radio", { name: "System" })).toBeChecked();
  // Each option is an icon; its word is there for screen readers.
  await footer
    .locator("label")
    .filter({ has: page.getByRole("radio", { name: "Dark" }) })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(themes.getByRole("radio", { name: "Dark" })).toBeChecked();
  // The same choice shows on the Settings page.
  await page.goto("/settings");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
});
