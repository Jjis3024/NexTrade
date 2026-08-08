import { Star, StarHalf } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  size?: number;
  showText?: boolean;
}

export default function RatingStars({ rating, size = 16, showText = false }: RatingStarsProps) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.4 && rating % 1 <= 0.8;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center text-amber-400">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} size={size} fill="currentColor" className="stroke-amber-400" />
        ))}
        {hasHalfStar && <StarHalf size={size} fill="currentColor" className="stroke-amber-400" />}
        {[...Array(Math.max(0, emptyStars))].map((_, i) => (
          <Star key={`empty-${i}`} size={size} className="text-gray-300 fill-gray-100" />
        ))}
      </div>
      {showText && (
        <span className="text-xs font-semibold text-gray-600 ml-1">
          {rating > 0 ? rating.toFixed(1) : "No ratings yet"}
        </span>
      )}
    </div>
  );
}
