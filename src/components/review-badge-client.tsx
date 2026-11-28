"use client";

import { useSyncExternalStore } from "react";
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
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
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
