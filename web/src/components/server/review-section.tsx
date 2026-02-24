import { Star, MessageCircle } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  title: string | null;
  content: string | null;
  createdAt: Date;
  user: {
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
}

interface ReviewSectionProps {
  reviews: Review[];
  rating: number;
  reviewCount: number;
}

/**
 * Review section component
 */
export function ReviewSection({
  reviews,
  rating,
  reviewCount,
}: ReviewSectionProps) {
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-100">Reviews</h2>
        {reviewCount > 0 && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
            <span className="font-medium text-gray-200">
              {rating.toFixed(1)}
            </span>
            <span>({reviewCount} reviews)</span>
          </div>
        )}
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
          {reviewCount > reviews.length && (
            <button className="w-full rounded-lg border border-gray-800 py-3 text-sm text-gray-400 hover:bg-gray-900 hover:text-gray-300 transition-colors">
              View all {reviewCount} reviews
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-800 p-8 text-center">
          <MessageCircle className="mx-auto h-8 w-8 text-gray-600" />
          <p className="mt-2 text-gray-500">No reviews yet</p>
          <p className="mt-1 text-sm text-gray-600">
            Be the first to share your experience
          </p>
        </div>
      )}
    </section>
  );
}

/**
 * Individual review card
 */
function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-4">
      <div className="flex items-start justify-between gap-3">
        {/* Author */}
        <div className="flex items-center gap-3">
          {review.user.avatarUrl ? (
            <img
              src={review.user.avatarUrl}
              alt={review.user.displayName || review.user.username}
              className="h-8 w-8 rounded-full"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-400">
              {(review.user.displayName || review.user.username)[0].toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-gray-200">
              {review.user.displayName || review.user.username}
            </p>
            <p className="text-xs text-gray-500">
              {formatRelativeTime(review.createdAt)}
            </p>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${
                i < review.rating
                  ? "fill-yellow-500 text-yellow-500"
                  : "text-gray-700"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      {(review.title || review.content) && (
        <div className="mt-3">
          {review.title && (
            <p className="font-medium text-gray-200">{review.title}</p>
          )}
          {review.content && (
            <p className="mt-1 text-sm text-gray-400">{review.content}</p>
          )}
        </div>
      )}
    </div>
  );
}
