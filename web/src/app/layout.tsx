import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "ae-mcp | Adobe After Effects 2024 MCP Server (105 Native Tools)",
  description:
    "Control Adobe After Effects 2024 natively with an AI agent. 105 MCP tools over a live CEP bridge and headless CLI to generate editable compositions, shape layers, keyframes, expressions, and MP4 renders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark scroll-smooth`}
    >
      <body className="min-h-screen bg-[#0B0B10] text-[#F4F5FA] antialiased selection:bg-[#2D8CFF]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
