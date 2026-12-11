# ADR 0080 — Chạy kiểm thử trình duyệt trên bản xuất tĩnh

**Trạng thái**: Chấp nhận

Ứng dụng dùng `output: "export"` và `trailingSlash: true`. Chạy `pnpm build` trước để tạo `apps/web/out/`. Playwright khởi động máy chủ HTTP Node.js chỉ phục vụ thư mục này trên loopback, cổng 3210. URL thư mục mở tệp `index.html` tương ứng. URL thiếu tệp trả HTTP 404. [Hướng dẫn xuất tĩnh của Next.js](https://nextjs.org/docs/app/guides/static-exports)

Kiểm thử tệp đã xuất giúp phát hiện lỗi ở URL truy cập trực tiếp và lỗi tải tài nguyên của bản triển khai. Máy chủ phát triển có thể biên dịch route theo yêu cầu. CI dùng lại kết quả của bước build, vì vậy Playwright chỉ khởi động máy chủ tĩnh. Sau khi thay đổi mã nguồn hoặc nội dung, lập trình viên cần build lại trước khi chạy E2E.

Playwright dùng Chrome đã cài trên máy theo mặc định. CI đặt `HTW_PLAYWRIGHT_BROWSER=chromium` để dùng Chromium đi kèm Playwright. Cả hai môi trường chạy cùng bộ test với viewport 390 × 844 và 1440 × 900.
