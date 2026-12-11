import { notFound } from "next/navigation";

export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale = "vi" satisfies Locale;

export function requireLocale(value: string): Locale {
  if (value === "vi" || value === "en") return value;
  notFound();
}
