import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { SITE } from "./site";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Sippy",
  description: "A desktop water reminder for Mac and Windows. Pick a 3D character and they pop up when it's time to drink.",
  openGraph: { title: "Sippy", description: "Water reminders with a friend, for Mac and Windows.", url: SITE, siteName: "Sippy", type: "website" },
  twitter: { card: "summary_large_image", title: "Sippy", description: "Water reminders with a friend, for Mac and Windows." },
};

export const viewport: Viewport = { themeColor: "#061322", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
