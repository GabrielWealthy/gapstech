import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWhatsApp from "@/components/layout/FloatingWhatsApp";
import ScrollProgressBar from "@/components/layout/ScrollProgressBar";
import SiteChrome from "@/components/layout/SiteChrome";
import JsonLd from "@/components/JsonLd";

const SITE_URL = "https://www.gapstechs.com";

/* Site-wide identity graph: the business, the site, and the person behind
   it. Only verified facts — name, URL, logo, the WhatsApp contact number,
   and the services the site already describes. No invented credentials. */
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#organization`,
      name: "Gapstech",
      url: SITE_URL,
      logo: `${SITE_URL}/images/logo/gapstech-logo.png`,
      image: `${SITE_URL}/images/logo/gapstech-logo.png`,
      description:
        "AI engineering, business automation, SaaS and CRM systems that connect the disconnected tools a business already runs.",
      founder: { "@id": `${SITE_URL}/#gabriel` },
      areaServed: "Worldwide",
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+14328477432",
        contactType: "customer support",
      },
      knowsAbout: [
        "AI Engineering",
        "Business Automation",
        "No-Code Development",
        "Cloud Infrastructure",
        "CRM Systems",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Gapstech",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#gabriel`,
      name: "Gabriel",
      jobTitle: "AI Engineer",
      url: SITE_URL,
      worksFor: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

/* Display: editorial character at large sizes. Emphatically not Inter. */
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz"],
});

/* Body: clean technical sans — engineered, not decorative. */
const body = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["400", "500", "600"],
});

/* Mono: reserved for genuine metadata — indices, counts, measurements. */
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

const SITE_TITLE = "Gapstech | AI Engineering & Business Automation Agency";
const SITE_DESCRIPTION =
  "Gapstech builds AI tools, business automations, custom applications, and CRM integrations that connect systems and reduce manual work.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Gapstech",
  },
  description: SITE_DESCRIPTION,
  icons: { icon: "/images/logo/gapstech-mark.png" },
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "Gapstech",
    images: ["/images/logo/gapstech-logo.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/logo/gapstech-logo.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <head>
        {/* Scroll reveals are driven by JS, so their initial state is
            painted as hidden. Without JS that state would be permanent —
            this restores the page rather than leaving it blank. */}
        <noscript
          // React escapes quotes inside <style> children, which would break
          // these attribute selectors. The markup is a static authored string.
          dangerouslySetInnerHTML={{
            __html:
              "<style>[style*='opacity:0']{opacity:1!important}[style*='clip-path']{clip-path:none!important}[style*='transform']{transform:none!important}[style*='height:0']{height:auto!important;overflow:visible!important}</style>",
          }}
        />
        <JsonLd data={siteJsonLd} />
      </head>
      <body className="bg-background font-body text-foreground antialiased">
        <SiteChrome>
          <ScrollProgressBar />
          <Navbar />
        </SiteChrome>

        <main>{children}</main>

        <SiteChrome>
          <Footer />
          <FloatingWhatsApp />
        </SiteChrome>
      </body>
    </html>
  );
}
