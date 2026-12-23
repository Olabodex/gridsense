import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./workspace.css";
export const metadata: Metadata = {
  title: "GridSense — Know your power.",
  description:
    "Private, hardware-free electricity planning for Nigerian households. Know your power. Control your spending.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
  appleWebApp: {
    capable: true,
    title: "GridSense",
    statusBarStyle: "black-translucent",
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#071d1a",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
