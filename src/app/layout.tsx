import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";
import { AppBehaviour } from "@/components/AppBehaviour";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Savage Lifestyle Barber Shop",
  description:
    "Book your next cut at Savage Lifestyle Barber Shop in Accra. Browse services, pick a time, and pay online or in person.",
  metadataBase: new URL("https://savagelifestylebarbershop.com"),
  openGraph: {
    title: "Savage Lifestyle Barber Shop",
    description: "Book a cut online or walk in at Ablekuma Fan-Milk, Accra.",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    title: "Savage Cuts",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F0E6" },
    { media: "(prefers-color-scheme: dark)", color: "#050505" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-bg-canvas text-text-primary antialiased">
        {children}
        <PwaRegister />
        <AppBehaviour />
      </body>
    </html>
  );
}
