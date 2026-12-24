# 0081. Đường dẫn prefetch trong bản xuất Windows

Ngày 2026-12-24 · Chấp nhận

Next.js 16.5.1 trên Windows xuất `out/en/__next.$d$locale/__PAGE__.txt` trong khi trình duyệt yêu cầu `/en/__next.$d$locale.__PAGE__.txt`. Máy chủ tĩnh trả 404 dù trang HTML tồn tại.

Script build của web chạy `node scripts/postbuild.mjs` sau khi Next build thành công. Script giữ nguyên thư mục route và sao chép từng tệp TXT bên dưới thư mục `__next.*` sang tên nối bằng dấu chấm. Chạy lại ghi đè bản sao từ bản gốc. Bản xuất Linux đã phẳng không cần sao chép.

Cách này tốn thêm dung lượng cho các bản sao nhưng dùng được trên máy chủ tĩnh không hỗ trợ rewrite. Khi nâng cấp Next.js, kiểm tra lại yêu cầu prefetch trên Windows và bỏ bước này khi bản xuất gốc đã đáp ứng đúng URL.
