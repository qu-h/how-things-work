# ADR 0040 · Định tuyến ngôn ngữ khi xuất tĩnh

**Trạng thái:** Accepted

## Bối cảnh

How Things Work dùng Next.js App Router với `output: "export"`. Mỗi khóa học và bài học cần URL tiếng Việt và tiếng Anh mở trực tiếp được từ máy chủ tệp tĩnh.

## Quyết định

Duy trì `/vi/` và `/en/`, với tiếng Việt là mặc định. Layout `[locale]` sinh hai locale từ danh sách cho phép và gán `lang` cho phần tử HTML ngay khi dựng trang. Route khóa học và bài học sinh ID từ danh mục, hiện dùng dữ liệu mẫu cho A02. Tắt `dynamicParams` cho các segment tham số.

Trang `/` dùng root layout riêng, xuất HTML với meta refresh sang `/vi/` và liên kết tiếng Việt trên trang. Cách này hoạt động trên máy chủ tệp tĩnh và khi JavaScript tắt. Bật `trailingSlash` để trang xuất ra thành `index.html` trong từng thư mục. Nút đổi ngôn ngữ giữ ID và loại trang khi tạo URL tương ứng.

## Hệ quả

Mỗi locale có một bản HTML riêng. Cần xuất lại site khi thêm bản dịch hoặc ID. Sau A03, các hàm sinh tham số lấy ID từ danh mục học thật. Nếu bản dịch thiếu, lớp nội dung quyết định fallback trước khi cung cấp URL đổi ngôn ngữ.

[Next.js · Static exports](https://nextjs.org/docs/app/guides/static-exports)
