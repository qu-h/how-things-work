import { themeInitScript } from "@htw/ui";
import Link from "next/link";
import "./globals.css";

export const metadata = { title: "404 | How Things Work" };

// Static exports share one 404 document across both locales.
export default function GlobalNotFound() {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /></head>
      <body>
        <main className="mx-auto max-w-lg space-y-6 px-5 py-16">
          <p className="font-bold text-accent">How Things Work · 404</p>
          <section>
            <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
            <p>Liên kết có thể bị sai hoặc bài học chưa được công bố.</p>
            <Link className="inline-block py-3 font-semibold text-accent underline" href="/vi/">Xem danh sách khóa học</Link>
          </section>
          <section lang="en" className="border-t border-line pt-6">
            <h2 className="text-2xl font-bold">Page not found</h2>
            <p>The link may be incorrect or the lesson may be unpublished.</p>
            <Link className="inline-block py-3 font-semibold text-accent underline" href="/en/">Browse courses</Link>
          </section>
        </main>
      </body>
    </html>
  );
}
