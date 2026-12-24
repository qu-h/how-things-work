# ADR 0011 — Phiên thực hành theo lựa chọn và theo phép tính

Ngày 2026-12-24 · Chấp nhận

## Bối cảnh

Một sự cố có nhiều kết quả xuất phát từ cùng trạng thái ban đầu. Nếu phát lần lượt các kết quả trên timeline, người học sẽ thấy đáp án trước khi chọn và dễ hiểu nhầm rằng chi phí cộng dồn. Bài tính nhanh cần giữ nguyên số liệu khi thử lại.

## Quyết định

Dùng PracticeScenario trong simulation-engine. Mỗi phương án incident hoặc spot trỏ đến một cảnh độc lập có đúng một bước và bộ chỉ số cùng khóa. SceneView ở chế độ frameOnly dùng lại sơ đồ, chú giải, nút dừng và tùy chọn giảm chuyển động. Với spot, id phương án cũng là id nút đích. Các nút văn bản luôn cho phép chọn bằng bàn phím.

Drill dùng mảng câu hỏi hoặc hàm thuần nhận seed. Tác giả tự viết hàm trong module TypeScript tin cậy. Dung sai theo hệ số bao gồm cả hai đầu. Dung sai tuyệt đối dùng cho câu có sai số cố định. Mở lời giải không tự ghi nhận câu đúng.

Phiên giữ lựa chọn hoặc các phép thử theo id. Snapshot giữ id bài, seed, lựa chọn, câu trả lời và cờ mở lời giải. Restore kiểm tra dữ liệu rồi dựng lại câu hỏi và tính lại kết quả. Không lưu JSX, callback hay bản sao cảnh. Retry giữ đề, nextRound đổi seed, reset quay về seed khởi tạo.

## Hệ quả

Mỗi bài thí điểm dùng một bước của shell cho toàn phiên. Không có đồng hồ phát bài hay tham số ngoài. Nội dung câu hỏi phải ổn định theo seed trong cùng phiên bản. Khi thay công thức hay id cần xem xét tương thích snapshot. Tiến độ khóa và quiz cuối bài vẫn thuộc learning-engine. Xem [cách thêm bài](../SCENE_LESSONS.md).
