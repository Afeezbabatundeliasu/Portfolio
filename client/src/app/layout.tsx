import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import { Spotlight } from "@/components/spotlight";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

// Self-hosted by next/font: no layout shift, no request to Google at runtime.
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Liasu Afeez Babatunde · Babs Digitals", template: "%s · Babs Digitals" },
  description:
    "Liasu Afeez Babatunde is a full-stack developer and founder of Babs Digitals, building fast online stores and web apps for growing brands.",
  openGraph: {
    title: "Liasu Afeez Babatunde · Babs Digitals",
    description: "Full-stack developer building fast online stores and web apps.",
    url: siteUrl,
    siteName: "Babs Digitals",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0A2A1F" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${manrope.variable}`}>
      <body className="leading-relaxed">
        <Spotlight />
        <QueryProvider>
          <div className="relative z-10">{children}</div>
        </QueryProvider>
      </body>
    </html>
  );
}
