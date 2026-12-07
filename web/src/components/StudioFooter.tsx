import { ArrowUpRight } from "lucide-react";

const FOOTER_LINKS = [
  {
    label: "GitHub Repository",
    href: "https://github.com/aoisaki01/ae-mcp",
  },
  {
    label: "Master 9x16 .aep Template",
    href: "https://github.com/aoisaki01/ae-mcp/tree/main/templates",
  },
  {
    label: "ae-video-production Skill",
    href: "https://github.com/aoisaki01/ae-mcp/tree/main/skills/ae-video-production",
  },
  {
    label: "Local AE 2024 Audit Docs",
    href: "https://github.com/aoisaki01/ae-mcp/tree/main/docs",
  },
  {
    label: "Contributing (ES3 Rules)",
    href: "https://github.com/aoisaki01/ae-mcp/blob/main/CONTRIBUTING.md",
  },
  {
    label: "MIT License",
    href: "https://github.com/aoisaki01/ae-mcp/blob/main/LICENSE",
  },
];

export function StudioFooter() {
  return (
    <footer className="bg-[#09090D] py-12 sm:py-16">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-10 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#9999FF]/70 bg-[#00005B] text-[15px] font-bold text-[#9999FF]">
                Ae
              </div>
              <span className="font-display text-[32px] font-bold tracking-[-0.04em] text-white sm:text-[44px]">
                ae-mcp
              </span>
            </div>
            <p className="mt-3 max-w-[460px] text-[14px] leading-[1.6] text-[#9BA0B4]">
              Adobe After Effects 2024 MCP Server by aoisaki01. Native compositions, keyframes, expressions, and batch rendering for AI coding agents.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#B8BDD1] transition-colors hover:text-white"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6E7387]" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-[12px] text-[#6E7387] sm:flex-row">
          <span>MIT License · Built for Adobe After Effects 2024 (v24.6.1.2)</span>
          <span className="font-mono">v3.0.0 · 112 MCP Tools · 4 Resources · 4 Prompts</span>
        </div>
      </div>
    </footer>
  );
}
