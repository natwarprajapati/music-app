import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/components/providers/ReduxProvider";
import { FavoritesPersistence } from "@/components/providers/FavoritesPersistence";
import { DynamicTheme } from "@/components/theme/DynamicTheme";
import { GlobalPlayer } from "@/components/player/GlobalPlayer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MusicApp — Audio Workstation & Playlist Studio",
  description: "Professional music streaming portal with persistent player and dynamic themes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans bg-transparent text-white`}>
        <ReduxProvider>
          <FavoritesPersistence>
            <DynamicTheme>
              <main className="pb-28">
                {children}
              </main>
              <GlobalPlayer />
            </DynamicTheme>
          </FavoritesPersistence>
        </ReduxProvider>
      </body>
    </html>
  );
}
