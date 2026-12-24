# 0062 — Kiểm tra chất lượng bài chuyển đổi theo kế hoạch

Ngày 2026-12-24 · Đề xuất

## Bối cảnh

Các bài mới và bài đang bổ sung dùng chung kho với bài ngoài đợt chuyển đổi. Một số bài gộp nhiều nguồn. Lỗi schema trong một bài không nên che mất báo cáo của bài khác.

## Quyết định

Giữ nguyên lệnh mặc định. Với `--report-conversion`, đọc cây nội dung đã tải và ghép theo đường dẫn courseId/lessonId trong research/conversion/plan.json. Bỏ qua thư mục chưa tạo, báo thư mục trống. Liệt kê bài đạt và cảnh báo theo bài. Với `--strict-conversion`, mọi phát hiện chuyển đổi làm lệnh thất bại. Hai cờ kết hợp được. Lỗi kiểm tra nền luôn giữ hiệu lực.

Đối chiếu từng URL gốc theo chuỗi đầy đủ vì fragment có thể định danh bài. Yêu cầu thêm một URL ngoài tập gốc. Báo kế hoạch thiếu URL để PM xác minh. So sánh H2 và danh sách đánh số với mẫu closed-loop, kiểm tra draft, số câu hỏi và tham chiếu mục tiêu ngay cả khi dữ liệu chưa qua schema.

Dùng chung glossary JSON của translator. Cặp vi/en trùng nhau đánh dấu từ giữ nguyên. Bộ lọc bỏ qua khối mã có hàng rào, mã nội dòng và loại thuật ngữ giữ nguyên trước khi xét văn xuôi. Sau chuẩn hóa NFC, cảnh báo nếu toàn bài hoặc một đoạn có ít nhất 10 từ từ hai chữ cái trở lên và ít nhất 85% chỉ dùng ASCII. Chuỗi ít nhất bốn từ ASCII có ba từ trong danh sách tiếng Anh thông dụng cũng cần đọc lại.

## Hệ quả

Không cần trình biên dịch MDX hay thực thi dữ liệu nguồn. Cú pháp Markdown phức tạp, tên riêng, câu ngắn và văn bản trộn ngôn ngữ có thể gây báo nhầm hoặc bỏ sót. Bộ lọc HTML không phải cơ chế làm sạch đầu vào. Người duyệt kiểm tra độc lập nguồn, bản dịch, tính đúng đắn và trải nghiệm theo [checklist](../qa/conversion-checklist.md).
