import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["http://localhost:3000", "http://192.168.10.228:3000", "192.168.10.228"],
};

export default nextConfig;
