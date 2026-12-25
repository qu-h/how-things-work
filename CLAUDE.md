# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Đọc và tuân thủ [AGENTS.md](AGENTS.md) — nguồn quy tắc chung duy nhất của repository (toolchain, ranh giới package, quy ước bài học, an toàn, dải số ADR). Kế hoạch tổng: [PROJECT_MASTER_PLAN.md](PROJECT_MASTER_PLAN.md). Tiến độ: [docs/PROGRESS.md](docs/PROGRESS.md). Kiến trúc: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

Phần dưới chỉ bổ sung những gì AGENTS.md chưa nêu; khi mâu thuẫn, AGENTS.md thắng.

Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.

## Lệnh thường dùng

- Đặt `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` trước khi chạy script pnpm (CI cũng đặt biến này).
- Thứ tự gate giống CI: `pnpm content:validate` → `pnpm lint` → `pnpm typecheck` → `pnpm test --exclude '**/e2e/**'` → `pnpm build` → `pnpm test:e2e`.
- `pnpm test` ở gốc phải kèm `--exclude '**/e2e/**'` để Vitest không nhặt file Playwright.
- Test một package: `pnpm --filter @htw/simulation-engine test`. Test một bài: `pnpm --filter @htw/content exec vitest run <course>/<id>`. Một file/tên test: `pnpm --filter @htw/simulation-engine exec vitest run src/core/timeline.test.ts -t "<tên test>"`.
- E2E chạy trên bản xuất tĩnh `apps/web/out/` (phục vụ ở cổng 3210 qua `apps/web/e2e/serve-export.mjs`), nên phải `pnpm build` trước. Liệt kê test: `pnpm --filter @htw/web exec playwright test --list`. Máy dev dùng Google Chrome; dùng Chromium của Playwright: `HTW_PLAYWRIGHT_BROWSER=chromium`. Chi tiết: [docs/qa/TEST_STRATEGY.md](docs/qa/TEST_STRATEGY.md).

## Bức tranh tổng thể

- Next.js 16 App Router, **static export**: route theo locale `apps/web/src/app/[locale]/...`, trang gốc `(entry)` (ADR 0001, 0040). Không có server runtime — tiến độ học lưu ở trình duyệt.
- Luồng dữ liệu: `content/` (JSON + MDX tin cậy, biên dịch ở build time — ADR 0002) → `content-schema` (Zod, kiểm tra chéo tệp) → `learning-engine` → `apps/web`. Bài `draft` bị loại khỏi danh mục xuất bản.
- Mô phỏng: model thuần TS trong `content/<course>/<id>/model/`, dựa trên lõi `simulation-engine` (trạng thái xác định, timeline/bước cố định, seeded random — ADR 0020, 0021) → renderer chỉ nhận snapshot để vẽ → `apps/web/src/simulations/registry.ts` là allowlist lazy-load nối `simulationId` với view (ADR 0004).
- Package được dùng trực tiếp từ source TS qua `exports` (vd. `@htw/content/<course>/<id>/view` → `content/<course>/<id>/view/index.tsx`), không có bước build riêng cho package.
- Nhiều thư mục bài/model/view/tool hiện chỉ có `.gitkeep`; xem `docs/PROGRESS.md` để biết phần nào đã làm.
