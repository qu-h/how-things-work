# 0022 — Content Studio trong ứng dụng web tĩnh

Trạng thái đề xuất cho X02.

Mục 10 cần trình soạn thảo cục bộ, xuất tệp để duyệt trong Git. Chọn route tĩnh `/[locale]/studio/` trong `apps/web` để dùng chung giao diện, ngôn ngữ, chủ đề và `@htw/content-schema`. Tách `apps/studio` sẽ cần thêm cấu hình build và triển khai cho cùng các thành phần này.

Trình duyệt giữ hàng đợi có phiên bản, đọc tệp do người dùng chọn và tạo bản tải xuống. Không có backend, tài khoản, đồng bộ nhiều người hay quyền ghi kho. Markdown luôn hiển thị dưới dạng văn bản. Studio giới hạn trạng thái ở `draft` và `auto-reviewed`. Việc xác nhận nguồn, an toàn MDX và phê duyệt thuộc quy trình review Git. Nếu cần cộng tác qua máy chủ, lập ADR mới và xin phê duyệt trước.
