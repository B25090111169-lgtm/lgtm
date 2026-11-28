import fs from "node:fs";
import path from "node:path";
import {
  categorySchema,
  changeLogSchema,
  entrySchema,
  pathSchema,
  providerSchema,
} from "./schemas";
import type { Category, ChangeLog, Entry, Path, Provider } from "./types";

const root = path.join(process.cwd(), "content");

let allEntriesCache: Entry[] | undefined;
let publishedEntriesCache: Entry[] | undefined;
let categoriesCache: Category[] | undefined;
let pathsCache: Path[] | undefined;
let providersCache: Provider[] | undefined;
let changeLogsCache: ChangeLog[] | undefined;

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(root, file), "utf8")) as unknown;
}

export function getAllEntries(): Entry[] {
  allEntriesCache ??= fs
    .readdirSync(path.join(root, "entries"))
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => entrySchema.parse(readJson(`entries/${file}`)));
  return allEntriesCache;
}

export function getPublishedEntries(): Entry[] {
  publishedEntriesCache ??= getAllEntries().filter((entry) => entry.status !== "draft");
  return publishedEntriesCache;
}

export function getEntry(slug: string): Entry | undefined {
  return getPublishedEntries().find((entry) => entry.slug === slug);
}

export function getCategories(): Category[] {
  categoriesCache ??= categorySchema
    .array()
    .parse(readJson("categories.json"))
    .sort((a, b) => a.order - b.order);
  return categoriesCache;
}

export function getPaths(): Path[] {
  pathsCache ??= pathSchema.array().parse(readJson("paths.json"));
  return pathsCache;
}

export function getProviders(): Provider[] {
  providersCache ??= providerSchema.array().parse(readJson("providers.json"));
  return providersCache;
}

export function getChangeLogs(): ChangeLog[] {
  changeLogsCache ??= changeLogSchema
    .array()
    .parse(readJson("changelogs.json"))
    .sort((a, b) => b.date.localeCompare(a.date));
  return changeLogsCache;
}
