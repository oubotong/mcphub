import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { InstallCommand } from "@/components/server/install-command";
import { ServerStats } from "@/components/server/server-stats";
import { ToolsList } from "@/components/server/tools-list";
import { ReviewSection } from "@/components/server/review-section";
import {
  ArrowLeft,
  ExternalLink,
  Github,
  Shield,
  BadgeCheck,
  Clock,
  Package,
  FileCode,
  Key,
} from "lucide-react";
import prisma from "@/lib/db";
import { parseJsonArray, formatDate } from "@/lib/utils";

// Force dynamic rendering
export const dynamic = "force-dynamic";

interface ServerPageProps {
  params: Promise<{ name: string[] }>;
}

/**
 * Server detail page - Shows full info about an MCP server
 */
export default async function ServerPage({ params }: ServerPageProps) {
  const { name } = await params;
  // Join path segments back together (e.g., ["@official", "github"] -> "@official/github")
  const decodedName = name.map(decodeURIComponent).join("/");

  // Fetch server with relations
  const server = await prisma.server.findUnique({
    where: { name: decodedName },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          isVerified: true,
        },
      },
      category: true,
      versions: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          user: {
            select: {
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
        },
      },
    },
  });

  if (!server || !server.isPublished) {
    notFound();
  }

  // Parse JSON fields
  const tools = parseJsonArray(server.tools);
  const resources = parseJsonArray(server.resources);
  const prompts = parseJsonArray(server.prompts);
  const permissions = parseJsonArray(server.permissions);
  const envVars = parseJsonArray(server.envVars);
  const clients = parseJsonArray(server.clients);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="mb-6">
            <Link
              href="/browse"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Browse
            </Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Header */}
              <section>
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-3xl">
                    {server.category?.icon || "📦"}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Title + Badge */}
                    <div className="flex items-center gap-3 flex-wrap">
                      <h1 className="text-2xl font-bold text-gray-100">
                        {server.displayName}
                      </h1>
                      <TrustBadge level={server.trustLevel} />
                    </div>

                    {/* Package name */}
                    <p className="mt-1 font-mono text-sm text-gray-500">
                      {server.name}
                    </p>

                    {/* Category */}
                    {server.category && (
                      <Link
                        href={`/browse?category=${server.category.slug}`}
                        className="mt-2 inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-blue-400"
                      >
                        <span>{server.category.icon}</span>
                        <span>{server.category.name}</span>
                      </Link>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="mt-6 text-gray-300 leading-relaxed">
                  {server.description}
                </p>

                {/* Links */}
                <div className="mt-4 flex flex-wrap gap-4">
                  {server.repository && (
                    <a
                      href={server.repository}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-blue-400"
                    >
                      <Github className="h-4 w-4" />
                      Repository
                    </a>
                  )}
                  {server.homepage && (
                    <a
                      href={server.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-blue-400"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Homepage
                    </a>
                  )}
                </div>
              </section>

              {/* Install Command */}
              <section>
                <h2 className="text-lg font-semibold text-gray-100 mb-4">
                  Installation
                </h2>
                <InstallCommand serverName={server.name} />
              </section>

              {/* Capabilities */}
              <section>
                <h2 className="text-lg font-semibold text-gray-100 mb-4">
                  Capabilities
                </h2>
                <div className="space-y-4">
                  {tools.length > 0 && (
                    <ToolsList title="Tools" items={tools} type="tool" />
                  )}
                  {resources.length > 0 && (
                    <ToolsList
                      title="Resources"
                      items={resources}
                      type="resource"
                    />
                  )}
                  {prompts.length > 0 && (
                    <ToolsList title="Prompts" items={prompts} type="prompt" />
                  )}
                </div>
              </section>

              {/* Permissions */}
              {permissions.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-gray-100 mb-4">
                    Required Permissions
                  </h2>
                  <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
                    <ul className="space-y-2">
                      {permissions.map((perm) => (
                        <li
                          key={perm}
                          className="flex items-center gap-2 text-sm text-yellow-300"
                        >
                          <Key className="h-4 w-4" />
                          {perm}
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}

              {/* Environment Variables */}
              {envVars.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-gray-100 mb-4">
                    Environment Variables
                  </h2>
                  <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
                    <ul className="space-y-2 font-mono text-sm">
                      {envVars.map((env) => (
                        <li key={env} className="text-gray-400">
                          <span className="text-blue-400">{env}</span>=...
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}

              {/* Reviews */}
              <ReviewSection
                reviews={server.reviews}
                rating={server.rating}
                reviewCount={server.reviewCount}
              />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Stats Card */}
              <ServerStats
                version={server.version}
                downloadCount={server.downloadCount}
                weeklyDownloads={server.weeklyDownloads}
                rating={server.rating}
                reviewCount={server.reviewCount}
                createdAt={server.createdAt}
                updatedAt={server.updatedAt}
                license={server.license}
              />

              {/* Author Card */}
              <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
                <h3 className="text-sm font-medium text-gray-400 mb-4">
                  Published by
                </h3>
                <Link
                  href={`/user/${server.author.username}`}
                  className="flex items-center gap-3 group"
                >
                  {server.author.avatarUrl ? (
                    <img
                      src={server.author.avatarUrl}
                      alt={server.author.displayName || server.author.username}
                      className="h-10 w-10 rounded-full"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-gray-700 flex items-center justify-center text-sm font-medium text-gray-400">
                      {(
                        server.author.displayName || server.author.username
                      )[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-gray-200 group-hover:text-blue-400">
                        {server.author.displayName || server.author.username}
                      </span>
                      {server.author.isVerified && (
                        <BadgeCheck className="h-4 w-4 text-blue-400" />
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      @{server.author.username}
                    </span>
                  </div>
                </Link>
              </div>

              {/* Compatible Clients */}
              {clients.length > 0 && (
                <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
                  <h3 className="text-sm font-medium text-gray-400 mb-4">
                    Compatible with
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {clients.map((client) => (
                      <span
                        key={client}
                        className="inline-flex items-center rounded-full bg-gray-800 px-3 py-1 text-sm text-gray-300"
                      >
                        {client}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Version History */}
              {server.versions.length > 0 && (
                <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
                  <h3 className="text-sm font-medium text-gray-400 mb-4">
                    Recent Versions
                  </h3>
                  <ul className="space-y-3">
                    {server.versions.map((version) => (
                      <li
                        key={version.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="font-mono text-gray-300">
                          v{version.version}
                        </span>
                        <span className="text-gray-500">
                          {formatDate(version.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

/**
 * Trust badge component
 */
function TrustBadge({ level }: { level: string }) {
  if (level === "official") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2.5 py-1 text-xs font-medium text-blue-400">
        <BadgeCheck className="h-3.5 w-3.5" />
        Official
      </span>
    );
  }

  if (level === "verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-500/20 px-2.5 py-1 text-xs font-medium text-green-400">
        <Shield className="h-3.5 w-3.5" />
        Verified
      </span>
    );
  }

  return null;
}
