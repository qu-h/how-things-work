import { defaultLocale } from "@/lib/locale";

export default function EntryPage() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-4 text-3xl font-bold">How Things Work</h1>
      <a className="inline-flex min-h-11 items-center rounded-md text-accent underline" href={`/${defaultLocale}/`}>
        Tiếp tục bằng tiếng Việt
      </a>
    </main>
  );
}
