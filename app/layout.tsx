import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/newsreader";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { ContinuousWorld } from "@/components/continuous-world";
import { PointerAtmosphere } from "@/components/pointer-atmosphere";
import { getSiteOrigin } from "@/lib/site-origin";
import "./globals.css";

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#111613",
};

export async function generateMetadata(): Promise<Metadata> {
  const origin = await getSiteOrigin();

  return {
    metadataBase: new URL(origin),
    title: {
      default: "Insight — Architecture you can enter",
      template: "%s — Insight",
    },
    description:
      "A cinematic collection of architect-led homes across Cyprus and the Mediterranean.",
    applicationName: "Insight Estates",
    keywords: [
      "architecture",
      "real estate",
      "villas",
      "Cyprus",
      "luxury homes",
    ],
    icons: {
      icon: "/favicon.png",
      shortcut: "/favicon.png",
      apple: "/favicon.png",
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: "Insight — Architecture you can enter",
      description:
        "Move from landscape to living room in a cinematic collection of architect-led homes.",
      type: "website",
      siteName: "Insight Estates",
      images: [
        {
          url: `${origin}/og.png`,
          width: 1200,
          height: 630,
          alt: "Insight architectural villa at dusk",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Insight — Architecture you can enter",
      description:
        "Move from landscape to living room in a cinematic collection of architect-led homes.",
      images: [`${origin}/og.png`],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ContinuousWorld />
        <PointerAtmosphere />
        <SiteNav />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
