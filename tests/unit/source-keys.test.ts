import type { ReactElement, ReactNode } from "react";
import { describe, expect, it } from "vitest";
import SourcesPage from "@/app/sources/page";

function childrenOf(element: ReactElement): ReactElement[] {
  return (element.props as { children: ReactNode[] }).children as ReactElement[];
}

describe("sources aggregate", () => {
  it("assigns stable unique keys to duplicate records in the real content", () => {
    const page = SourcesPage() as ReactElement;
    const register = childrenOf(page).find(
      (child) => (child.props as { "aria-labelledby"?: string })["aria-labelledby"] === "source-register",
    );
    expect(register).toBeDefined();
    const list = childrenOf(register!).find((child) => child.type === "ol");
    expect(list).toBeDefined();
    const records = (list!.props as { children: ReactElement[] }).children;
    const keys = records.map((record) => record.key);

    expect(records.length).toBeGreaterThan(30);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
