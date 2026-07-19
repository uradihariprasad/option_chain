import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Output standalone for optimized production builds
  output: "standalone",
  
  // Disable x-powered-by header for security
  poweredByHeader: false,
  
  // Enable React strict mode
  reactStrictMode: true,
  
  // Configure allowed image domains if needed
  images: {
    unoptimized: true,
  },
  
  // Environment variables that should be available on client
  env: {
    NEXT_PUBLIC_APP_NAME: "Option Chain Intelligence Platform",
  },
};

export default nextConfig;
