import { Suspense } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ServerCard } from "@/components/server/server-card";
import { SearchBar } from "@/components/browse/search-bar";
import { CategoryFilter } from "@/components/browse/category-filter";
import { SortSelect } from "@/components/browse/sort-select";
import { Pagination } from "@/components/browse/pagination";
import { Package, SlidersHorizontal } from "lucide-react";
import prisma from "@/lib/db";

// Force dynamic rendering for search params
export const dynamic = "force-dynamic";

// Items per page
const PAGE_SIZE = 12;

// Sort options
type SortOption = "popular" | "newest" | "rating" | "name";

interface BrowsePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: SortOption;
    page?: string;
  }>;
}

/**
 * Browse page - Server listing with search, filter, and sort
 */
export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const params = await searchParams;
  const query = params.q || "";
  const categorySlug = params.category || "";
  const sort: SortOption = (params.sort as SortOption) || "popular";
  const page = Math.max(1, parseInt(params.page || "1", 10));

  // Build where clause
  const where: any = { isPublished: true };
  
  if (query) {
    where.OR = [
      { name: { contains: query } },
      { displayName: { contains: query } },
      { description: { contains: query } },
    ];
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  // Build order by
  const orderBy = getOrderBy(sort);

  // Fetch servers with pagination
  const [servers, totalCount, categories] = await Promise.all([
    prisma.server.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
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
    }),
    prisma.server.count({ where }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { servers: true } },
      },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-100">Browse Servers</h1>
            <p className="mt-2 text-gray-400">
              Discover MCP Servers to extend your AI capabilities
            </p>
          </div>

          {/* Search + Filters */}
          <div className="mb-8 space-y-4">
            {/* Search Bar */}
            <SearchBar defaultValue={query} />

            {/* Filters Row */}
            <div className="flex flex-wrap items-center gap-4">
              <CategoryFilter
                categories={categories}
                selectedSlug={categorySlug}
              />
              <div className="flex-1" />
              <SortSelect value={sort} />
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              {totalCount === 0 ? (
                "No servers found"
              ) : (
                <>
                  Showing{" "}
                  <span className="font-medium text-gray-300">
                    {(page - 1) * PAGE_SIZE + 1}-
                    {Math.min(page * PAGE_SIZE, totalCount)}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium text-gray-300">
                    {totalCount}
                  </span>{" "}
                  servers
                </>
              )}
            </p>
          </div>

          {/* Server Grid */}
          {servers.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {servers.map((server) => (
                <ServerCard key={server.id} server={server} />
              ))}
            </div>
          ) : (
            <EmptyState query={query} categorySlug={categorySlug} />
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                baseUrl={buildBaseUrl(query, categorySlug, sort)}
              />
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

/**
 * Get Prisma orderBy from sort option
 */
function getOrderBy(sort: SortOption) {
  switch (sort) {
    case "newest":
      return { publishedAt: "desc" as const };
    case "rating":
      return { rating: "desc" as const };
    case "name":
      return { displayName: "asc" as const };
    case "popular":
    default:
      return { downloadCount: "desc" as const };
  }
}

/**
 * Build base URL for pagination
 */
function buildBaseUrl(query: string, category: string, sort: SortOption): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  if (sort !== "popular") params.set("sort", sort);
  const qs = params.toString();
  return `/browse${qs ? `?${qs}` : ""}`;
}

/**
 * Empty state component
 */
function EmptyState({
  query,
  categorySlug,
}: {
  query: string;
  categorySlug: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-gray-800 p-12 text-center">
      <Package className="mx-auto h-12 w-12 text-gray-600" />
      <h3 className="mt-4 text-lg font-medium text-gray-300">
        No servers found
      </h3>
      <p className="mt-2 text-gray-500">
        {query || categorySlug ? (
          <>Try adjusting your search or filters</>
        ) : (
          <>Be the first to publish an MCP Server!</>
        )}
      </p>
      {(query || categorySlug) && (
        <Link
          href="/browse"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700"
        >
          Clear filters
        </Link>
      )}
    </div>
  );
}
