import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A static shell prerendered at build time; request-time parts stream in
  // behind <Suspense>. Reads are cached with "use cache".
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  reactCompiler: true,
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
