import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {}, // Empty object instead of 'true'
  },
  turbopack: {}, // Required to silence Turbopack Webpack warning
};

export default nextConfig;
