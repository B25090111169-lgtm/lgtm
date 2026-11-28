import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
  categorySchema,
  changeLogSchema,
  entrySchema,
  pathSchema,
  providerSchema,
} from "../src/lib/schemas";
import type { Category, ChangeLog, Entry, Path } from "../src/lib/types";

const root = path.join(process.cwd(), "content");
const errors: string[] = [];

function addError(file: string, fieldPath: string, reason: string): void {
  errors.push(`${file}: ${fieldPath || "(root)"}: ${reason}`);
}

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(root, file), "utf8")) as unknown;
}

function parseValue<T>(file: string, value: unknown, schema: z.ZodType<T>): T | undefined {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  for (const issue of result.error.issues) {
    addError(file, issue.path.map(String).join("."), issue.message);
  }
  return undefined;
}

function readCollection<T>(file: string, schema: z.ZodType<T>): T | undefined {
  try {
    return parseValue(file, readJson(file), schema);
  } catch (error) {
    addError(file, "(root)", error instanceof Error ? error.message : String(error));
    return undefined;
  }
}

function validateSteps(
  file: string,
  steps: { order: number }[],
  fieldPath = "steps",
): void {
  for (const [index, step] of steps.entries()) {
    const expected = index + 1;
    if (step.order !== expected) {
      addError(file, `${fieldPath}.${index}.order`, `Expected order ${expected}, received ${step.order}`);
    }
  }
}

const entryFiles = fs
  .readdirSync(path.join(root, "entries"))
  .filter((file) => file.endsWith(".json"))
  .sort();
const entries: { file: string; value: Entry }[] = [];
for (const file of entryFiles) {
  const relativePath = `entries/${file}`;
  const entry = readCollection(relativePath, entrySchema);
  if (entry) entries.push({ file: relativePath, value: entry });
}

const categories = readCollection("categories.json", categorySchema.array()) ?? [];
const paths = readCollection("paths.json", pathSchema.array()) ?? [];
const providers = readCollection("providers.json", providerSchema.array()) ?? [];
const changeLogs = readCollection("changelogs.json", changeLogSchema.array()) ?? [];

const entrySlugs = new Set(entries.map(({ value }) => value.slug));
const publicEntries = entries.filter(({ value }) => value.status !== "draft");
const publicEntrySlugs = new Set(publicEntries.map(({ value }) => value.slug));
const categoryIds = new Set(categories.map((category: Category) => category.id));

function validateUnique<T>(
  file: string,
  values: T[],
  fieldPath: string,
  select: (value: T) => string,
  label: string,
): void {
  const seen = new Set<string>();
  for (const [index, value] of values.entries()) {
    const identifier = select(value);
    if (seen.has(identifier)) addError(file, `${index}.${fieldPath}`, `Duplicate ${label} "${identifier}"`);
    else seen.add(identifier);
  }
}

const seenEntrySlugs = new Set<string>();
for (const { file, value: entry } of entries) {
  if (seenEntrySlugs.has(entry.slug)) {
    addError(file, "slug", `Duplicate entry slug "${entry.slug}"`);
  } else {
    seenEntrySlugs.add(entry.slug);
  }
  if (!categoryIds.has(entry.categoryId)) {
    addError(file, "categoryId", `Unknown categoryId "${entry.categoryId}"`);
  }
  for (const [index, relatedId] of entry.relatedIds.entries()) {
    if (!entrySlugs.has(relatedId)) {
      addError(file, `relatedIds.${index}`, `Unknown entry slug "${relatedId}"`);
    } else if (entry.status !== "draft" && !publicEntrySlugs.has(relatedId)) {
      addError(
        file,
        `relatedIds.${index}`,
        `Draft entry slug "${relatedId}" is not a public target`,
      );
    }
  }
  validateSteps(file, entry.steps);
}
validateUnique("categories.json", categories, "id", (category: Category) => category.id, "category ID");
validateUnique(
  "categories.json",
  categories,
  "slug",
  (category: Category) => category.slug,
  "category slug",
);
validateUnique("paths.json", paths, "slug", (learningPath: Path) => learningPath.slug, "path slug");
validateUnique("providers.json", providers, "id", (provider) => provider.id, "provider ID");

const pathsFile = "paths.json";
for (const [index, learningPath] of (paths as Path[]).entries()) {
  for (const [stepIndex, step] of learningPath.steps.entries()) {
    if (!entrySlugs.has(step.entryId)) {
      addError(pathsFile, `${index}.steps.${stepIndex}.entryId`, `Unknown entry slug "${step.entryId}"`);
    } else if (!publicEntrySlugs.has(step.entryId)) {
      addError(
        pathsFile,
        `${index}.steps.${stepIndex}.entryId`,
        `Draft entry slug "${step.entryId}" is not a public target`,
      );
    }
  }
  validateSteps(pathsFile, learningPath.steps, `${index}.steps`);
}

for (const [index, changeLog] of (changeLogs as ChangeLog[]).entries()) {
  if (!entrySlugs.has(changeLog.entryId)) {
    addError("changelogs.json", `${index}.entryId`, `Unknown entry slug "${changeLog.entryId}"`);
  } else if (!publicEntrySlugs.has(changeLog.entryId)) {
    addError(
      "changelogs.json",
      `${index}.entryId`,
      `Draft entry slug "${changeLog.entryId}" is not a public target`,
    );
  }
}

if (publicEntries.length !== 6) {
  addError("entries", "public", `Expected exactly 6 public entries, found ${publicEntries.length}`);
}

if (errors.length > 0) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log(
    `Content valid: ${publicEntries.length} published entries, ${categories.length} categories, ${paths.length} paths`,
  );
}
