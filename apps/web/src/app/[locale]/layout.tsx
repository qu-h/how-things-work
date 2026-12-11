import { themeInitScript } from "@htw/ui";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { locales, requireLocale } from "@/lib/locale";
import "../globals.css";

type LocaleParams = { params: Promise<{ locale: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = requireLocale((await params).locale);
  return {
    title: { default: "How Things Work", template: "%s | How Things Work" },
    description: locale === "vi" ? "Học qua mô phỏng tương tác." : "Learn through interactive simulations.",
  };
}

export default async function LocaleLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const locale = requireLocale((await params).locale);
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
