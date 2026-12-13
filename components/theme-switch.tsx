"use client";

import { Icon, Segment, SegmentedControl } from "@rensaar/ui";
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { type ThemeChoice, useThemeChoice } from "./use-theme-choice";

const OPTIONS: { value: ThemeChoice; label: string; icon: LucideIcon }[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

/**
 * A compact theme switch for the public pages' footer: a segmented control of
 * icons. Each option's word stays for screen readers. It shares its choice
 * with the Settings page, so the theme carries into the app.
 */
export function ThemeSwitch() {
  const [theme, setTheme] = useThemeChoice();
  return (
    <SegmentedControl
      // Finding 12 (docs/PLAN.md): SegmentedControl has no visually hidden label, so the
      // group's name goes in an sr-only span inside its (still block) label.
      label={<span className="sr-only">Theme</span>}
      name="theme"
      value={theme}
      onValueChange={(v) => setTheme(v as ThemeChoice)}
    >
      {OPTIONS.map((o) => (
        <Segment
          key={o.value}
          value={o.value}
          className="justify-center pointer-coarse:min-w-touch"
        >
          <Icon icon={o.icon} size="iconButton" />
          <span className="sr-only">{o.label}</span>
        </Segment>
      ))}
    </SegmentedControl>
  );
}
