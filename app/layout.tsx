import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import CompareProvider from "@/components/CompareProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.osakagroupbd.com"),
  title: "OSAKA GROUP | Premium Electronics & Home Appliances",
  description:
    "Official OSAKA GROUP website. Explore our premium range of TVs, Fans, and Cookers. Quality appliances designed for modern homes in Bangladesh.",
  icons: {
    icon: "/assets/about-osaka.jpeg",
    shortcut: "/assets/about-osaka.jpeg",
    apple: "/assets/about-osaka.jpeg",
  },
  openGraph: {
    title: "OSAKA GROUP | Premium Electronics & Home Appliances",
    description:
      "Official OSAKA GROUP website. Explore our premium range of TVs, Fans, and Cookers. Quality appliances designed for modern homes in Bangladesh.",
    siteName: "Osaka Group",
    images: [
      {
        url: "https://www.osakagroupbd.com/assets/about-osaka.jpeg",
        width: 1200,
        height: 630,
        alt: "Osaka Group Premium Electronics",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OSAKA GROUP | Premium Electronics & Home Appliances",
    description:
      "Official OSAKA GROUP website. Explore our premium range of TVs, Fans, and Cookers. Quality appliances designed for modern homes in Bangladesh.",
    images: ["https://www.osakagroupbd.com/assets/about-osaka.jpeg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="font-sans bg-[#FAFAF9] text-[#0F1115] antialiased selection:bg-[#DC2626] selection:text-white"
        suppressHydrationWarning
      >
        <SmoothScrollProvider>
          <CompareProvider>{children}</CompareProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
