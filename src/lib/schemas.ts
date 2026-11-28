import { z } from "zod";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const timestamp = Date.parse(`${value}T00:00:00.000Z`);
    return !Number.isNaN(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
  }, "Invalid calendar date");

const httpsUrl = z
  .string()
  .url()
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "URL must use HTTPS");

export const sourceSchema = z.strictObject({
  entryId: z.string().min(1),
  publisher: z.string().min(1),
  title: z.string().min(1),
  url: httpsUrl,
  publishedAt: isoDate.nullable(),
  quote: z.string().min(1),
});

export const entrySchema = z
  .strictObject({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(1),
    categoryId: z.string().min(1),
    countries: z.array(z.string().min(2)).min(1),
    industries: z.array(z.string()).min(1),
    audience: z.array(z.string()).min(1),
    summary: z.string().min(1),
    bodyMd: z.string(),
    scope: z.string().min(1),
    steps: z.array(
      z.strictObject({
        order: z.number().int().positive(),
        title: z.string().min(1),
        detail: z.string(),
      }),
    ),
    cost: z.string().nullable(),
    duration: z.string().nullable(),
    pitfalls: z.array(z.string()),
    effectiveFrom: isoDate.nullable(),
    lastVerified: isoDate,
    reviewCycleDays: z.number().int().positive(),
    status: z.enum(["draft", "published", "expired"]),
    sources: z.array(sourceSchema).min(1),
    relatedIds: z.array(z.string()),
  })
  .superRefine((entry, ctx) => {
    for (const [index, source] of entry.sources.entries()) {
      if (source.entryId !== entry.slug) {
        ctx.addIssue({
          code: "custom",
          path: ["sources", index, "entryId"],
          message: `Source ${source.url} has wrong entryId`,
        });
      }
    }
  });

export const categorySchema = z.strictObject({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  parentId: z.string().nullable(),
  order: z.number().int(),
});

export const pathSchema = z.strictObject({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  steps: z
    .array(
      z.strictObject({
        order: z.number().int().positive(),
        entryId: z.string().min(1),
        note: z.string(),
      }),
    )
    .min(1),
});

export const providerSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.string().min(1),
  countries: z.array(z.string()).min(1),
  services: z.array(z.string()).min(1),
  pricingModel: z.string().min(1),
  website: httpsUrl,
  verifiedAt: isoDate,
  isSponsor: z.boolean(),
});

export const changeLogSchema = z.strictObject({
  date: isoDate,
  entryId: z.string().min(1),
  changeType: z.enum(["created", "updated", "verified", "expired"]),
  before: z.string().nullable(),
  after: z.string().min(1),
  editor: z.string().min(1),
});
