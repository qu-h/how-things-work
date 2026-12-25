# Quyết định kiến trúc

Mỗi quyết định là một ADR trong `docs/adr/` (dải số theo tài khoản, xem AGENTS.md). Host cập nhật mục lục này.

| ADR | Tiêu đề | Trạng thái |
|---|---|---|
| H-01 | Host cài dependency, agent không chạy pnpm install (ACL sandbox giữa các tài khoản) | Accepted |
| H-02 | Toolchain cho Node 20.20.2: TypeScript 5.9.3 (eslint-config-next yêu cầu <6.1), Vitest 4, jsdom 26 (jsdom 31 cần Node 22), ESLint 9 (plugin của eslint-config-next chưa hỗ trợ 10), Next 16.5.1, React 19.3, Tailwind 4.3, Zod 4 | Accepted |
| H-03 | Lesson module theo subpath export `models/*`, `views/*` để không phải sửa index dùng chung | Superseded by 0014 |
| [0012](adr/0012-designed-to-scale-player.md) | Dùng nguyên trình phát và nội dung của Designed to Scale (40 bài) và Well-Kept Secrets (80 bài) | Accepted |
| [0013](adr/0013-3d-labs.md) | Dùng nguyên phòng thí nghiệm 3D của Electronics 101 (68 bài) và Learn Arduino (16 bài) | Accepted |
| [0014](adr/0014-lesson-colocation.md) | Gom mọi tệp của một bài vào `content/<course>/<id>/` (package `@htw/content`) | Accepted |
