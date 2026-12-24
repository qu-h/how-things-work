# ADR 0010 — Bài thực hành và phiếu tra cứu

Ngày 2026-12-24 · Chấp nhận

## Bối cảnh

Đã rà cấu trúc records của 23 brief thực hành và 13 brief trong references.
Bài thực hành có tiến độ, câu hỏi và thứ tự trong khóa. Phiếu tra cứu cần
tìm kiếm theo nội dung và liên kết đến bài, không có tiến độ riêng.

## Quyết định

Giữ phiên bản 1. Loader mặc định kind là lesson cho manifest cũ. Chỉ
practice/quiz được thiếu mô phỏng. Dùng quiz.json hiện có với ít nhất một
câu và không đặt trần chung. Không sinh model, view hay khóa registry giả.
Giữ nguyên kiểm tra nguồn, mục tiêu, bản dịch và danh sách mô phỏng.
Phiếu nằm trong thư mục cheatsheets riêng. Kiểm tra đích trước khi lọc
bản nháp. Giao diện cần ẩn đường dẫn tới bài không có trong bản xuất.

## Ánh xạ dữ liệu nguồn

- Dùng ID, khóa, mô-đun và thứ tự từ plan. id gốc dùng đối chiếu nguồn.
  title, level, minutes lần lượt vào title, difficulty, estimatedMinutes.
  kind của bài thực hành vào practiceType. blurb, brief và legend vào
  Tình huống. ask, hint, undo, rule và handy vào Nhiệm vụ hoặc lời giải.
  takeaway vào Bài học rút ra. lesson, module và see định hướng Xem lại.
- questions dùng q làm prompt, options có ID ổn định, answer là chỉ số
  bắt đầu từ 0 chuyển sang correctAnswers, why thành explanation. Mỗi
  see có liên kết theo thứ tự câu hỏi. Không chép hàm hay biểu thức đã
  lược. Tác giả drill phải dựng phép tính và dung sai trong model.
- Với incident và spot, model TypeScript giữ gauges (key, label, icon),
  start, options và targets theo khóa. Giữ text/name, verdict/right,
  title, why, see cùng values và scene của mỗi lựa chọn. Dựng lại entities,
  links, flows, route/routes, path, weight, kind, rate, bounce, pick và
  pattern trong dữ liệu cảnh tin cậy. View hiển thị kết quả và thao tác
  hoàn tác. Các trường này thuộc engine thực hành ở đợt sau.
- Phiếu dùng module làm relatedModule, giữ title, summary và thứ tự sections.
  Trải cards thành các section có tiêu đề theo chủ đề và thẻ. steps thành
  path, cặp kv và items dạng n/text thành numbers, table thành lookup
  hoặc numbers theo ý nghĩa cột. Dùng head để đặt nhãn và gộp các cột
  phụ vào why hoặc note. list, p, tip, warn thành mục list hoặc ghi chú.
  Chuyển nhấn mạnh HTML thành văn bản thuần. Bỏ icon, tone, span của
  phiếu vì chỉ phục vụ bố cục và trang trí.
- Phân bổ mảng see của thẻ hoặc dòng cho từng mục liên quan, tách mục
  khi cần. Tra sourceId trong plan rồi lấy steps[n − 1]. Chỉ ghi liên kết
  đã có đích. Phiếu Foundations có đủ ba bài đích.
- Giữ URL và quyền sử dụng trong sources. Không đưa trường điều phối
  action, family, snapshot, note của công cụ trích xuất hay vỏ records/data
  vào nội dung xuất bản. Brief vẫn là bản đối chiếu cho các lần chuyển đổi.
