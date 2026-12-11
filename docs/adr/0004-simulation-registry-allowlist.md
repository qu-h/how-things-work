# ADR 0004 · Allowlist cho simulation registry

**Trạng thái** — Chấp nhận.

Manifest tham chiếu mô phỏng bằng `simulationId`. `apps/web/src/simulations/registry.ts` ánh xạ ID sang một lazy loader có đường dẫn import cố định do lập trình viên khai báo. Khi thêm bài, người phụ trách đăng ký đúng một entry và đưa khóa registry vào validator build-time. Ứng dụng chỉ tra cứu các khóa do registry sở hữu.

Tham số từ JSON là dữ liệu. Nội dung không được quyết định đường dẫn module hoặc tự thực thi qua `eval`. Entry tĩnh giúp người review xác định được code mô phỏng nào sẽ chạy và cho phép trình đóng gói tách bundle renderer theo bài.
