import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RedFlag Radar | KI-Chatanalyse & Beziehungs-Check",
  description: "Finde heraus, wer wie viel investiert, erkenne Warnsignale & Ungleichgewichte und erhalte eine objektive KI-Chatanalyse.",
  keywords: ["Red Flags", "Chat Analyse", "WhatsApp", "Instagram DM", "Snapchat", "Beziehungsanalyse", "Dating KI"],
  openGraph: {
    title: "RedFlag Radar 🔥 Finde heraus, was wirklich Sache ist",
    description: "Objektive KI-Chatanalyse & Beziehungsdynamiken mit 1 Klick.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0C",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de" className="dark">
      <body className="bg-radial-glow antialiased selection:bg-pink-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
