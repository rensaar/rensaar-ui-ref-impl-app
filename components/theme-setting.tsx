"use client";

import { Radio, RadioGroup } from "@rensaar/ui";
import { type ThemeChoice, useThemeChoice } from "./use-theme-choice";

/** The theme switch on the Settings page. */
export function ThemeSetting() {
  const [theme, setTheme] = useThemeChoice();
  return (
    <RadioGroup
      label="Theme"
      name="theme"
      value={theme}
      onValueChange={(v) => setTheme(v as ThemeChoice)}
      help="System follows your device’s light or dark setting."
    >
      <Radio value="system">System</Radio>
      <Radio value="light">Light</Radio>
      <Radio value="dark">Dark</Radio>
    </RadioGroup>
  );
}
