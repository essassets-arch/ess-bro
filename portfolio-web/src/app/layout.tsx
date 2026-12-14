import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "Emperor Smart Solutions Pvt. Ltd. — Enterprise Software, ERP, E-Commerce & AI Portfolio",
  description:
    "Explore 42 shipped websites, D2C storefronts, custom business CRMs & ERPs, published mobile apps, and in-house AI platforms built by Emperor Smart Solutions Pvt. Ltd. Test live websites and interactive sandboxes directly on the page.",
  metadataBase: new URL("https://emperorsmartsolutions.com"),
  openGraph: {
    title: "Emperor Smart Solutions — Systems Engineered For Scale",
    description:
      "Interactive enterprise portfolio featuring live websites, clickable CRM/ERP sandboxes, mobile apps, and AI software.",
    type: "website",
    locale: "en_US",
    siteName: "Emperor Smart Solutions Pvt. Ltd.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Emperor Smart Solutions — Enterprise Portfolio & Live Demo Lab",
    description:
      "Custom ERPs, D2C storefronts, mobile apps, and AI platforms engineered for global scale.",
  },
};

const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Emperor Smart Solutions Pvt. Ltd.",
  url: "https://emperorsmartsolutions.com/",
  email: "sales@emperorsmartsolutions.com",
  telephone: "+91-63591-20081",
  address: {
    "@type": "PostalAddress",
    streetAddress: "202, Shitiratna Complex, Panchvati, Navrangpura",
    addressLocality: "Ahmedabad",
    addressRegion: "Gujarat",
    postalCode: "380009",
    addressCountry: "IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-[#060709] text-[#f5f3ee] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
        />
        {children}
      </body>
    </html>
  );
}
