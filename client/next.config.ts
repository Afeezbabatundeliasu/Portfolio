import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  images: {
    // Cloudinary resizes images on its own CDN (same as FBI Collections),
    // so Vercel's image optimiser isn't used.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
  async rewrites() {
    // Client and API share a domain: /api/v1/* is forwarded to the API project.
    return [{ source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` }];
  },
};

export default nextConfig;
