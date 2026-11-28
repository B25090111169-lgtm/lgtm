import { localCalendarDay } from "@/lib/local-date";
import { getReviewState } from "@/lib/review";
import type { Entry } from "@/lib/types";
import { ReviewBadgeClient } from "./review-badge-client";

interface ReviewBadgeProps {
  entry: Entry;
  showDate?: boolean;
}

export function ReviewBadge({ entry, showDate = true }: ReviewBadgeProps) {
  const buildToday = localCalendarDay();
  return (
    <ReviewBadgeClient
      entry={entry}
      initialState={getReviewState(entry, buildToday)}
      showDate={showDate}
    />
  );
}
