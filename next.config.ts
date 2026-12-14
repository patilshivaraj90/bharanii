import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev preview loads the app from 127.0.0.1, so allow that host.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
