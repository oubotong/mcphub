import Link from "next/link";
import { Download, Star, ExternalLink, Check, Shield, BadgeCheck } from "lucide-react";
import { cn, formatNumber, getTrustLevelColor, parseJsonArray } from "@/lib/utils";

interface ServerCardProps {
  server: {
    id: string;
    name: string;
    displayName: string;
    description: string;
    version: string;
    trustLevel: string;
    downloadCount: number;
    rating: number;
    reviewCount: number;
    tools: string;
    category?: {
      name: string;
      icon: string;
    } | null;
    author: {
      username: string;
      displayName?: string | null;
      avatarUrl?: string | null;
    };
  };
}

/**
 * Server card component for displaying MCP server info
 * Used in browse page and search results
 */
export function ServerCard({ server }: ServerCardProps) {
  const tools = parseJsonArray(server.tools);
  const toolCount = tools.length;

  return (
    <Link
      href={`/server/${encodeURIComponent(server.name)}`}
      className="group block"
    >
      <div className="card-hover rounded-xl border border-gray-800 bg-gray-900/50 p-5 h-full">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Name + Badge */}
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-100 truncate group-hover:text-blue-400 transition-colors">
                {server.displayName}
              </h3>
              {server.trustLevel !== "community" && (
                <TrustBadge level={server.trustLevel} />
              )}
            </div>
            
            {/* Package name */}
            <p className="mt-0.5 text-xs text-gray-500 font-mono truncate">
              {server.name}
            </p>
          </div>

          {/* Version */}
          <span className="shrink-0 rounded-md bg-gray-800 px-2 py-1 text-xs text-gray-400">
            v{server.version}
          </span>
        </div>

        {/* Description */}
        <p className="mt-3 text-sm text-gray-400 line-clamp-2">
          {server.description}
        </p>

        {/* Tools */}
        {toolCount > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tools.slice(0, 3).map((tool) => (
              <span
                key={tool}
                className="inline-flex items-center rounded-md bg-blue-500/10 px-2 py-0.5 text-xs text-blue-400"
              >
                {tool}
              </span>
            ))}
            {toolCount > 3 && (
              <span className="inline-flex items-center rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-500">
                +{toolCount - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
          {/* Author */}
          <div className="flex items-center gap-2">
            {server.author.avatarUrl ? (
              <img
                src={server.author.avatarUrl}
                alt={server.author.displayName || server.author.username}
                className="h-5 w-5 rounded-full"
              />
            ) : (
              <div className="h-5 w-5 rounded-full bg-gray-700 flex items-center justify-center text-[10px] font-medium text-gray-400">
                {(server.author.displayName || server.author.username)[0].toUpperCase()}
              </div>
            )}
            <span className="truncate max-w-[100px]">
              {server.author.displayName || server.author.username}
            </span>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3">
            {/* Downloads */}
            <div className="flex items-center gap-1">
              <Download className="h-3.5 w-3.5" />
              <span>{formatNumber(server.downloadCount)}</span>
            </div>

            {/* Rating */}
            {server.reviewCount > 0 && (
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                <span>{server.rating.toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

/**
 * Trust level badge component
 */
function TrustBadge({ level }: { level: string }) {
  if (level === "official") {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-medium text-blue-400">
        <BadgeCheck className="h-3 w-3" />
        Official
      </span>
    );
  }

  if (level === "verified") {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-green-500/20 px-1.5 py-0.5 text-[10px] font-medium text-green-400">
        <Shield className="h-3 w-3" />
        Verified
      </span>
    );
  }

  return null;
}
