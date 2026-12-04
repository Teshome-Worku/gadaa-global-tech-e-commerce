import type { Metadata } from "next";
import { Red_Hat_Text, Radio_Canada_Big, Fira_Code } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";

const redHatText = Red_Hat_Text({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-red-hat-text",
  display: "swap",
});

const radioCanadaBig = Radio_Canada_Big({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-radio-canada-big",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-fira-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gadaa Global Technologies | Precision Electronics in Bole, Addis Ababa",
  description:
    "Gadaa Global Technologies (|GGT|) — Smartphones, laptops, desktop computers, tablets, printers, cameras, and accessories in Bole, Oromia Building, Ground Floor, Addis Ababa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${redHatText.variable} ${radioCanadaBig.variable} ${firaCode.variable}`}
    >
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
