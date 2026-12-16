import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
        pathname: '/storage/v1/object/public/menu-images/**',
      },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  ...(process.platform === 'win32'
    ? {
        experimental: {
          turbopackPluginRuntimeStrategy: 'forceWorkerThreads' as const,
        },
      }
    : {}),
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
