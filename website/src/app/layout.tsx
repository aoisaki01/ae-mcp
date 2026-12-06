import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "../styles/tokens.css";
import "../styles/stage.css";
import "../styles/page.css";
import "../styles/ae-ui.css";

const grotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ae-mcp | Native Adobe After Effects 2024 MCP Server",
  description:
    "105 MCP tools driving Adobe After Effects 2024 over live CEP and headless CLI to build editable .aep compositions, keyframes, expressions, and MP4 exports.",
  metadataBase: new URL("https://aemcp.ixta.site"),
  openGraph: {
    title: "ae-mcp | Native Adobe After Effects 2024 MCP Server",
    description:
      "Build editable After Effects 2024 compositions, shape vectors, crinkly hand-inked line boil, karaoke precomps, and aerender exports straight from any MCP client.",
    url: "https://aemcp.ixta.site",
    siteName: "ae-mcp",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={grotesk.variable}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
