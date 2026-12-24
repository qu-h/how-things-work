# Content Studio

1. Mở `/vi/studio/` hoặc `/en/studio/`. Chọn **Bài mới** để lấy mẫu hoặc nhập cùng lúc `lesson.json`, `quiz.json`, `vi.mdx`, `en.mdx` của một bài. Mỗi lần nhập tạo một mục riêng trong hàng đợi.
2. Sửa trực tiếp JSON, gồm cả mảng `parameters` trong `lesson.json`. Thay các giá trị mẫu bằng ID khóa, mô-đun và mô phỏng có thật. Khớp `lessonId` và `objectiveIds` trong quiz. Hai thẻ Markdown chỉ xem trước văn bản thuần.
3. Giữ `draft` trong lúc viết. Chỉ chọn `auto-reviewed` sau khi kiểm tra tự động và bổ sung nguồn. Bài `approved` nhập vào trở thành `draft`. Người duyệt phê duyệt trong Git.
4. Sửa lỗi theo đường dẫn trường rồi tải riêng từng tệp vào `content/<course>/<id>/`. Kiểm tra thủ công MDX trước khi đưa vào kho vì trình biên dịch ở trang bài học chỉ dành cho nguồn tin cậy. Chạy `pnpm content:validate` để kiểm tra toàn kho.

Hàng đợi dùng chung giữa hai ngôn ngữ trong localStorage (`htw.studio.v1`). Chỉ mở một thẻ để sửa. Xóa dữ liệu trình duyệt sẽ mất bản nháp. Nếu tự lưu lỗi, hãy sao chép phần đang sửa hoặc tải tệp hợp lệ trước khi đóng trang.
