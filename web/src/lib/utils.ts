/**
 * Utility functions for MCP Hub
 */

import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge Tailwind CSS classes with clsx
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format number with K/M suffix
 */
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
  }
  return num.toString()
}

/**
 * Format date to relative time
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
  return `${Math.floor(diffDays / 365)} years ago`
}

/**
 * Format date to short format (MMM DD, YYYY)
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

/**
 * Parse JSON safely with default value
 */
export function parseJsonArray(json: string | null | undefined): string[] {
  if (!json) return []
  try {
    const parsed = JSON.parse(json)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Generate install command for a server
 */
export function getInstallCommand(serverName: string): string {
  return `mcphub install ${serverName}`
}

/**
 * Get trust level badge color
 */
export function getTrustLevelColor(level: string): string {
  switch (level) {
    case 'official':
      return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    case 'verified':
      return 'bg-green-500/20 text-green-400 border-green-500/30'
    default:
      return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  }
}

/**
 * Get category icon
 */
export function getCategoryIcon(slug: string): string {
  const icons: Record<string, string> = {
    'cloud': '☁️',
    'filesystem': '📁',
    'database': '🗃️',
    'network': '🌐',
    'dev-tools': '🛠️',
    'smart-home': '🏠',
    'productivity': '📈',
    'creative': '🎨',
  }
  return icons[slug] || '📦'
}
