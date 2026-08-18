import Script from "next/script";
import { Libre_Baskerville, DM_Sans } from "next/font/google";
import "./globals.scss";

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-libre-baskerville",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata = {
  title: "Trinitae Designs",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${libreBaskerville.variable} ${dmSans.variable}`}>
      <body>
        {children}

        {/* GSAP + Three.js + opentype.js from CDN (need an internet connection) */}
        <Script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js" strategy="beforeInteractive" />
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" strategy="beforeInteractive" />
        <Script src="https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/dist/opentype.min.js" strategy="beforeInteractive" />

        {/* The 3 orbiting rings of project cards; defines window.__revealSquares.
            afterInteractive (not beforeInteractive): these scripts write DOM
            (e.g. Three.js's canvas into #logo3d) that must happen after React
            hydration finishes, or hydration mismatches wipe the DOM back out. */}
        <Script src="/logo3d-spiral.js" strategy="afterInteractive" />
        {/* The 3D "Trinitae Designs" script logo + click transition */}
        <Script src="/logo3d-landing.js" strategy="afterInteractive" />
        {/* Shooting-star cursor trail */}
        <Script src="/cursor-trail.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
