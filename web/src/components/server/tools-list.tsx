import { Wrench, Database, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolsListProps {
  title: string;
  items: string[];
  type: "tool" | "resource" | "prompt";
}

/**
 * List of tools/resources/prompts component
 */
export function ToolsList({ title, items, type }: ToolsListProps) {
  const Icon = getIcon(type);
  const colorClass = getColorClass(type);

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-4">
      <h3 className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
        <Icon className={cn("h-4 w-4", colorClass)} />
        {title}
        <span className="text-gray-500">({items.length})</span>
      </h3>

      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className={cn(
              "inline-flex items-center rounded-md px-2.5 py-1 text-sm font-mono",
              getBadgeClass(type)
            )}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Get icon for type
 */
function getIcon(type: "tool" | "resource" | "prompt") {
  switch (type) {
    case "tool":
      return Wrench;
    case "resource":
      return Database;
    case "prompt":
      return MessageSquare;
  }
}

/**
 * Get icon color class
 */
function getColorClass(type: "tool" | "resource" | "prompt"): string {
  switch (type) {
    case "tool":
      return "text-blue-400";
    case "resource":
      return "text-green-400";
    case "prompt":
      return "text-purple-400";
  }
}

/**
 * Get badge class for type
 */
function getBadgeClass(type: "tool" | "resource" | "prompt"): string {
  switch (type) {
    case "tool":
      return "bg-blue-500/10 text-blue-400";
    case "resource":
      return "bg-green-500/10 text-green-400";
    case "prompt":
      return "bg-purple-500/10 text-purple-400";
  }
}
