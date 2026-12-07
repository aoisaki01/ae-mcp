"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search, Undo2 } from "lucide-react";
import { AE_TOOLS, TOOL_DOMAINS } from "@/data/tools";

export function ToolExplorerSection() {
  const [selectedDomain, setSelectedDomain] = useState<number>(13);
  const [query, setQuery] = useState("");
  const [selectedToolName, setSelectedToolName] = useState("ae_svg_import_as_shapes");
  const [copiedJson, setCopiedJson] = useState(false);

  const orderedDomains = useMemo(() => {
    const studio = TOOL_DOMAINS.find((d) => d.id === 13);
    const macro = TOOL_DOMAINS.find((d) => d.id === 12);
    const rest = TOOL_DOMAINS.filter((d) => d.id !== 13 && d.id !== 12);
    return [...(studio ? [studio] : []), ...(macro ? [macro] : []), ...rest];
  }, []);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AE_TOOLS.filter((t) => {
      const domainMatch = selectedDomain === 0 || t.domainId === selectedDomain;
      const textMatch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      return domainMatch && textMatch;
    });
  }, [selectedDomain, query]);

  const activeTool =
    filteredTools.find((t) => t.name === selectedToolName) ||
    filteredTools[0] ||
    AE_TOOLS[0];

  const jsonSnippet = JSON.stringify(
    {
      tool: activeTool.name,
      arguments: activeTool.exampleArgs,
    },
    null,
    2
  );

  const copyPayload = async () => {
    try {
      await navigator.clipboard.writeText(jsonSnippet);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1600);
    } catch {
      /* ignore clipboard error */
    }
  };

  return (
    <section id="tools" className="border-b border-white/10 bg-[#0B0B10] py-16 sm:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-[30px] font-bold tracking-[-0.03em] text-white sm:text-[38px]">
              Effects &amp; Presets Style: All 112 MCP Tools
            </h2>
            <p className="mt-2 max-w-[680px] text-[15px] leading-[1.6] text-[#A6ACC0]">
              Browse every tool exposed by v3.0 across all 13 groups. Studio &amp; Vision tools and production macros sit first so agents use safe batch, SVG, layout, and audit tools before dropping down to raw DOM calls.
            </p>
          </div>
          <div className="font-mono text-[13px] text-[#9999FF]">
            Showing {filteredTools.length} of {AE_TOOLS.length} tools
          </div>
        </div>

        {/* AE Effects & Presets Browser Panel */}
        <div className="overflow-hidden rounded-lg border border-white/12 bg-[#14141D]">
          {/* Search + Category Filter Header */}
          <div className="border-b border-white/10 bg-[#191924] p-4">
            <div className="relative mb-3 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7387]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter 112 tools (e.g. svg, audit, preset, karaoke, aerender)..."
                aria-label="Search 112 MCP tools"
                className="w-full rounded-md border border-white/12 bg-[#0E0E15] py-2 pl-9 pr-3 text-[13px] text-white placeholder-[#6E7387] focus:border-[#2D8CFF] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedDomain(0)}
                className={`rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  selectedDomain === 0
                    ? "border-[#2D8CFF] bg-[#2D8CFF] text-white"
                    : "border-white/10 bg-[#12121A] text-[#A6ACC0] hover:text-white"
                }`}
              >
                All ({AE_TOOLS.length})
              </button>
              {orderedDomains.map((d) => {
                const count = AE_TOOLS.filter((t) => t.domainId === d.id).length;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDomain(d.id)}
                    className={`rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      selectedDomain === d.id
                        ? "border-[#2D8CFF] bg-[#2D8CFF]/20 text-white"
                        : "border-white/10 bg-[#12121A] text-[#A6ACC0] hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {d.id === 13 || d.id === 12 ? `★ ${d.short}` : `${d.id}. ${d.short}`} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Two-Column Tool List + Detail Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Scrollable List */}
            <div className="max-h-[420px] overflow-y-auto border-b border-white/10 lg:col-span-6 lg:border-b-0 lg:border-r">
              {filteredTools.length === 0 ? (
                <div className="p-8 text-center text-[14px] text-[#9BA0B4]">
                  No tools matched &quot;{query}&quot;. Try clearing the search filter.
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {filteredTools.map((tool) => {
                    const isSelected = activeTool.name === tool.name;
                    return (
                      <button
                        key={tool.name}
                        type="button"
                        onClick={() => setSelectedToolName(tool.name)}
                        className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors ${
                          isSelected
                            ? "bg-[#2D8CFF]/15"
                            : "hover:bg-[#191926]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-mono text-[13px] font-semibold text-white">
                            {tool.name}
                          </div>
                          <div className="mt-0.5 line-clamp-1 text-[12px] text-[#9BA0B4]">
                            {tool.description}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded px-2 py-0.5 font-mono text-[10px] ${
                            tool.channel === "CEP Live"
                              ? "bg-[#2D8CFF]/20 text-[#8EC5FF]"
                              : tool.channel === "Headless CLI"
                              ? "bg-[#9999FF]/20 text-[#D1D3FF]"
                              : "bg-[#24C768]/20 text-[#7AE8A8]"
                          }`}
                        >
                          {tool.channel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Tool Detail Pane */}
            <div className="flex flex-col justify-between bg-[#111119] p-5 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#9999FF]/15 px-2 py-0.5 font-mono text-[11px] text-[#C8CBFF]">
                    Group {activeTool.domainId}
                  </span>
                  <span className="rounded bg-[#2D8CFF]/15 px-2 py-0.5 font-mono text-[11px] text-[#8EC5FF]">
                    {activeTool.channel}
                  </span>
                  {activeTool.undoable && (
                    <span className="inline-flex items-center gap-1 rounded bg-[#24C768]/15 px-2 py-0.5 font-mono text-[11px] text-[#7AE8A8]">
                      <Undo2 className="h-3 w-3" />
                      UndoGroup
                    </span>
                  )}
                </div>

                <h3 className="mt-3 break-all font-mono text-[20px] font-bold text-white">
                  {activeTool.name}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#B6BBD0]">
                  {activeTool.description}
                </p>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-[12px]">
                    <span className="font-mono text-[#9BA0B4]">Example MCP Call Payload</span>
                    <button
                      type="button"
                      onClick={copyPayload}
                      className="inline-flex items-center gap-1 rounded border border-white/12 bg-[#1A1A26] px-2.5 py-1 font-mono text-[11px] text-white hover:border-[#2D8CFF]"
                    >
                      {copiedJson ? (
                        <>
                          <Check className="h-3 w-3 text-[#24C768]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-[#9BA0B4]" />
                          <span>Copy JSON</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="max-h-[210px] overflow-auto rounded border border-white/10 bg-[#09090D] p-3.5 font-mono text-[12px] leading-[1.55] text-[#D8DCF0]">
                    {jsonSnippet}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
