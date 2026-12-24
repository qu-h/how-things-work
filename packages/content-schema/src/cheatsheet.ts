import { z } from "zod";
import { idSchema, localizedStringSchema as text } from "./common";
import { reviewStatusSchema, sourceSchema } from "./manifests";

const see = z.strictObject({ lessonId: idSchema, step: idSchema }).optional();
const heading = { title: text, note: text.optional() };

export const cheatsheetSectionSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    ...heading, kind: z.literal("path"),
    steps: z.array(z.strictObject({ title: text, text, see })).min(1),
  }),
  z.strictObject({
    ...heading, kind: z.literal("numbers"),
    rows: z.array(z.strictObject({ label: text, value: text, note: text.optional(), see })).min(1),
  }),
  z.strictObject({
    ...heading, kind: z.literal("lookup"),
    rows: z.array(z.strictObject({ when: text, use: text, why: text.optional(), see })).min(1),
  }),
  z.strictObject({
    ...heading, kind: z.literal("list"),
    items: z.array(z.strictObject({ text, see })).min(1),
  }),
]);

export const cheatsheetSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: idSchema.regex(/^cheatsheet-/),
  courseId: idSchema,
  title: text,
  summary: text,
  relatedModule: idSchema.optional(),
  sections: z.array(cheatsheetSectionSchema).min(1),
  sources: z.array(sourceSchema),
  reviewStatus: reviewStatusSchema,
}).refine(sheet => sheet.reviewStatus === "draft" || sheet.sources.length > 0,
  { path: ["sources"], message: "Cite at least one verified source." });

export type Cheatsheet = z.infer<typeof cheatsheetSchema>;
export type CheatsheetSection = z.infer<typeof cheatsheetSectionSchema>;
