import type { Metadata, Viewport } from "next";
import { DM_Mono, Hanken_Grotesk, Newsreader } from "next/font/google";
import "./globals.css";

// Kit 06 type: Newsreader (display, light and italic), Hanken Grotesk (interface and body),
// DM Mono (specs, dates, labels). Newsreader is variable, with an optical-size axis.
const display = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
});

const sans = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
});

const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});

export const metadata: Metadata = {
  title: "Perspective Artifacts",
  description: "A wearable system of discipline-specific minds. One intelligent core, many selves.",
};

export const viewport: Viewport = {
  themeColor: "#eee8dd",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
