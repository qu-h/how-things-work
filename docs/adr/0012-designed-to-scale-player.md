# ADR 0012: Dùng nguyên trình phát của Designed to Scale và Well-Kept Secrets

## Bối cảnh
Đợt chuyển đổi 2026-12-24 viết lại rút gọn nội dung và vẽ lại sơ đồ bằng scene view phẳng. Chủ dự án yêu cầu lấy đủ nội dung và giữ nguyên cách trình bày của nguồn. Hai trang nguồn dùng chung một kiểu trình phát từng bước. Quyền dùng lại mã, nội dung và tài sản do chủ dự án xác nhận trong `research/source-permission.json`; giấy phép công khai vẫn là `unknown`.

## Quyết định
- `tools/source-recovery/port-step-course.mjs <khoá> <snapshot>` phân tích bundle đã khôi phục bằng AST (không chạy bundle) và sinh `packages/renderer-graph/src/<khoá>/generated/`: engine, từ điển giao diện và CSS giới hạn trong khung trình phát. Module và từ điển tiếng Việt của từng bài nằm ở `content/<course>/<id>/player/` ([ADR 0014](0014-lesson-colocation.md)). Script dừng nếu gặp `eval`, gọi mạng hoặc `localStorage`, hoặc nếu một bản vá không khớp đúng một lần.
- Khung trình phát viết tay bằng TypeScript nằm ở `packages/renderer-graph/src/step-player/`, dùng chung cho cả hai khoá, và nối với URL, tiến độ, giao diện sáng/tối và ngôn ngữ của dự án.
- Trang bài học dùng trình phát này khi id nằm trong `lesson-ids.ts` của khoá: 40 bài (445 bước) thiết kế hệ thống, 80 bài (934 bước) bảo mật. Các bài khác giữ khung cũ.
- Bản nháp chưa được liên kết trong mục lục nguồn (`pg-…`) không được lấy về.
- Dùng logo và tên How Things Work; giữ ghi công tác giả nguồn. Phông JetBrains Mono theo SIL OFL 1.1 (`JetBrainsMono-OFL.txt`).

## Hệ quả
- Code trong `generated/` giữ tên biến đã minify và vượt khuyến nghị 300 dòng. Không sửa tay; sửa script rồi sinh lại.
- Với các bài này, `vi.mdx`, `en.mdx`, `quiz.json` và model/view cũ còn trong repo nhưng trang bài học không hiển thị.
- Blueprint, practice, cheatsheet và bài `public-key` (không có trong nguồn) vẫn dùng khung cũ.
