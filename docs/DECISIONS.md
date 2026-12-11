# Quyết định kiến trúc

Mỗi quyết định là một ADR trong `docs/adr/` (dải số theo tài khoản, xem AGENTS.md). Host cập nhật mục lục này.

| ADR | Tiêu đề | Trạng thái |
|---|---|---|
| H-01 | Host cài dependency, agent không chạy pnpm install (ACL sandbox giữa các tài khoản) | Accepted |
| H-02 | Toolchain cho Node 20.20.2: TypeScript 5.9.3 (eslint-config-next yêu cầu <6.1), Vitest 4, jsdom 26 (jsdom 31 cần Node 22), ESLint 9 (plugin của eslint-config-next chưa hỗ trợ 10), Next 16.5.1, React 19.3, Tailwind 4.3, Zod 4 | Accepted |
| H-03 | Lesson module theo subpath export `models/*`, `views/*` để không phải sửa index dùng chung | Accepted |
