
import type { NextConfig } from "next";

const BACKEND_URL =
  process.env.BACKEND_URL || "http://localhost:5000";

const nextConfig: NextConfig = {
  output: "standalone",

  // Keep the standalone deployment root inside the frontend folder.
  outputFileTracingRoot: process.cwd(),

  async rewrites() {
    if (process.env.NODE_ENV !== "development") {
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
