"use client";

import { useState } from "react";

const INSTALL_CMD = `git clone https://github.com/aoisaki01/ae-mcp.git
cd ae-mcp
npm install
npm run build
npm run install:cep
npm run test:smoke`;

const MCP_CONFIG = `{
  "mcpServers": {
    "after-effects": {
      "command": "node",
      "args": ["C:\\\\path\\\\to\\\\ae-mcp\\\\dist\\\\index.js"],
      "env": {
        "ALLOW_RAW_JSX": "false"
      }
    }
  }
}`;

export default function QuickStartBlocks() {
  const [copiedId, setCopiedId] = useState<string>("");

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(""), 1800);
    } catch {
      setCopiedId("");
    }
  };

  return (
    <div>
      <div className="setup-grid" data-reveal>
        <div className="setup-card">
          <div className="setup-card-head">
            <h3>Install and register the CEP bridge</h3>
            <button
              type="button"
              className="copy-btn"
              onClick={() => copyText("install", INSTALL_CMD)}
            >
              {copiedId === "install" ? "Copied" : "Copy commands"}
            </button>
          </div>
          <p className="muted-copy">
            Requires Windows 10 or 11 x64, Adobe After Effects 2024 (v24.6.1), and Node.js 20 or newer.
          </p>
          <pre className="code-frame">
            <code>{INSTALL_CMD}</code>
          </pre>
        </div>

        <div className="setup-card">
          <div className="setup-card-head">
            <h3>Add to your MCP client config</h3>
            <button
              type="button"
              className="copy-btn"
              onClick={() => copyText("config", MCP_CONFIG)}
            >
              {copiedId === "config" ? "Copied" : "Copy JSON"}
            </button>
          </div>
          <p className="muted-copy">
            Open Window, Extensions, AE MCP Bridge inside After Effects until the panel shows Listening, then connect your client over stdio.
          </p>
          <pre className="code-frame">
            <code>{MCP_CONFIG}</code>
          </pre>
        </div>
      </div>

      <div className="setup-actions" data-reveal>
        <a
          className="btn-primary"
          href="https://github.com/aoisaki01/ae-mcp"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open repository on GitHub
        </a>
        <a
          className="link-action"
          href="https://github.com/aoisaki01/ae-mcp/tree/main/templates"
          target="_blank"
          rel="noopener noreferrer"
        >
          Inspect 9:16 master .aep template
        </a>
        <a
          className="link-action"
          href="https://github.com/aoisaki01/ae-mcp/blob/main/skills/ae-video-production/SKILL.md"
          target="_blank"
          rel="noopener noreferrer"
        >
          Read agent production skill
        </a>
      </div>
    </div>
  );
}
