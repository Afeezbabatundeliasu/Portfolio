"use client";

// Global next/image loader (set in next.config.ts).
// Cloudinary URLs get resized on Cloudinary's CDN; anything else (e.g. /logo.svg) is served as-is.
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.includes("res.cloudinary.com") && src.includes("/upload/")) {
    const params = `f_auto,q_${quality ?? "auto"},w_${width},c_limit`;
    return src.replace("/upload/", `/upload/${params}/`);
  }
  return src;
}
