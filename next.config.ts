import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev preview loads the app from 127.0.0.1, so allow that host.
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    // Smaller files for the product and scene images.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 420, 640, 768, 1024, 1280, 1600],
  },
};

export default nextConfig;
