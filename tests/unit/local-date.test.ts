import { afterEach, describe, expect, it } from "vitest";

const originalTimezone = process.env.TZ;

afterEach(() => {
  if (originalTimezone === undefined) delete process.env.TZ;
  else process.env.TZ = originalTimezone;
});

describe("localCalendarDay", () => {
  it.each([
    ["Pacific/Kiritimati", "2026-11-27T16:30:00.000Z", "2026-11-28"],
    ["Pacific/Honolulu", "2026-11-28T06:30:00.000Z", "2026-11-27"],
  ])("uses the local calendar day in %s", async (timezone, instant, expected) => {
    process.env.TZ = timezone;
    const modulePath = "@/lib/local-date";
    const { localCalendarDay } = await import(modulePath);

    expect(localCalendarDay(new Date(instant))).toBe(expected);
  });
});
