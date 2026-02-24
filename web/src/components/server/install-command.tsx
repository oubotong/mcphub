"use client";

import { useState } from "react";
import { Terminal, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface InstallCommandProps {
  serverName: string;
}

/**
 * Install command component with copy functionality
 */
export function InstallCommand({ serverName }: InstallCommandProps) {
  const [copied, setCopied] = useState(false);
  const command = `mcphub install ${serverName}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Terminal className="h-5 w-5 shrink-0 text-blue-400" />
          <code className="font-mono text-sm text-gray-300 truncate">
            {command}
          </code>
        </div>
        <button
          onClick={handleCopy}
          className={cn(
            "shrink-0 rounded-md p-2 transition-colors",
            copied
              ? "bg-green-500/20 text-green-400"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
          )}
          title={copied ? "Copied!" : "Copy to clipboard"}
        >
          {copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Alternative methods */}
      <div className="mt-4 border-t border-gray-800 pt-4">
        <p className="text-xs text-gray-500 mb-2">Or configure manually:</p>
        <pre className="text-xs text-gray-400 bg-gray-950 rounded p-3 overflow-x-auto">
{`// claude_desktop_config.json
{
  "mcpServers": {
    "${serverName.split("/").pop()}": {
      "command": "npx",
      "args": ["-y", "${serverName}"]
    }
  }
}`}
        </pre>
      </div>
    </div>
  );
}
