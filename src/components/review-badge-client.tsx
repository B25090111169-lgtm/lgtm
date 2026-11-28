"use client";

import { useSyncExternalStore } from "react";
import { localCalendarDay } from "@/lib/local-date";
import { getReviewState } from "@/lib/review";
import type { Entry } from "@/lib/types";

type ReviewState = ReturnType<typeof getReviewState>;

interface ReviewBadgeClientProps {
  entry: Entry;
  initialState: ReviewState;
  showDate: boolean;
}

const labels: Record<ReviewState, string> = {
  current: "已核验",
  due: "待复核",
  expired: "已失效",
  draft: "待复核",
};

function subscribe() {
  return () => {};
}

function browserToday(): string {
  return localCalendarDay();
}

export function ReviewBadgeClient({ entry, initialState, showDate }: ReviewBadgeClientProps) {
  const state = useSyncExternalStore(
    subscribe,
    () => getReviewState(entry, browserToday()),
    () => initialState,
  );

  return (
    <span className={`review-badge review-badge--${state}`}>
      <span className="review-badge__status">{labels[state]}</span>
      {showDate ? (
        <time className="review-badge__date" dateTime={entry.lastVerified}>
          核验日期 {entry.lastVerified}
        </time>
      ) : null}
    </span>
  );
}
