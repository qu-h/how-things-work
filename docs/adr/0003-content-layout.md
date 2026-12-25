# ADR 0003 · Bố cục nội dung theo khóa học và bài học

**Trạng thái** — Chấp nhận; [ADR 0014](0014-lesson-colocation.md) bổ sung `model/`, `view/` và `player/` vào thư mục bài.

Đặt `course.json` trong `content/<course>/`. Mỗi thư mục `content/<course>/<id>/` chứa `lesson.json`, `vi.mdx`, `en.mdx`, `quiz.json` và `assets/` khi cần. Mỗi khóa học khai báo thứ tự module và thứ tự bài trong từng module. `order` trong lesson manifest khớp vị trí của bài trong module.

ID ổn định dùng cho liên kết dữ liệu và tiến độ. Slug dùng cho URL và duy nhất trong từng loại đối tượng trên catalog. `schemaVersion` xác định cấu trúc JSON; `contentVersion` tăng khi sửa nội dung bài. Nguồn và trạng thái review nằm cùng lesson manifest để validator áp dụng quy tắc xuất bản.

Validator so khớp quan hệ khóa, module, bài, quiz và learning objective sau khi đọc tệp. Công cụ nội dung, learning engine và web dùng chung hợp đồng từ `@htw/content-schema`.
