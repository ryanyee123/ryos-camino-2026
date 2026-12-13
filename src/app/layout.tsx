import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistPixelSquare } from "geist/font/pixel";
import "mapbox-gl/dist/mapbox-gl.css";
import "./globals.css";
import TopoBackground from "@/components/TopoBackground";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const title = "Ryan's Camino de Santiago";
const description = "Sarria to Santiago de Compostela, May 2026";

export const metadata: Metadata = {
  metadataBase: new URL("https://camino.ryanyee.xyz"),
  title,
  description,
  openGraph: {
    type: "website",
    url: "/",
    title,
    description,
    images: [
      {
        url: "/og/camino.jpg",
        width: 1200,
        height: 630,
        alt: "Pilgrims walking toward the cathedral of Santiago, drawn in pixels",
      },
    ],
    videos: [
      {
        // Video URLs are not resolved against metadataBase, so they stay absolute.
        url: "https://camino.ryanyee.xyz/og/camino.mp4",
        secureUrl: "https://camino.ryanyee.xyz/og/camino.mp4",
        type: "video/mp4",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/camino.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistPixelSquare.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <TopoBackground />
        <div className="relative z-10 min-h-full">{children}</div>
      </body>
    </html>
  );
}
