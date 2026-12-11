import type { Metadata } from "next";
import type { ReactNode } from "react";
import { defaultLocale } from "@/lib/locale";
import "../globals.css";

export const metadata: Metadata = { title: "How Things Work" };

export default function EntryLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={defaultLocale}>
      <head><meta httpEquiv="refresh" content={`0; url=/${defaultLocale}/`} /></head>
      <body>{children}</body>
    </html>
  );
}
