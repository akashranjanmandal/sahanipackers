import type { Metadata, Viewport } from "next";
import { Anek_Latin, Mukta } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBar from "@/components/MobileBar";
import JsonLd from "@/components/JsonLd";
import Motion from "@/components/Motion";
import { SITE } from "@/lib/site";
import "./globals.css";

const disp = Anek_Latin({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--f-disp", display: "swap" });
const body = Mukta({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "700"], variable: "--f-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Sahani Packers and Movers | House Shifting Across India, Check Price Online", template: "%s | Sahani Packers and Movers" },
  description: "Book packers and movers online. Pick pickup and drop on the map, add items, see the price. House, office, car and bike shifting across India. Open 24×7.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_IN", siteName: SITE.name, images: [{ url: "/share.jpg", width: 1200, height: 600, alt: "Sahani Packers and Movers truck" }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#F8F7F4", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${disp.variable} ${body.variable}`}>
      <body>
        <JsonLd data={{
          "@context": "https://schema.org", "@type": "MovingCompany", "@id": `${SITE.url}/#company`, name: SITE.name, url: SITE.url,
          logo: `${SITE.url}/logo.jpg`, image: `${SITE.url}/truck.jpg`, telephone: `+91${SITE.phone}`, priceRange: "₹₹",
          areaServed: { "@type": "Country", name: "India" },
          openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "00:00", closes: "23:59" },
        }} />
        <a className="skip" href="#main">Skip to content</a>
        <Motion>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <MobileBar />
        </Motion>
      </body>
    </html>
  );
}
