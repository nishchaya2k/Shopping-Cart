import React from "react";
import { IoIosStar, IoIosStarHalf, IoIosStarOutline } from "react-icons/io";
import { joinClassNames } from "../../utils/joinClassNames";
import { formatCompact } from "../../utils/formatters";

/**
 * Renders 5 stars (full / half / outline) plus an optional review count.
 *
 * Props:
 * - stars: 0..5
 * - reviews: number
 * - size: "sm" | "md"
 * - showCount: boolean
 */
const SIZE = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
};

const RatingStars = ({
  stars = 0,
  reviews,
  size = "sm",
  showCount = true,
  className,
}) => {
  const safeStars = Math.max(0, Math.min(5, Number(stars) || 0));
  return (
    <div
      className={joinClassNames(
        "inline-flex items-center gap-1.5 text-ink-600",
        className,
      )}
      role="img"
      aria-label={`Rated ${safeStars.toFixed(1)} out of 5${
        reviews ? `, ${reviews} reviews` : ""
      }`}
    >
      <span className="inline-flex items-center gap-px text-accent-500">
        {Array.from({ length: 5 }, (_, index) => {
          const value = index + 1;
          if (safeStars >= value) {
            return <IoIosStar key={index} className={SIZE[size]} />;
          }
          if (safeStars >= value - 0.5) {
            return <IoIosStarHalf key={index} className={SIZE[size]} />;
          }
          return (
            <IoIosStarOutline
              key={index}
              className={joinClassNames(SIZE[size], "text-ink-300")}
            />
          );
        })}
      </span>
      <span className="text-xs font-medium tabular-nums text-ink-600">
        {safeStars.toFixed(1)}
      </span>
      {showCount && typeof reviews === "number" && (
        <span className="text-xs tabular-nums text-ink-400">
          ({formatCompact(reviews)})
        </span>
      )}
    </div>
  );
};

export default RatingStars;
