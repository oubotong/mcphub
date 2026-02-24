"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}

/**
 * Pagination component with page numbers and navigation
 */
export function Pagination({
  currentPage,
  totalPages,
  baseUrl,
}: PaginationProps) {
  // Generate page numbers to show
  const pages = generatePageNumbers(currentPage, totalPages);

  // Build URL for a page
  const getPageUrl = (page: number) => {
    if (page === 1) return baseUrl;
    const separator = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${separator}page=${page}`;
  };

  return (
    <nav className="flex items-center justify-center gap-1">
      {/* Previous button */}
      <PaginationLink
        href={currentPage > 1 ? getPageUrl(currentPage - 1) : "#"}
        disabled={currentPage <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </PaginationLink>

      {/* Page numbers */}
      {pages.map((page, index) => {
        if (page === "...") {
          return (
            <span
              key={`ellipsis-${index}`}
              className="px-3 py-2 text-gray-500"
            >
              ...
            </span>
          );
        }

        return (
          <PaginationLink
            key={page}
            href={getPageUrl(page)}
            isActive={page === currentPage}
          >
            {page}
          </PaginationLink>
        );
      })}

      {/* Next button */}
      <PaginationLink
        href={currentPage < totalPages ? getPageUrl(currentPage + 1) : "#"}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </PaginationLink>
    </nav>
  );
}

/**
 * Individual pagination link
 */
function PaginationLink({
  href,
  disabled,
  isActive,
  children,
  ...props
}: {
  href: string;
  disabled?: boolean;
  isActive?: boolean;
  children: React.ReactNode;
  [key: string]: any;
}) {
  if (disabled) {
    return (
      <span
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 cursor-not-allowed"
        {...props}
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors",
        isActive
          ? "bg-blue-500 text-white"
          : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
      )}
      {...props}
    >
      {children}
    </Link>
  );
}

/**
 * Generate page numbers with ellipsis
 */
function generatePageNumbers(
  current: number,
  total: number
): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [];

  // Always show first page
  pages.push(1);

  if (current > 3) {
    pages.push("...");
  }

  // Pages around current
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) {
    pages.push("...");
  }

  // Always show last page
  if (total > 1) {
    pages.push(total);
  }

  return pages;
}
