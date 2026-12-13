"use client";

import { Radio, RadioGroup, useTheme } from "@rensaar/ui";
import { useSyncExternalStore } from "react";

/**
 * The theme switch. ThemeProvider stores the choice; ThemeScript applies it
 * before the first paint on the next visit, so there is no flash.
 */
const noop = () => () => {};

export function ThemeSetting() {
  const { theme, setTheme } = useTheme();
  // The stored choice is only known in the browser: render "system" on the
  // server and while hydrating, then the real value.
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  return (
    <RadioGroup
      label="Theme"
      name="theme"
      value={ready ? theme : "system"}
      onValueChange={(v) => setTheme(v as "light" | "dark" | "system")}
      help="System follows your device’s light or dark setting."
    >
      <Radio value="system">System</Radio>
      <Radio value="light">Light</Radio>
      <Radio value="dark">Dark</Radio>
    </RadioGroup>
  );
}
