import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@mediapipe/tasks-vision'],
  // Allow the phone to reach the dev server through the cloudflared tunnel used
  // for multi-signer recording. Dev-only; harmless in production.
  allowedDevOrigins: ['*.trycloudflare.com'],
};

export default nextConfig;
