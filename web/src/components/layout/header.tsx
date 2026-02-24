"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Search, Github, Terminal } from "lucide-react";

/**
 * Main navigation header component
 * Includes logo, nav links, search, and mobile menu
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-800 bg-gray-950/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <Terminal className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">
              <span className="gradient-text">MCP</span>
              <span className="text-gray-100"> Hub</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/browse"
              className="text-sm text-gray-400 hover:text-gray-100 transition-colors"
            >
              Browse
            </Link>
            <Link
              href="/categories"
              className="text-sm text-gray-400 hover:text-gray-100 transition-colors"
            >
              Categories
            </Link>
            <Link
              href="/docs"
              className="text-sm text-gray-400 hover:text-gray-100 transition-colors"
            >
              Docs
            </Link>
            <Link
              href="/publish"
              className="text-sm text-gray-400 hover:text-gray-100 transition-colors"
            >
              Publish
            </Link>
          </nav>

          {/* Search + Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search servers..."
                className="h-9 w-64 rounded-lg border border-gray-700 bg-gray-900 pl-10 pr-4 text-sm text-gray-100 placeholder:text-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-gray-700 bg-gray-800 px-1.5 text-xs text-gray-500">
                ⌘K
              </kbd>
            </div>

            {/* GitHub */}
            <a
              href="https://github.com/mcphub/mcphub"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-100 transition-colors"
            >
              <Github className="h-5 w-5" />
            </a>

            {/* Get Started */}
            <Link
              href="/docs/getting-started"
              className="h-9 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-4 text-sm font-medium text-white flex items-center hover:from-blue-600 hover:to-purple-700 transition-colors"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-gray-700 text-gray-400"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-800 bg-gray-950 px-4 py-4">
          <nav className="flex flex-col gap-3">
            <Link
              href="/browse"
              className="text-sm text-gray-400 hover:text-gray-100"
            >
              Browse
            </Link>
            <Link
              href="/categories"
              className="text-sm text-gray-400 hover:text-gray-100"
            >
              Categories
            </Link>
            <Link
              href="/docs"
              className="text-sm text-gray-400 hover:text-gray-100"
            >
              Docs
            </Link>
            <Link
              href="/publish"
              className="text-sm text-gray-400 hover:text-gray-100"
            >
              Publish
            </Link>
          </nav>
          <div className="mt-4 pt-4 border-t border-gray-800">
            <input
              type="text"
              placeholder="Search servers..."
              className="w-full h-10 rounded-lg border border-gray-700 bg-gray-900 px-4 text-sm text-gray-100 placeholder:text-gray-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </header>
  );
}
