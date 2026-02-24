"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
  _count: { servers: number };
}

interface CategoryFilterProps {
  categories: Category[];
  selectedSlug: string;
}

/**
 * Category filter pills component
 */
export function CategoryFilter({
  categories,
  selectedSlug,
}: CategoryFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Handle category selection
  const handleSelect = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (slug === selectedSlug) {
      // Deselect if already selected
      params.delete("category");
    } else {
      params.set("category", slug);
    }
    params.delete("page"); // Reset to page 1

    startTransition(() => {
      router.push(`/browse?${params.toString()}`);
    });
  };

  return (
    <div className="flex flex-wrap gap-2">
      {/* All category */}
      <button
        onClick={() => {
          const params = new URLSearchParams(searchParams.toString());
          params.delete("category");
          params.delete("page");
          startTransition(() => {
            router.push(`/browse?${params.toString()}`);
          });
        }}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
          !selectedSlug
            ? "bg-blue-500 text-white"
            : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-300"
        )}
      >
        All
      </button>

      {/* Category pills */}
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => handleSelect(category.slug)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
            selectedSlug === category.slug
              ? "bg-blue-500 text-white"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-300"
          )}
        >
          <span>{category.icon}</span>
          <span>{category.name}</span>
          <span className="ml-1 text-xs opacity-70">
            {category._count.servers}
          </span>
        </button>
      ))}
    </div>
  );
}
