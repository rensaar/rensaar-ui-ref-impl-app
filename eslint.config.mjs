import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { app, classes, css } from "@rensaar/eslint-config";

// The layers of the domain-driven design, enforced. Dependencies point inward:
// app → server → application → domain; infrastructure implements the
// domain's and application's ports. See docs/ARCHITECTURE.md.
const layer = (files, forbidden, why) => ({
  files,
  ignores: ["**/*.test.ts"],
  rules: {
    "no-restricted-imports": [
      "error",
      { patterns: [{ group: forbidden, message: why }] },
    ],
  },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Colours, sizes and the rest come from the design system's tokens only, in
  // the code and in the CSS.
  app(),
  css(),
  // Tailwind writes no CSS for a class the theme does not have, and says nothing.
  classes({ root: import.meta.dirname, theme: "app/globals.css" }),
  // Every word a person reads comes from the catalog, messages/en.json, through
  // lib/messages.ts. This finds text between tags; props are not checked, since
  // the rule can't tell a label from a class name, so reviews look for those.
  {
    files: ["app/**/*.tsx", "components/**/*.tsx"],
    rules: {
      "react/jsx-no-literals": [
        "error",
        { noStrings: true, ignoreProps: true, allowedStrings: [] },
      ],
    },
  },
  layer(
    ["domain/**"],
    [
      "@/application/*",
      "@/infrastructure/*",
      "@/server/*",
      "@/app/*",
      "@/components/*",
      "@/lib/*",
      "next",
      "next/*",
      "react",
      "react/*",
      "zod",
    ],
    "The domain is plain TypeScript: it depends on nothing outside domain/.",
  ),
  layer(
    ["application/**"],
    [
      "@/infrastructure/*",
      "@/server/*",
      "@/app/*",
      "@/components/*",
      "next",
      "next/*",
      "react",
      "react/*",
    ],
    "Use cases depend only on the domain and their own ports.",
  ),
  layer(
    ["infrastructure/**"],
    [
      "@/server/*",
      "@/app/*",
      "@/components/*",
      "next",
      "next/*",
      "react",
      "react/*",
    ],
    "Adapters implement ports; they don't know about the framework or the UI.",
  ),
  layer(
    ["app/**", "components/**", "lib/**"],
    [
      "@/infrastructure/*",
      "@/application/*/commands",
      "@/application/*/queries",
    ],
    "The UI reaches the domain through server/ (the composition root), never an adapter or use case directly.",
  ),
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
