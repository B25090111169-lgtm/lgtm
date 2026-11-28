import { getReviewState } from "@/lib/review";
import type { Entry } from "@/lib/types";
import { ReviewBadgeClient } from "./review-badge-client";

interface ReviewBadgeProps {
  entry: Entry;
}

export function ReviewBadge({ entry }: ReviewBadgeProps) {
  const buildToday = new Date().toISOString().slice(0, 10);
  return (
    <ReviewBadgeClient
      entry={entry}
      initialState={getReviewState(entry, buildToday)}
    />
  );
}
