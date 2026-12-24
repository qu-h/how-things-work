# 0009. Mô hình cảnh theo bước và sơ đồ SVG

Trạng thái đề xuất cho đợt chuyển đổi V02.

## Bối cảnh

Bản trích có lời kể, chỉ số và một phần đường truyền. Tọa độ, callback và một số nhánh đã mất. Người học cần nhảy thẳng đến một bước và quay lại mà vẫn thấy cùng kết quả.

## Quyết định

Mỗi bài khai báo SceneLesson song ngữ trong module TypeScript riêng. Tác giả dựng lại bố cục và đường đi, chuẩn hóa chỉ số thành bộ giá trị đầy đủ ở từng bước. createSceneModel kiểm tra liên kết và tính trước tập nút hiện theo thứ tự. Snapshot chỉ chứa mã bài và vị trí trong cùng phiên bản bài. Model thuần TypeScript không cần đồng hồ hoạt ảnh hay DOM.

SceneView dùng StepTimeline hiện có và SVG tọa độ cố định. Mũi tên và văn bản mô tả cùng route với hoạt ảnh. Chỉ ba dạng đánh dấu nội dòng được chuyển thành phần tử React. Nội dung khác là văn bản. Registry nạp riêng từng view.

## Hệ quả

Tác giả phải kiểm tra bố cục và độ dài nhãn ở cả hai ngôn ngữ. Số liệu minh họa không phải mô phỏng lưu lượng thực. Bước của shell đồng bộ vào phiên, còn thao tác phát lại không ghi tiến độ vì LessonViewProps chưa có callback đổi bước. Bài cần tham số thay đổi kết quả phải dùng model chuyên biệt hoặc mở rộng hợp đồng và test trước.

Xem [quy trình biên soạn](../SCENE_LESSONS.md).
