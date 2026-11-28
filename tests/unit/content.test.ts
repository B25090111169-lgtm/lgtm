import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  categorySchema,
  changeLogSchema,
  entrySchema,
  pathSchema,
  providerSchema,
  sourceSchema,
} from "@/lib/schemas";
import type { Category, ChangeLog, Entry, Path, Provider } from "@/lib/types";

function makeEntry(overrides: Partial<Entry> = {}): Entry {
  return {
    slug: "example-entry",
    title: "Example entry",
    categoryId: "category-1",
    countries: ["CN"],
    industries: ["technology"],
    audience: ["founders"],
    summary: "A complete test fixture.",
    bodyMd: "## Details",
    scope: "Test scope",
    steps: [{ order: 1, title: "First", detail: "Do the first step." }],
    cost: null,
    duration: "1 day",
    pitfalls: [],
    effectiveFrom: null,
    lastVerified: "2026-01-01",
    reviewCycleDays: 90,
    status: "published",
    sources: [
      {
        entryId: "example-entry",
        publisher: "Example publisher",
        title: "Primary source",
        url: "https://example.com/source",
        publishedAt: "2025-12-31",
        quote: "Quoted evidence.",
      },
    ],
    relatedIds: [],
    ...overrides,
  };
}

const category: Category = {
  id: "category-1",
  slug: "category-one",
  name: "Category one",
  parentId: null,
  order: 1,
};
const learningPath: Path = {
  slug: "example-path",
  title: "Example path",
  summary: "A path summary.",
  steps: [{ order: 1, entryId: "example-entry", note: "Start here." }],
};
const provider: Provider = {
  id: "provider-1",
  name: "Provider",
  type: "consultant",
  countries: ["CN"],
  services: ["advice"],
  pricingModel: "fixed",
  website: "https://example.com",
  verifiedAt: "2026-01-01",
  isSponsor: false,
};
const changeLog: ChangeLog = {
  date: "2026-01-02",
  entryId: "example-entry",
  changeType: "verified",
  before: null,
  after: "Verified against the primary source.",
  editor: "Editor",
};

describe("content schemas", () => {
  it("accepts a complete valid entry and all other valid models", () => {
    expect(entrySchema.safeParse(makeEntry()).success).toBe(true);
    expect(sourceSchema.safeParse(makeEntry().sources[0]).success).toBe(true);
    expect(categorySchema.safeParse(category).success).toBe(true);
    expect(pathSchema.safeParse(learningPath).success).toBe(true);
    expect(providerSchema.safeParse(provider).success).toBe(true);
    expect(changeLogSchema.safeParse(changeLog).success).toBe(true);
  });

  it("rejects a source whose entryId does not match its entry", () => {
    const entry = makeEntry();
    entry.sources[0].entryId = "another-entry";
    expect(entrySchema.safeParse(entry).success).toBe(false);
  });

  it("rejects non-HTTPS source and provider URLs", () => {
    const entry = makeEntry();
    entry.sources[0].url = "http://example.com/source";
    expect(entrySchema.safeParse(entry).success).toBe(false);
    expect(providerSchema.safeParse({ ...provider, website: "http://example.com" }).success).toBe(
      false,
    );
  });

  it.each(["2026-02-31", "2025-02-29", "2026-13-01", "2026-01-32", "2026-1-01"])(
    "rejects invalid or non-ISO calendar date %s",
    (date) => {
      expect(entrySchema.safeParse(makeEntry({ lastVerified: date })).success).toBe(false);
      expect(providerSchema.safeParse({ ...provider, verifiedAt: date }).success).toBe(false);
      expect(changeLogSchema.safeParse({ ...changeLog, date }).success).toBe(false);
    },
  );

  it("accepts a real leap day", () => {
    expect(entrySchema.safeParse(makeEntry({ lastVerified: "2028-02-29" })).success).toBe(true);
  });

  it("rejects an entry without sources", () => {
    expect(entrySchema.safeParse(makeEntry({ sources: [] })).success).toBe(false);
  });

  it("enforces required collections, slugs, numbers, and enums", () => {
    expect(entrySchema.safeParse(makeEntry({ slug: "Invalid Slug" })).success).toBe(false);
    expect(entrySchema.safeParse(makeEntry({ countries: [] })).success).toBe(false);
    expect(entrySchema.safeParse(makeEntry({ industries: [] })).success).toBe(false);
    expect(entrySchema.safeParse(makeEntry({ audience: [] })).success).toBe(false);
    expect(entrySchema.safeParse(makeEntry({ reviewCycleDays: 0 })).success).toBe(false);
    expect(categorySchema.safeParse({ ...category, order: 1.5 }).success).toBe(false);
    expect(pathSchema.safeParse({ ...learningPath, steps: [] }).success).toBe(false);
    expect(providerSchema.safeParse({ ...provider, countries: [] }).success).toBe(false);
    expect(providerSchema.safeParse({ ...provider, services: [] }).success).toBe(false);
    expect(changeLogSchema.safeParse({ ...changeLog, changeType: "deleted" }).success).toBe(false);
  });

  it.each([
    ["entry", entrySchema, makeEntry()],
    ["source", sourceSchema, makeEntry().sources[0]],
    ["category", categorySchema, category],
    ["path", pathSchema, learningPath],
    ["provider", providerSchema, provider],
    ["change log", changeLogSchema, changeLog],
  ])("rejects unknown top-level properties on %s", (_name, schema, value) => {
    const result = schema.safeParse({ ...value, unexpected: "not allowed" });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([expect.objectContaining({ code: "unrecognized_keys" })]),
      );
    }
  });

  it.each([
    [
      "entry step",
      entrySchema,
      { ...makeEntry(), steps: [{ ...makeEntry().steps[0], unexpected: true }] },
    ],
    [
      "entry source",
      entrySchema,
      { ...makeEntry(), sources: [{ ...makeEntry().sources[0], unexpected: true }] },
    ],
    [
      "path step",
      pathSchema,
      { ...learningPath, steps: [{ ...learningPath.steps[0], unexpected: true }] },
    ],
  ])("rejects unknown nested properties on %s", (_name, schema, value) => {
    const result = schema.safeParse(value);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([expect.objectContaining({ code: "unrecognized_keys" })]),
      );
    }
  });
});

const originalCwd = process.cwd();
let fixtureRoot: string | undefined;

function writeReaderFixture(): void {
  fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "content-readers-"));
  fs.mkdirSync(path.join(fixtureRoot, "content", "entries"), { recursive: true });
  const entries = [
    makeEntry({ slug: "z-last", sources: [{ ...makeEntry().sources[0], entryId: "z-last" }] }),
    makeEntry({
      slug: "a-expired",
      status: "expired",
      sources: [{ ...makeEntry().sources[0], entryId: "a-expired" }],
    }),
    makeEntry({
      slug: "m-draft",
      status: "draft",
      sources: [{ ...makeEntry().sources[0], entryId: "m-draft" }],
    }),
  ];
  for (const entry of entries) {
    fs.writeFileSync(
      path.join(fixtureRoot, "content", "entries", `${entry.slug}.json`),
      JSON.stringify(entry),
    );
  }
  fs.writeFileSync(
    path.join(fixtureRoot, "content", "categories.json"),
    JSON.stringify([{ ...category, id: "later", order: 2 }, category]),
  );
  fs.writeFileSync(path.join(fixtureRoot, "content", "paths.json"), JSON.stringify([learningPath]));
  fs.writeFileSync(path.join(fixtureRoot, "content", "providers.json"), JSON.stringify([provider]));
  fs.writeFileSync(
    path.join(fixtureRoot, "content", "changelogs.json"),
    JSON.stringify([changeLog, { ...changeLog, date: "2026-02-01" }]),
  );
  process.chdir(fixtureRoot);
  vi.resetModules();
}

afterEach(() => {
  process.chdir(originalCwd);
  if (fixtureRoot) fs.rmSync(fixtureRoot, { recursive: true, force: true });
  fixtureRoot = undefined;
  vi.resetModules();
});

describe("content readers", () => {
  it("parses, filters, finds, and sorts build-time content", async () => {
    writeReaderFixture();
    const content = await import("@/lib/content");

    expect(content.getAllEntries().map((entry) => entry.slug)).toEqual([
      "a-expired",
      "m-draft",
      "z-last",
    ]);
    expect(content.getPublishedEntries().map((entry) => entry.slug)).toEqual([
      "a-expired",
      "z-last",
    ]);
    expect(content.getEntry("z-last")?.title).toBe("Example entry");
    expect(content.getEntry("m-draft")).toBeUndefined();
    expect(content.getCategories().map((item) => item.id)).toEqual(["category-1", "later"]);
    expect(content.getPaths()).toEqual([learningPath]);
    expect(content.getProviders()).toEqual([provider]);
    expect(content.getChangeLogs().map((item) => item.date)).toEqual(["2026-02-01", "2026-01-02"]);
  });

  it("caches parsed collection results", async () => {
    writeReaderFixture();
    const content = await import("@/lib/content");
    const first = content.getCategories();
    fs.writeFileSync(path.join(fixtureRoot!, "content", "categories.json"), "[]");

    expect(content.getCategories()).toBe(first);
    expect(content.getCategories()).toHaveLength(2);
  });
});


function writeValidatorJson(relativePath: string, value: unknown): void {
  const file = path.join(fixtureRoot!, "content", relativePath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
}

function runValidator() {
  return spawnSync(
    path.join(originalCwd, "node_modules", ".bin", "tsx"),
    [path.join(originalCwd, "scripts", "validate-content.ts")],
    { cwd: fixtureRoot, encoding: "utf8" },
  );
}

describe("content validator", () => {
  it("reports schema relationships, non-contiguous steps, and the public-entry count", () => {
    fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "content-validator-invalid-"));
    const entry = makeEntry({
      categoryId: "missing-category",
      relatedIds: ["missing-entry"],
      steps: [
        { order: 1, title: "First", detail: "One" },
        { order: 3, title: "Third", detail: "Three" },
      ],
    });
    writeValidatorJson("entries/example-entry.json", entry);
    writeValidatorJson("categories.json", [category]);
    writeValidatorJson("paths.json", [
      {
        ...learningPath,
        steps: [{ order: 2, entryId: "missing-path-entry", note: "Broken" }],
      },
    ]);
    writeValidatorJson("providers.json", []);
    writeValidatorJson("changelogs.json", [{ ...changeLog, entryId: "missing-changelog-entry" }]);

    const result = runValidator();
    const output = `${result.stdout}${result.stderr}`;
    expect(result.status).toBe(1);
    expect(output).toContain(
      'entries/example-entry.json: categoryId: Unknown categoryId "missing-category"',
    );
    expect(output).toContain(
      'entries/example-entry.json: relatedIds.0: Unknown entry slug "missing-entry"',
    );
    expect(output).toContain(
      "entries/example-entry.json: steps.1.order: Expected order 2, received 3",
    );
    expect(output).toContain(
      'paths.json: 0.steps.0.entryId: Unknown entry slug "missing-path-entry"',
    );
    expect(output).toContain("paths.json: 0.steps.0.order: Expected order 1, received 2");
    expect(output).toContain(
      'changelogs.json: 0.entryId: Unknown entry slug "missing-changelog-entry"',
    );
    expect(output).toContain("entries: public: Expected exactly 6 public entries, found 1");
  });

  it("accepts six public entries with valid relationships and ignores drafts in the count", () => {
    fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "content-validator-valid-"));
    const entries = Array.from({ length: 7 }, (_, index) => {
      const slug = `entry-${index + 1}`;
      return makeEntry({
        slug,
        status: index === 6 ? "draft" : index === 5 ? "expired" : "published",
        relatedIds: index === 0 ? [] : ["entry-1"],
        steps: [
          { order: 1, title: "First", detail: "One" },
          { order: 2, title: "Second", detail: "Two" },
        ],
        sources: [{ ...makeEntry().sources[0], entryId: slug }],
      });
    });
    for (const entry of entries) writeValidatorJson(`entries/${entry.slug}.json`, entry);
    writeValidatorJson(
      "categories.json",
      Array.from({ length: 12 }, (_, index) => ({
        ...category,
        id: `category-${index + 1}`,
        slug: `category-${index + 1}`,
        order: index + 1,
      })),
    );
    writeValidatorJson(
      "paths.json",
      Array.from({ length: 3 }, (_, index) => ({
        ...learningPath,
        slug: `example-path-${index + 1}`,
        steps: [
          { order: 1, entryId: "entry-1", note: "One" },
          { order: 2, entryId: "entry-2", note: "Two" },
        ],
      })),
    );
    writeValidatorJson("providers.json", [provider]);
    writeValidatorJson("changelogs.json", [{ ...changeLog, entryId: "entry-1" }]);

    const result = runValidator();
    const output = `${result.stdout}${result.stderr}`;
    expect(result.status, output).toBe(0);
    expect(output.trim()).toBe("Content valid: 6 published entries, 12 categories, 3 paths");
  });

  it("rejects public relationships and changelog records that target draft entries", () => {
    fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "content-validator-draft-targets-"));
    const publicEntry = makeEntry({
      slug: "public-entry",
      relatedIds: ["draft-entry"],
      sources: [{ ...makeEntry().sources[0], entryId: "public-entry" }],
    });
    const draftEntry = makeEntry({
      slug: "draft-entry",
      status: "draft",
      sources: [{ ...makeEntry().sources[0], entryId: "draft-entry" }],
    });
    writeValidatorJson("entries/public-entry.json", publicEntry);
    writeValidatorJson("entries/draft-entry.json", draftEntry);
    writeValidatorJson("categories.json", [category]);
    writeValidatorJson("paths.json", [
      { ...learningPath, steps: [{ order: 1, entryId: "draft-entry", note: "Draft target" }] },
    ]);
    writeValidatorJson("providers.json", []);
    writeValidatorJson("changelogs.json", [
      { ...changeLog, entryId: "draft-entry", after: "Draft change must stay private" },
    ]);

    const result = runValidator();
    const output = `${result.stdout}${result.stderr}`;
    expect(result.status).toBe(1);
    expect(output).toContain(
      'entries/public-entry.json: relatedIds.0: Draft entry slug "draft-entry" is not a public target',
    );
    expect(output).toContain(
      'paths.json: 0.steps.0.entryId: Draft entry slug "draft-entry" is not a public target',
    );
    expect(output).toContain(
      'changelogs.json: 0.entryId: Draft entry slug "draft-entry" is not a public target',
    );
  });

  it("rejects duplicate entry, category, path, and provider identifiers", () => {
    fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "content-validator-uniqueness-"));
    const entries = Array.from({ length: 6 }, (_, index) => {
      const slug = index < 2 ? "duplicate-entry" : `entry-${index + 1}`;
      return makeEntry({
        slug,
        relatedIds: [],
        sources: [{ ...makeEntry().sources[0], entryId: slug }],
      });
    });
    entries.forEach((entry, index) =>
      writeValidatorJson(`entries/entry-${index + 1}.json`, entry),
    );
    writeValidatorJson("categories.json", [category, category]);
    writeValidatorJson(
      "paths.json",
      Array.from({ length: 2 }, () => ({
        ...learningPath,
        steps: [{ order: 1, entryId: "duplicate-entry", note: "Duplicate path target" }],
      })),
    );
    writeValidatorJson("providers.json", [provider, provider]);
    writeValidatorJson("changelogs.json", []);

    const result = runValidator();
    const output = `${result.stdout}${result.stderr}`;
    expect(result.status).toBe(1);
    expect(output).toContain(
      'entries/entry-2.json: slug: Duplicate entry slug "duplicate-entry"',
    );
    expect(output).toContain('categories.json: 1.id: Duplicate category ID "category-1"');
    expect(output).toContain('categories.json: 1.slug: Duplicate category slug "category-one"');
    expect(output).toContain('paths.json: 1.slug: Duplicate path slug "example-path"');
    expect(output).toContain('providers.json: 1.id: Duplicate provider ID "provider-1"');
  });

  it("runs the shared validator before both Next.js build commands", () => {
    const packageJson = JSON.parse(
      fs.readFileSync(path.join(originalCwd, "package.json"), "utf8"),
    ) as { scripts: Record<string, string> };
    expect(packageJson.scripts.build).toMatch(/^npm run validate:content && next build/);
    expect(packageJson.scripts["index:dev"]).toMatch(/^npm run validate:content && next build/);
  });
});
