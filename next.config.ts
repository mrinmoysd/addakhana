import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sharp and bcrypt are native Node.js binaries — must not be bundled for Edge
  serverExternalPackages: ["sharp", "bcrypt"],
};

export default nextConfig;
