import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope, Source_Serif_4 } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "@/styles/global.css";
import ClientRoot from "@/app/ClientRoot";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Poreia",
  title: "Poreia | Trip Planner",
  icons: { icon: "/logo.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${fraunces.variable} ${sourceSerif.variable}`}
    >
      <body>
        <ClientRoot>{children}</ClientRoot>
      </body>
    </html>
  );
}
