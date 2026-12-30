import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { landing } from "@/features/landing/content/landing";
import "./globals.css";

const manrope = localFont({
  src: [
    {
      path: "../../public/brand/manrope-400.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/brand/manrope-700.woff",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: landing.metadata.title,
  description: landing.metadata.description,
  applicationName: "Nidú",
  openGraph: {
    title: landing.metadata.title,
    description: landing.metadata.description,
    locale: "es_CO",
    type: "website",
    siteName: "Nidú",
  },
  twitter: {
    card: "summary",
    title: landing.metadata.title,
    description: landing.metadata.description,
  },
};

export const viewport: Viewport = { themeColor: "#FFF5EA" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CO" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
