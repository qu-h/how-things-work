import { z } from "zod";

export const locales = ["vi", "en"] as const;
export const localeSchema = z.enum(locales);
export type Locale = z.infer<typeof localeSchema>;

export const nonBlankStringSchema = z.string().refine(
  (value) => value.trim().length > 0,
  "Provide non-blank text.",
);

export const idSchema = z.string().regex(
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  "Use lowercase ASCII letters or digits separated by single hyphens.",
);

export const localizedStringSchema = z.strictObject({
  vi: nonBlankStringSchema,
  en: nonBlankStringSchema,
});

export type LocalizedString = z.infer<typeof localizedStringSchema>;

export function duplicateIndexes<T>(values: readonly T[]): number[] {
  const seen = new Set<T>();
  return values.flatMap((value, index) => {
    if (seen.has(value)) return [index];
    seen.add(value);
    return [];
  });
}

const assetSegment = /^[\p{L}\p{N}_-][\p{L}\p{N}_.-]*$/u;
const windowsDeviceName = /^(?:con|prn|aux|nul|(?:com|lpt)[1-9¹²³])(?:\.|$)/i;

export const assetPathSchema = z.string().refine((value) => {
  const [root, ...segments] = value.split("/");
  return root === "assets" && segments.length > 0 && segments.every(
    (segment) =>
      assetSegment.test(segment) && !segment.endsWith(".") && !windowsDeviceName.test(segment),
  );
}, "Use a lesson-relative assets/ path with portable file and directory names.");
