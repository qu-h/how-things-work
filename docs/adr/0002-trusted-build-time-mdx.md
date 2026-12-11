# ADR 0002 · Biên dịch MDX tin cậy tại build time

**Trạng thái** — Chấp nhận.

MDX hỗ trợ component cho công thức và minh họa. MDX cũng có thể chứa JavaScript, nên việc đưa một tệp vào bước biên dịch có mức tin cậy tương đương đưa code vào build.

Web biên dịch MDX do nhóm kiểm soát, đã review và đưa vào repository. Nội dung từ crawler, công cụ dịch và nguồn ngoài đi qua Markdown hoặc dữ liệu đã sanitize. Muốn chuyển nội dung đó sang MDX, người phụ trách kiểm tra nội dung và đưa thay đổi qua review trong Git. Build lấy đầu vào từ tệp local đã duyệt và không tải code từ URL do nội dung cung cấp.

Build báo lỗi theo locale và đường dẫn nếu tệp không hợp lệ. Trình duyệt nhận trang đã biên dịch cùng các component tương tác của ứng dụng.
