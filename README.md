# How Things Work

Nền tảng học tiếng Việt và tiếng Anh qua bài học và mô phỏng tương tác. Ứng dụng Next.js được xuất thành website tĩnh.

## Yêu cầu

- Node.js 20.19.0 trở lên và pnpm 12.28.0 theo `packageManager` trong [package.json](package.json).
- Google Chrome cho Playwright trên máy phát triển. CI dùng Chromium do Playwright cài đặt.
- Trên workspace do host quản lý, dùng dependency host đã cài. Nếu thiếu dependency, báo host chạy `pnpm install --frozen-lockfile` ở thư mục gốc. Trên bản checkout cá nhân mới, chạy lệnh đó một lần để chuẩn bị workspace.

## Windows PowerShell

Mở PowerShell ở thư mục gốc của repo. Chạy `pnpm dev` để phát triển và dừng bằng Ctrl+C. Chạy các bước kiểm tra khi cần xác nhận thay đổi.

```powershell
$env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN = 'false'
pnpm dev
```

```powershell
pnpm content:validate
pnpm lint
pnpm typecheck
pnpm test --exclude '**/e2e/**'
pnpm build
pnpm test:e2e
```

## Linux

Mở terminal ở thư mục gốc của repo. Chạy `pnpm dev` để phát triển và dừng bằng Ctrl+C.

```sh
export PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false
pnpm dev
```

```sh
pnpm content:validate
pnpm lint
pnpm typecheck
pnpm test --exclude '**/e2e/**'
pnpm build
pnpm test:e2e
```

Chạy `pnpm build` trước lần chạy E2E đầu tiên và sau mỗi thay đổi cần kiểm tra. Playwright tự phục vụ bản xuất `apps/web/out/` trên cổng 3210. Xem cách liệt kê test và chạy bằng Chromium trong [chiến lược kiểm thử](docs/qa/TEST_STRATEGY.md).

## Cấu trúc repo

| Thư mục | Mục đích |
| --- | --- |
| `apps/web/` | Ứng dụng Next.js, registry mô phỏng và kiểm thử trình duyệt |
| `packages/content-schema/`, `packages/learning-engine/` | Schema nội dung, điều hướng và tiến độ học |
| `packages/simulation-engine/`, `packages/renderer-2d/`, `packages/renderer-graph/` | Mô hình TypeScript và lớp hiển thị mô phỏng |
| `packages/ui/` | Thành phần giao diện dùng chung |
| `content/<course>/<lesson>/` | Metadata, nội dung song ngữ, câu hỏi và tài nguyên bài học |
| `tools/`, `docs/` | Công cụ xử lý nội dung và tài liệu dự án |

## Thêm bài học

1. Tạo thư mục `content/<course>/<lesson>/` với `lesson.json`, `vi.mdx`, `en.mdx`, `quiz.json` và `assets/` nếu cần. Thêm bài vào danh sách của khóa học trong `course.json`. Ghi nguồn kiểm chứng và giữ `reviewStatus: "draft"` khi bài chưa được chuyên gia duyệt.
2. Nếu bài có mô phỏng, thêm mô hình trong `packages/simulation-engine/src/models/<id>/`, thêm view phù hợp và một mục lazy-load vào registry. Xem [quy ước cho bài học và mô phỏng](AGENTS.md#kiến-trúc-và-quyền-sở-hữu).
3. Chạy `pnpm content:validate`, `pnpm typecheck` và `pnpm test --exclude '**/e2e/**'`. Kiểm tra bài bằng `pnpm dev`; chạy lại build và E2E khi thay đổi ảnh hưởng đến luồng học trên trình duyệt.
