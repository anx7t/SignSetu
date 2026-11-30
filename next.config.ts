import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@mediapipe/tasks-vision'],
  cacheComponents: true,
  partialPrefetching: true,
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
