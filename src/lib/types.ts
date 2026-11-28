export type EntryStatus = "draft" | "published" | "expired";

export interface Source {
  entryId: string;
  publisher: string;
  title: string;
  url: string;
  publishedAt: string | null;
  quote: string;
}

export interface EntryStep {
  order: number;
  title: string;
  detail: string;
}

export interface Entry {
  slug: string;
  title: string;
  categoryId: string;
  countries: string[];
  industries: string[];
  audience: string[];
  summary: string;
  bodyMd: string;
  scope: string;
  steps: EntryStep[];
  cost: string | null;
  duration: string | null;
  pitfalls: string[];
  effectiveFrom: string | null;
  lastVerified: string;
  reviewCycleDays: number;
  status: EntryStatus;
  sources: Source[];
  relatedIds: string[];
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  parentId: string | null;
  order: number;
}

export interface Path {
  slug: string;
  title: string;
  summary: string;
  steps: { order: number; entryId: string; note: string }[];
}

export interface Provider {
  id: string;
  name: string;
  type: string;
  countries: string[];
  services: string[];
  pricingModel: string;
  website: string;
  verifiedAt: string;
  isSponsor: boolean;
}

export interface ChangeLog {
  date: string;
  entryId: string;
  changeType: "created" | "updated" | "verified" | "expired";
  before: string | null;
  after: string;
  editor: string;
}
