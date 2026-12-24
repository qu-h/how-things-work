import { LocaleSwitch, ThemeToggle } from "@htw/ui";
import Link from "next/link";
import type { ReactNode } from "react";
import { locales, type Locale } from "@/lib/locale";

export function PageFrame({
  locale, route = "", children,
}: { locale: Locale; route?: string; children: ReactNode }) {
  const vi = locale === "vi";
  const languageOptions = locales.map((code) => ({
    locale: code,
    href: `/${code}${route}/`,
    label: code === "vi" ? "Tiếng Việt" : "English",
    shortLabel: code.toUpperCase(),
  }));

  return (
    <>
      <a href="#main" className="skip-link">{vi ? "Đến nội dung chính" : "Skip to main content"}</a>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-3 sm:px-8">
          <Link href={`/${locale}/`} className="flex min-h-11 items-center gap-3 rounded-md font-bold tracking-tight">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-accent font-mono text-on-accent">H</span>
            <span>How Things Work</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/${locale}/studio/`} className="inline-flex min-h-11 items-center rounded-md px-2 font-semibold underline">Studio</Link>
            <LocaleSwitch label={vi ? "Ngôn ngữ" : "Language"} locale={locale} options={languageOptions} />
            <ThemeToggle label={vi ? "Chế độ tối" : "Dark mode"} />
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[96rem] px-4 py-8 sm:px-8 sm:py-12">
        {children}
      </main>
    </>
  );
}
