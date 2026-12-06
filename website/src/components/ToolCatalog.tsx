"use client";

import { useState } from "react";
import { TOOL_GROUP_SUMMARY, TOOL_ITEMS, type ToolItem } from "../data/aeData";

const FILTERS: { id: "all" | ToolItem["category"]; label: string }[] = [
  { id: "macros", label: "Production macros (10)" },
  { id: "dom", label: "Core DOM and keyframes" },
  { id: "effects", label: "Effects and menus" },
  { id: "cli", label: "Render and CLI" },
  { id: "all", label: "Featured sample (13)" },
];

export default function ToolCatalog() {
  const [filter, setFilter] = useState<"all" | ToolItem["category"]>("macros");
  const visibleTools =
    filter === "all" ? TOOL_ITEMS : TOOL_ITEMS.filter((t) => t.category === filter);
  const [selectedName, setSelectedName] = useState<string>(visibleTools[0].name);

  const selectedTool =
    visibleTools.find((t) => t.name === selectedName) || visibleTools[0];

  const handleFilter = (next: "all" | ToolItem["category"]) => {
    setFilter(next);
    const list = next === "all" ? TOOL_ITEMS : TOOL_ITEMS.filter((t) => t.category === next);
    if (list.length > 0) setSelectedName(list[0].name);
  };

  return (
    <div>
      <div className="tools-header" data-reveal>
        <div>
          <h2 className="section-heading">105 tools across twelve groups</h2>
          <p className="muted-copy">
            Zod-validated schemas map 95 core DOM and CLI tools plus 10 production macros directly to ExtendScript and aerender.
          </p>
        </div>

        <div className="filter-row" role="tablist" aria-label="Filter MCP tools by category">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`filter-btn ${filter === f.id ? "is-active" : ""}`}
              onClick={() => handleFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tools-split" data-reveal>
        <div className="tool-list">
          {visibleTools.map((tool) => (
            <button
              key={tool.name}
              type="button"
              className={`tool-row-btn ${selectedTool.name === tool.name ? "is-selected" : ""}`}
              onClick={() => setSelectedName(tool.name)}
            >
              <span className="tool-row-name">{tool.name}</span>
              <span className="tool-row-tag">{tool.category}</span>
            </button>
          ))}
        </div>

        <div className="tool-detail" data-ui>
          <h3>{selectedTool.name}</h3>
          <p>{selectedTool.summary}</p>
          <pre className="code-frame">
            <code>{selectedTool.payload}</code>
          </pre>
        </div>
      </div>

      <div className="groups-table-wrap" data-reveal>
        <table className="groups-table">
          <thead>
            <tr>
              <th>Group</th>
              <th>Tools</th>
              <th>Channel</th>
              <th>Coverage inside After Effects 2024</th>
            </tr>
          </thead>
          <tbody>
            {TOOL_GROUP_SUMMARY.map((row) => (
              <tr key={row.group}>
                <td>{row.group}</td>
                <td className="num">{row.count}</td>
                <td>{row.transport}</td>
                <td>{row.scope}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
