import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, Instrument_Serif, Inter, Manrope } from "next/font/google";
import { site, theme } from "@/lib/site";
import "./globals.css";

// All theme faces are declared; browsers only download the ones the active theme uses.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
});

const fontVars = [inter, instrument, manrope, dmSans, fraunces]
  .map((f) => f.variable)
  .join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name} — ${site.tagline}`,
  description: site.description,
  keywords: [
    "pet walking",
    "dog walker",
    "pet care",
    "dog walking service",
    "pet parents",
    "Petzi",
  ],
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: theme === "cocoa" ? "#1a0d05" : "#fdf8f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme={theme}
      className={`${fontVars} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <noscript>
          <style>
            {".reveal{opacity:1;translate:0 0}.story{height:auto}.story-pin{position:static;height:auto;padding:6rem 0 2rem}.story-chapter{position:static;opacity:1!important;visibility:visible!important;transform:none;margin-bottom:1.5rem}"}
          </style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
