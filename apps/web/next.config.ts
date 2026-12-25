import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  experimental: { globalNotFound: true },
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["@htw/content", "@htw/ui", "@htw/renderer-2d", "@htw/renderer-3d", "@htw/renderer-graph", "@htw/simulation-engine", "@htw/learning-engine", "@htw/content-schema"],
};

export default config;
