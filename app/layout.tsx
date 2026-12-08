import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import Navbar from "@/components/Navbar";
import ScrollProgress from "@/components/ScrollProgress";
import Footer from "@/components/Footer";
import { NavigationProvider } from "@/context/NavigationContext";
import LiveChatConcierge from "@/components/LiveChatConcierge";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RichMan Interiors | Bespoke Luxury Interior Design & Renovation Dubai",
  description:
    "RichMan Interiors is a premier luxury interior design and turnkey fit-out company based in Dubai, UAE. Thoughtfully designed interiors, timeless materials, and exceptional spaces.",
  keywords: [
    "RichMan Interiors",
    "Luxury Interior Design Dubai",
    "Dubai Interior Architecture",
    "Villa Renovation Dubai",
    "Penthouse Interior Design",
  ],
  icons: {
    icon: [
      { url: "/images/RM Interior - Logo Icon .png", type: "image/png" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: "/images/RM Interior - Logo Icon .png",
    apple: [
      { url: "/images/RM Interior - Logo Icon .png", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} h-full antialiased`}
    >
      <head>
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-PH2XVLDC"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
      </head>
      <body className="min-h-full bg-white text-[#171816] font-sans antialiased selection:bg-[#BE9B59] selection:text-[#171816] overflow-x-hidden">
        <NavigationProvider>
          <Navbar />
          <ScrollProgress />
          {children}
          <Footer />
          <LiveChatConcierge />
        </NavigationProvider>
      </body>
    </html>
  );
}
