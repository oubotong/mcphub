import {
  Download,
  Star,
  Calendar,
  Clock,
  Scale,
  TrendingUp,
} from "lucide-react";
import { formatNumber, formatDate, formatRelativeTime } from "@/lib/utils";

interface ServerStatsProps {
  version: string;
  downloadCount: number;
  weeklyDownloads: number;
  rating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
  license: string;
}

/**
 * Server stats card component
 */
export function ServerStats({
  version,
  downloadCount,
  weeklyDownloads,
  rating,
  reviewCount,
  createdAt,
  updatedAt,
  license,
}: ServerStatsProps) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
      <h3 className="text-sm font-medium text-gray-400 mb-4">Stats</h3>

      <dl className="space-y-4">
        {/* Version */}
        <div className="flex items-center justify-between">
          <dt className="text-sm text-gray-500">Version</dt>
          <dd className="font-mono text-sm text-gray-200">v{version}</dd>
        </div>

        {/* Total Downloads */}
        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-sm text-gray-500">
            <Download className="h-4 w-4" />
            Downloads
          </dt>
          <dd className="text-sm font-medium text-gray-200">
            {formatNumber(downloadCount)}
          </dd>
        </div>

        {/* Weekly Downloads */}
        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-sm text-gray-500">
            <TrendingUp className="h-4 w-4" />
            This week
          </dt>
          <dd className="text-sm text-gray-200">
            {formatNumber(weeklyDownloads)}
          </dd>
        </div>

        {/* Rating */}
        {reviewCount > 0 && (
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-1.5 text-sm text-gray-500">
              <Star className="h-4 w-4" />
              Rating
            </dt>
            <dd className="flex items-center gap-1 text-sm text-gray-200">
              <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
              {rating.toFixed(1)}
              <span className="text-gray-500">({reviewCount})</span>
            </dd>
          </div>
        )}

        {/* License */}
        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-sm text-gray-500">
            <Scale className="h-4 w-4" />
            License
          </dt>
          <dd className="text-sm text-gray-200">{license}</dd>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 pt-4">
          {/* Published */}
          <div className="flex items-center justify-between mb-3">
            <dt className="flex items-center gap-1.5 text-sm text-gray-500">
              <Calendar className="h-4 w-4" />
              Published
            </dt>
            <dd className="text-sm text-gray-400">{formatDate(createdAt)}</dd>
          </div>

          {/* Updated */}
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-1.5 text-sm text-gray-500">
              <Clock className="h-4 w-4" />
              Updated
            </dt>
            <dd className="text-sm text-gray-400">
              {formatRelativeTime(updatedAt)}
            </dd>
          </div>
        </div>
      </dl>
    </div>
  );
}
