# Rà soát bài chuyển đổi

Chạy từ gốc kho trên host. Đối chiếu [hướng dẫn chuyển đổi](../CONVERSION_GUIDE.md) và [bài mẫu](../../content/electronics/closed-loop/vi.mdx).

```powershell
pnpm content:validate
pnpm content:validate --report-conversion
pnpm content:validate --strict-conversion --report-conversion
pnpm content:translate --input content/electronics/closed-loop/en.mdx --from en --glossary tools/translator/example.json --dry-run
```

Lệnh đầu giữ nguyên kiểm tra schema, liên kết và registry. Báo cáo liệt kê từng thư mục bài đã có trong kế hoạch, kể cả bài đạt (OK). Cảnh báo chuyển đổi không đổi mã thoát của kiểm tra nền. Chế độ strict trả mã 1 nếu còn lỗi chuyển đổi. Có thể bỏ cờ báo cáo để chỉ liệt kê bài có lỗi. Nếu không đọc được kế hoạch, hai chế độ chuyển đổi đều báo lỗi.

## Nội dung và nguồn

- [ ] Khớp courseId, moduleId, lessonId, order với kế hoạch. Giữ draft đến khi chuyên gia thẩm định.
- [ ] Đối chiếu từng URL gốc, kể cả phần sau dấu #, với kế hoạch và brief. Ghi đúng tiêu đề, ngày truy cập và quyền sử dụng theo hướng dẫn. Nếu kế hoạch thiếu URL, báo PM để xác minh.
- [ ] Mở nguồn kiểm chứng độc lập và đối chiếu số liệu, đơn vị, giả thiết. Một URL khác chưa chứng minh tính độc lập.
- [ ] Mỗi bản có đủ tám tiêu đề H2 dưới đây. Có thể thêm phụ đề như “Thí nghiệm — tìm chỗ hỏng”.

| VI | EN |
| --- | --- |
| Mục tiêu học tập | Learning objectives |
| Kiến thức cần có | Prerequisites |
| Lý thuyết | Theory |
| Từng bước thực hành | Step by step |
| Thí nghiệm | Experiment |
| Ngộ nhận thường gặp | Common misconceptions |
| Thuật ngữ | Glossary |
| Giới hạn mô hình | Model limitations |

- [ ] Đếm mục đánh số cấp ngoài trong phần thực hành, đối chiếu từng mục theo thứ tự với steps và trạng thái mô phỏng ở cả hai bản.
- [ ] Có ít nhất ba câu hỏi. Mỗi câu trỏ tới mục tiêu có thật qua objectiveIds, có đáp án đúng và giải thích tương đương VI/EN.
- [ ] Đọc lại đoạn bị đánh dấu thiếu dấu hoặc lẫn tiếng Anh. Kiểm tra cả nhãn, chú thích và câu ngắn mà bộ lọc có thể bỏ sót. Không để sót HTML nguồn trong văn xuôi.
- [ ] Trong [glossary](../../tools/translator/example.json), cặp vi và en giống nhau nghĩa là giữ nguyên thuật ngữ tiếng Anh. Giải thích ở lần đầu dùng. Chọn theo ngữ cảnh khi một từ có nhiều nghĩa. Giữ nguyên ID, công thức, mã, đơn vị và liên kết.

## Kiểm tra thủ công

- [ ] Thử biên, đặt lại, từng bước và tương tác chính. So sánh dự đoán trong bài với kết quả thực tế. Kiểm tra test model, view và đúng một entry lazy-load.
- [ ] Thử bàn phím, cảm ứng, màn hình hẹp, hai giao diện sáng/tối, giảm chuyển động và mô tả văn bản.
- [ ] Không hướng dẫn thao tác điện lưới. Mã Arduino chỉ để hiển thị. Bài bảo mật tập trung vào cơ chế và phòng vệ.
- [ ] Ghi ID, tệp, cách tái hiện, kết quả mong đợi và thực tế. Gửi cảnh báo nghi sai cho người duyệt song ngữ. Không tự nâng trạng thái sau khi kiểm tra tự động đạt.
