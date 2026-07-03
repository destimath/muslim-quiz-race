import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MusicPlayer } from "@/components/game/Music";

export const metadata: Metadata = {
  title: "Muslim Quiz Race — Belajar Islam Jadi Seru!",
  description:
    "Game kuis edukasi Islam untuk anak: jelajahi dunia, jawab soal, kumpulkan Bintang Ilmu bersama Barakah!",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Muslim Quiz Race",
  },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#10b981",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        {/* Baloo 2 with graceful system fallback; self-host before production */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <MusicPlayer />
        <div className="mx-auto min-h-dvh w-full max-w-[480px]">{children}</div>
      </body>
    </html>
  );
}
