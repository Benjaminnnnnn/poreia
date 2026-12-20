import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "@/styles/global.css";
import ClientRoot from "@/app/ClientRoot";

const onest = Onest({
  subsets: ["latin"],
  variable: "--font-onest",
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
    <html lang="en" className={onest.variable}>
      <body>
        <ClientRoot>{children}</ClientRoot>
      </body>
    </html>
  );
}
