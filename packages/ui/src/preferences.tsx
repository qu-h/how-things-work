"use client";

import { useSyncExternalStore } from "react";
import { IconButton } from "./primitives";
import { themeConfig } from "./theme-config";

function isDark() {
  return document.documentElement.classList.contains("dark");
}

function subscribeTheme(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const media = window.matchMedia(themeConfig.systemQuery);

  function syncPreference() {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(themeConfig.storageKey);
    } catch {
      return;
    }
    document.documentElement.classList.toggle("dark", saved === "dark" || (saved !== "light" && media.matches));
  }

  function syncStorage(event: StorageEvent) {
    if (event.key === null || event.key === themeConfig.storageKey) syncPreference();
  }

  media.addEventListener("change", syncPreference);
  window.addEventListener("storage", syncStorage);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", syncPreference);
    window.removeEventListener("storage", syncStorage);
  };
}

export function ThemeToggle({ label }: { label: string }) {
  const dark = useSyncExternalStore(subscribeTheme, isDark, () => false);
  function toggleTheme() {
    const next = !isDark();
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(themeConfig.storageKey, next ? "dark" : "light");
    } catch {
      // Keep the selected class for the current document if storage is unavailable.
    }
  }
  return (
    <IconButton label={label} onClick={toggleTheme} aria-pressed={dark}>
      <span aria-hidden="true" className="text-xl dark:hidden">☀</span>
      <span aria-hidden="true" className="hidden text-xl dark:inline">☾</span>
    </IconButton>
  );
}

export function LocaleSwitch({
  label, locale, options,
}: {
  label: string;
  locale: string;
  options: readonly { locale: string; href: string; label: string; shortLabel: string }[];
}) {
  return (
    <nav aria-label={label} className="flex rounded-lg border border-line bg-surface">
      {options.map((option) => (
        <a
          key={option.locale}
          href={option.href}
          hrefLang={option.locale}
          lang={option.locale}
          aria-label={option.label}
          aria-current={locale === option.locale ? "page" : undefined}
          className="grid min-h-11 min-w-11 place-items-center rounded-md px-2 text-sm font-semibold text-muted hover:bg-tint aria-[current=page]:bg-tint aria-[current=page]:text-accent aria-[current=page]:underline"
        >
          {option.shortLabel}
        </a>
      ))}
    </nav>
  );
}
