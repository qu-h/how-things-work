# 0082 — Tách bản nháp khỏi kho bài học

Trạng thái đề xuất cho P01.

Catalog chỉ có metadata. Loader kiểm tra cả bài draft nên một phiếu nguồn chưa hoàn chỉnh có thể làm hỏng toàn bộ bước kiểm tra.

Ba CLI ghi vào staging và chỉ tạo tệp mới. Importer dùng URL chuẩn hóa để nhận diện nguồn, so SHA-256 để phát hiện khác biệt và cách ly khi thiếu xác nhận quyền. Trạng thái reuse-allowed là quyết định của người duyệt. Generator nhận topic do tác giả viết và xuất prompt cố định. Translator giữ nguyên MDX và ghi gợi ý riêng theo dòng.

Tác giả phải đối chiếu thay đổi, dịch văn xuôi và hoàn thiện schema thủ công. Đổi lại, chạy lại công cụ không ghi đè công sức biên tập, không thực thi dữ liệu bên ngoài và không cần dịch vụ trả phí.
