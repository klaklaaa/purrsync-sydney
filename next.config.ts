import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  webpack: (config, { dev }) => {
    // Avoid eval-based source maps in dev so strict CSP preview frames never block React hydration
    if (dev) {
      config.devtool = "source-map";
    }
    return config;
  },
};

export default nextConfig;
