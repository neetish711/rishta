import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "@/components/ui/toaster";
import { SessionProvider } from "@/components/providers/session-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Rishta";
const appTagline = process.env.NEXT_PUBLIC_APP_TAGLINE ?? "Trusted matchmaking. Connected families. Empowered matchmakers.";
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: {
    default: `${appName} — ${appTagline}`,
    template: `%s | ${appName}`,
  },
  description: "A consent-first matrimonial platform connecting candidates, families, independent matchmakers, and community organisations.",
  keywords: ["matrimonial", "matchmaking", "Himachali", "Indian matrimony", "rishta"],
  metadataBase: new URL(appUrl),
  openGraph: {
    title: appName,
    description: appTagline,
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased`}>
        <SessionProvider>
          {children}
          <Toaster />
        </SessionProvider>
      </body>
    </html>
  );
}
