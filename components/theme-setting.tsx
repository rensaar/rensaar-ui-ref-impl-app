"use client";

import { Radio, RadioGroup, type ThemePreference, useTheme } from "@rensaar/ui";

/**
 * The theme choice on the Settings page. ThemeProvider shows its default until
 * the page has loaded, then the stored choice, so no guard is needed here.
 */
export function ThemeSetting() {
  const { theme, setTheme } = useTheme();
  return (
    <RadioGroup
      label="Theme"
      name="theme"
      value={theme}
      onValueChange={(v) => setTheme(v as ThemePreference)}
      help="System follows the device’s light or dark setting."
    >
      <Radio value="system">System</Radio>
      <Radio value="light">Light</Radio>
      <Radio value="dark">Dark</Radio>
    </RadioGroup>
  );
}
