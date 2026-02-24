import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ServerCard } from "@/components/server/server-card";
import { 
  Terminal, 
  Zap, 
  Shield, 
  Globe,
  ArrowRight,
  Download,
  Star,
  Users,
  Package
} from "lucide-react";
import prisma from "@/lib/db";

// Force dynamic rendering
export const dynamic = "force-dynamic";

/**
 * Home page - Hero + Categories + Featured Servers
 */
export default async function HomePage() {
  // Fetch categories with server counts
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: {
        select: { servers: true },
      },
    },
  });

  // Fetch featured/popular servers
  const featuredServers = await prisma.server.findMany({
    where: { isPublished: true },
    orderBy: { downloadCount: "desc" },
    take: 6,
    include: {
      category: true,
      author: {
        select: {
          username: true,
          displayName: true,
          avatarUrl: true,
        },
      },
    },
  });

  // Get stats
  const totalServers = await prisma.server.count({ where: { isPublished: true } });
  const totalDownloads = await prisma.download.count();
  const totalUsers = await prisma.user.count();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-gray-800">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/20 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent" />
          
          <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
            <div className="text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-400">
                <Zap className="h-4 w-4" />
                <span>Open Source MCP Server Marketplace</span>
              </div>

              {/* Title */}
              <h1 className="mt-6 text-4xl font-bold tracking-tight text-gray-100 sm:text-5xl lg:text-6xl">
                AI Plugins,{" "}
                <span className="gradient-text">One Command</span>
              </h1>

              {/* Subtitle */}
              <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400">
                Discover and install MCP Servers to extend your AI assistant&apos;s capabilities.
                Connect Claude, ChatGPT, or any AI to databases, APIs, and tools instantly.
              </p>

              {/* Install command */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 font-mono text-sm">
                  <Terminal className="h-5 w-5 text-blue-400" />
                  <code className="text-gray-300">
                    curl -fsSL https://mcphub.dev/install | sh
                  </code>
                  <button
                    className="ml-2 rounded bg-gray-800 p-1.5 text-gray-400 hover:bg-gray-700 hover:text-gray-200 transition-colors"
                    title="Copy to clipboard"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>

                <Link
                  href="/docs/getting-started"
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 font-medium text-white hover:from-blue-600 hover:to-purple-700 transition-colors"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Stats */}
              <div className="mt-12 flex items-center justify-center gap-8 sm:gap-12">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-100">{totalServers}+</div>
                  <div className="text-sm text-gray-500">Servers</div>
                </div>
                <div className="h-8 w-px bg-gray-800" />
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-100">{formatStats(totalDownloads)}</div>
                  <div className="text-sm text-gray-500">Downloads</div>
                </div>
                <div className="h-8 w-px bg-gray-800" />
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-100">{totalUsers}+</div>
                  <div className="text-sm text-gray-500">Users</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-b border-gray-800 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-3">
              <FeatureCard
                icon={<Terminal className="h-6 w-6" />}
                title="One-Click Install"
                description="Install any MCP Server with a single command. Auto-configures for Claude Desktop, Cursor, and more."
              />
              <FeatureCard
                icon={<Shield className="h-6 w-6" />}
                title="Security First"
                description="Every server is scanned for vulnerabilities. Clear permission declarations before installation."
              />
              <FeatureCard
                icon={<Globe className="h-6 w-6" />}
                title="Cross-Platform"
                description="Works with any MCP-compatible AI client. One registry, universal access."
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-100">Categories</h2>
              <Link
                href="/categories"
                className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
              {categories.slice(0, 8).map((category) => (
                <Link
                  key={category.id}
                  href={`/browse?category=${category.slug}`}
                  className="group flex items-center gap-4 rounded-xl border border-gray-800 bg-gray-900/50 p-4 hover:border-gray-700 transition-colors"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-800 text-2xl">
                    {category.icon}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-100 group-hover:text-blue-400 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {category._count.servers} servers
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Servers */}
        <section className="border-t border-gray-800 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-100">Popular Servers</h2>
              <Link
                href="/browse"
                className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                Browse all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredServers.map((server) => (
                <ServerCard key={server.id} server={server} />
              ))}
            </div>

            {featuredServers.length === 0 && (
              <div className="mt-8 rounded-xl border border-dashed border-gray-800 p-12 text-center">
                <Package className="mx-auto h-12 w-12 text-gray-600" />
                <h3 className="mt-4 text-lg font-medium text-gray-300">No servers yet</h3>
                <p className="mt-2 text-gray-500">Be the first to publish an MCP Server!</p>
                <Link
                  href="/publish"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
                >
                  Publish Server
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-gray-800 bg-gradient-to-b from-gray-950 to-gray-900 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-gray-100">
              Ready to extend your AI?
            </h2>
            <p className="mt-4 text-lg text-gray-400">
              Install the MCP Hub CLI and start adding superpowers to your AI assistant.
            </p>
            <div className="mt-8">
              <Link
                href="/docs/getting-started"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-4 text-lg font-medium text-white hover:from-blue-600 hover:to-purple-700 transition-colors"
              >
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

/**
 * Feature card component
 */
function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-gray-100">{title}</h3>
      <p className="mt-2 text-gray-400">{description}</p>
    </div>
  );
}

/**
 * Format large numbers
 */
function formatStats(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}
