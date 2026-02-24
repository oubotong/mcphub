"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { ArrowUpDown, TrendingUp, Clock, Star, SortAsc } from "lucide-react";

type SortOption = "popular" | "newest" | "rating" | "name";

interface SortSelectProps {
  value: SortOption;
}

const SORT_OPTIONS: { value: SortOption; label: string; icon: React.ReactNode }[] = [
  { value: "popular", label: "Most Popular", icon: <TrendingUp className="h-4 w-4" /> },
  { value: "newest", label: "Newest", icon: <Clock className="h-4 w-4" /> },
  { value: "rating", label: "Highest Rated", icon: <Star className="h-4 w-4" /> },
  { value: "name", label: "A-Z", icon: <SortAsc className="h-4 w-4" /> },
];

/**
 * Sort dropdown component
 */
export function SortSelect({ value }: SortSelectProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    const newSort = e.target.value as SortOption;

    if (newSort === "popular") {
      params.delete("sort");
    } else {
      params.set("sort", newSort);
    }
    params.delete("page"); // Reset to page 1

    startTransition(() => {
      router.push(`/browse?${params.toString()}`);
    });
  };

  return (
    <div className="flex items-center gap-2">
      <ArrowUpDown className="h-4 w-4 text-gray-500" />
      <select
        value={value}
        onChange={handleChange}
        className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-1.5 text-sm text-gray-300 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
