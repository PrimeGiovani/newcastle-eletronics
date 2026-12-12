import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/config";
import { organizationJsonLd, storeJsonLd, websiteJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { ThemeProvider } from "@/components/theme";
import { StoreProvider, Toast } from "@/components/cart/store";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppWidget } from "@/components/layout/whatsapp-widget";
import { Tracking } from "@/components/analytics/tracking";

// Inter with optical tweaks is the closest open alternative to SF Pro
const sans = Inter({ subsets: ["latin"], display: "swap", variable: "--font-sans" });

const homeTitle = `${site.name} | ACs, Appliances & Solar – Lagos, Nigeria`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: homeTitle, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Newcastle air conditioner",
    "inverter AC price Nigeria",
    "Newcastle gas cooker",
    "sound bar Nigeria",
    "home appliances Nigeria",
    "solar inverter Lagos",
    "lithium battery Nigeria",
  ],
  openGraph: { type: "website", siteName: site.name, locale: "en_NG", url: "/", title: homeTitle, description: site.description },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
  formatDetection: { telephone: true },
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning className={sans.variable}>
      <body className="min-h-screen font-sans">
        <JsonLd data={[organizationJsonLd(), storeJsonLd(), websiteJsonLd()]} />
        <ThemeProvider>
          <StoreProvider>
            <Header />
            <main id="main">{children}</main>
            <Footer />
            <WhatsAppWidget />
            <Toast />
            <Tracking />
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
