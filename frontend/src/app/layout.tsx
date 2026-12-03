import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TrendPredict PH | Social Media Intelligence Platform",
  description:
    "Predictive social media intelligence platform to monitor emerging Philippine conversations, analyze sentiment, and forecast popularity.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body
        className={`${dmSans.variable} ${ibmPlexMono.variable} font-sans antialiased min-h-screen bg-[#F5F7F8] text-[#182433] selection:bg-[#168C83]/15 selection:text-[#142B45]`}
      >
        {children}
      </body>
    </html>
  );
}
