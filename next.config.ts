import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // node:sqlite is a Node.js built-in; keep it out of the bundle.
  serverExternalPackages: ["node:sqlite"],
  images: { unoptimized: true },
};

export default nextConfig;
