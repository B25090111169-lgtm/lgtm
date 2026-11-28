import { describe, expect, it } from "vitest";
import { getReviewState } from "@/lib/review";
import type { Entry } from "@/lib/types";

const base = { lastVerified: "2026-01-01", reviewCycleDays: 90 } as Entry;

describe("getReviewState", () => {
  it("keeps a published entry current before its review date", () => {
    expect(getReviewState({ ...base, status: "published" }, "2026-03-31")).toBe("current");
  });
  it("marks a published entry due on its review date", () => {
    expect(getReviewState({ ...base, status: "published" }, "2026-04-01")).toBe("due");
  });
  it("keeps expired and draft states explicit", () => {
    expect(getReviewState({ ...base, status: "expired" }, "2026-01-02")).toBe("expired");
    expect(getReviewState({ ...base, status: "draft" }, "2026-01-02")).toBe("draft");
  });
  it("rejects invalid calendar dates instead of normalizing them", () => {
    expect(() => getReviewState({ ...base, status: "published" }, "2026-02-31")).toThrow(
      "Invalid date: 2026-02-31",
    );
    expect(() =>
      getReviewState({ ...base, lastVerified: "2026-02-31", status: "published" }, "2026-03-01"),
    ).toThrow("Invalid date: 2026-02-31");
  });
});
