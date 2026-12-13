"use client";

import { useTheme } from "@rensaar/ui";
import { useSyncExternalStore } from "react";

export type ThemeChoice = "system" | "light" | "dark";

const noop = () => () => {};

/**
 * The stored theme choice and a setter, shared by every theme control.
 * ThemeProvider stores the choice; ThemeScript applies it before the first
 * paint on the next visit, so there is no flash. The choice is only known in
 * the browser: report "system" on the server and while hydrating, then the
 * real value, so the server's HTML and the first client render agree.
 */
export function useThemeChoice(): [ThemeChoice, (choice: ThemeChoice) => void] {
  const { theme, setTheme } = useTheme();
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  return [ready ? theme : "system", setTheme];
}
