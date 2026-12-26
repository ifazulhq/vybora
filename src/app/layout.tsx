import type { Metadata, Viewport } from "next";
import { Inter, Oxanium, Pixelify_Sans } from "next/font/google";
import { AmbientSoundProvider } from "@/components/audio/AmbientSoundProvider";
import "./globals.css";

const pixelifySans = Pixelify_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-pixel",
  display: "swap",
});

const oxanium = Oxanium({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-oxanium",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VYBORA — Enter Your World",
    template: "%s | VYBORA",
  },
  description:
    "Bring people together in Neon Nexus to watch, play, chat, and share experiences in immersive voxel social spaces.",
  applicationName: "VYBORA",
  keywords: [
    "VYBORA",
    "Neon Nexus",
    "watch party",
    "social entertainment",
    "voxel world",
    "synchronized video",
    "communities",
  ],
};

export const viewport: Viewport = {
  themeColor: "#050508",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${pixelifySans.variable} ${oxanium.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-void text-ice font-sans antialiased selection:bg-purple/45 selection:text-ice">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AmbientSoundProvider>{children}</AmbientSoundProvider>
      </body>
    </html>
  );
}
