
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AppProviders from "./components/providers/AppProviders";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://corisio.com"),

  title: {
    default: "Corisio | Discover Stores, Shops & Businesses Near You",
    template: "%s | Corisio",
  },

  description:
    "Discover nearby supermarkets, shops, and local businesses with Corisio. Explore stores around you, find shopping destinations, check distances, view locations on the map, and get directions to businesses. Corisio makes finding where to shop easier by connecting people with businesses around them.",

  keywords: [
    "Corisio",
    "find stores near me",
    "nearby supermarkets",
    "shops near me",
    "discover local businesses",
    "store discovery platform",
    "nearby shopping locations",
    "supermarket finder",
    "local store finder",
    "shopping near me",
    "business discovery",
    "location-based shopping",
    "find businesses nearby",
    "stores in Nigeria",
    "supermarkets in Nigeria",
    "local commerce platform",
    "store locations and directions",
    "nearby shops and markets",
  ],

  authors: [{ name: "Corisio" }],
  creator: "Corisio",
  publisher: "Corisio",
  applicationName: "Corisio",
  category: "shopping",

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://corisio.com",
    siteName: "Corisio",
    title: "Corisio | Discover Stores, Shops & Businesses Near You",
    description:
      "Find your next shopping destination with Corisio. Discover nearby supermarkets, shops, and local businesses, explore their locations, check distances, and navigate to stores around you. Making local shopping discovery simpler and more accessible.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Corisio - Discover Nearby Stores, Shops and Businesses",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Corisio | Discover Stores, Shops & Businesses Near You",
    description:
      "Explore nearby supermarkets, shops, and local businesses with Corisio. Find stores, check distances, discover shopping destinations, and get directions with ease.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
