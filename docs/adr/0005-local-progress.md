# 0005. Lưu tiến độ cục bộ

Trạng thái đề xuất cho MVP.

Bản xuất tĩnh cần ghi nhớ bài đã học mà không cần tài khoản. Dùng một
khóa localStorage `htw.progress` với phiên bản bên trong JSON.

```json
{"schemaVersion":1,"lessons":{"ohms-law":{"stepId":"intro","completed":false}},"bookmarks":["ohms-law"]}
```

Lõi thuần cập nhật bất biến theo ID bài và bước. Adapter trình duyệt đọc
khi cần, kiểm tra dữ liệu trước khi dùng và báo false khi ghi thất bại.
Dữ liệu hỏng hoặc chưa hỗ trợ trả về trạng thái trống. Không ghi đè phiên
bản chưa hỗ trợ. Khi đổi schema, thêm chuyển đổi trong migrateProgress và
kiểm thử dữ liệu cũ trước khi bật ghi phiên bản mới.

Không lưu danh tính, câu trả lời hay dữ liệu nhạy cảm. Tiến độ chỉ có trên
trình duyệt và origin hiện tại, có thể mất khi xóa dữ liệu. Lần ghi cuối
thắng khi nhiều tab cùng sửa. Nếu bị chặn lưu trữ, giao diện vẫn có thể
giữ trạng thái trong bộ nhớ.
