import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";

import { iconSrc } from "@/lib/brand";
import { defaultSiteSettings } from "@/lib/site-defaults";
import { safeFetch } from "@/sanity/client";
import { siteSettingsQuery } from "@/sanity/queries";
import type { SiteSettings } from "@/sanity/types";

import "./globals.css";

// Outfit echoes the round, even letterforms of the wordmark.
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#fbf8f4" };

export async function generateMetadata(): Promise<Metadata> {
  const settings = await safeFetch<SiteSettings>(siteSettingsQuery, {}, defaultSiteSettings);
  const name = settings.practiceName ?? "dateable()af";
  const description =
    "A weekly podcast about how people connect, hosted by therapist Dr. Sarah Kyle and researcher Rachel Howell, M.Ed. Dating, marriage, family, friendship and work.";
  const icon = iconSrc(settings.favicon);

  return {
    metadataBase: new URL("https://dateableaf.com"),
    title: {
      default: `${name} | The relationship podcast`,
      template: `%s | ${name}`,
    },
    description,
    icons: { icon, apple: icon },
    openGraph: {
      type: "website",
      siteName: name,
      description,
      images: [{ url: "/brand/cover.jpg", width: 1200, height: 1200, alt: `${name} podcast cover` }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${outfit.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
