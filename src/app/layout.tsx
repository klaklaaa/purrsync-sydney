import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PurrSync Sydney — Greater Sydney Cat Adoption",
  description:
    "Unified cat adoption discovery across Greater Sydney from RSPCA NSW, Cat Protection Society, AWL NSW, local council pounds, PetRescue & screened community rehomes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-AU"
      className={`${fraunces.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-screen flex flex-col selection:bg-terracotta-light selection:text-espresso">
        {children}
      </body>
    </html>
  );
}
