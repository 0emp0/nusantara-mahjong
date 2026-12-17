import type { NextConfig } from "next";

/**
 * Fully static export, so it can be hosted anywhere (GitHub Pages, Netlify, S3…).
 * On GitHub Pages the site lives under /<repo>, so the build in
 * .github/workflows/pages.yml sets BASE_PATH=/nusantara-mahjong.
 * Locally BASE_PATH is empty and the site is served from the root.
 */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
