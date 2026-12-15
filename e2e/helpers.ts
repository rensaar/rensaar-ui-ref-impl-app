import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { THEME_STORAGE_KEY } from "@rensaar/ui/theme-provider";

/**
 * WCAG 2.2 A and AA, the level the design system holds every screen to. It
 * waits for entrances (a dialog fading in) to end, so axe measures the colours
 * a person reads, not a half-transparent frame. Endless ones (a spinner) are
 * left running.
 */
export async function expectAccessible(page: Page) {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) =>
          a.playState !== "running" ||
          a.effect?.getComputedTiming().iterations === Infinity,
      ),
  );
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations.map(
      (v) => `${v.id}: ${v.help} (${String(v.nodes.length)})`,
    ),
  ).toEqual([]);
}

/** Store a theme choice before any page script runs, as ThemeProvider would. */
export async function useTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript(([key, t]) => localStorage.setItem(key, t), [
    THEME_STORAGE_KEY,
    theme,
  ] as const);
}

/** Open the sidebar on phones (it is a sheet behind the menu button). */
export async function openNav(page: Page) {
  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) await menu.click();
}
