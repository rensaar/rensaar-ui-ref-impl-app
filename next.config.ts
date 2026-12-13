import type { NextConfig } from "next";

// Only the end-to-end test server sets this (see playwright.config.ts): it
// lets @next/playwright's instant() pause navigations in a production build.
const exposeTestingApi = process.env.EXPOSE_TESTING_API === "1";

const nextConfig: NextConfig = {
  // A static shell prerendered at build time; request-time parts stream in
  // behind <Suspense>. Reads are cached with "use cache".
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  reactCompiler: true,
  experimental: {
    exposeTestingApiInProductionBuild: exposeTestingApi,
  },
  // Tailwind CSS through Turbopack's loader (Next.js 16.5's default setup).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
