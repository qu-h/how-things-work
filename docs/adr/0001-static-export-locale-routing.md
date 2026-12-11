# ADR 0001 · Static export và locale trong đường dẫn

**Trạng thái** — Chấp nhận static export. Cấu trúc route theo locale là đề xuất cho A02/A04.

MVP phục vụ catalog và bài học từ nội dung trong Git. Trạng thái mô phỏng và tiến độ nằm trên thiết bị, nên các trang có thể chạy trên static hosting.

Dùng Next.js App Router với `output: "export"`. Đề xuất đặt locale trong segment `[locale]` (`/vi/…`, `/en/…`) và sinh trước cả hai locale, khóa học và bài học qua `generateStaticParams`. Route gốc có thể cung cấp liên kết đến catalog tiếng Việt và tiếng Anh. Link chuyển ngôn ngữ giữ nguyên khóa học hoặc bài đang mở khi đích có trong tập route đã sinh.

Build cần biết trước mọi route động được xuất bản. Tránh các tính năng yêu cầu Next.js server khi có request, như Proxy cho tự phát hiện locale hoặc Server Actions để ghi tiến độ. Host có thể phục vụ trực tiếp các đường dẫn tĩnh theo cấu hình xuất bản.
