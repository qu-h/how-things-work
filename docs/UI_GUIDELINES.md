# Hướng dẫn giao diện

## Màu sắc và trạng thái

Các biến trong `apps/web/src/app/globals.css` định nghĩa màu cho cả hai giao diện. Dùng utility Tailwind tương ứng trong web và `@htw/ui`.

| Token | Dùng cho |
| --- | --- |
| `page`, `surface` | Nền trang, thẻ và bảng điều khiển |
| `ink`, `muted` | Chữ chính và mô tả phụ |
| `line` | Đường viền và ranh giới |
| `accent`, `accent-hover`, `on-accent` | Nút chính và nội dung trên nút |
| `tint` | Nền phân vùng và trạng thái được chọn |
| `--focus` | Viền focus dùng khi điều hướng bằng bàn phím |

Kèm trạng thái với chữ, hình dạng, gạch chân hoặc biểu tượng có nhãn. Ví dụ, bài đang mở được gạch chân và có `aria-current="page"`. Giữ tương phản tối thiểu 4,5:1 cho chữ thường và 3:1 cho chữ lớn cũng như phần đồ họa cần thiết để nhận biết điều khiển.

## Khoảng cách và chữ

- Dùng thang khoảng cách bội số 4 px. Khoảng cách giữa điều khiển thường là 8–12 px, giữa khối là 16–24 px.
- Chữ nội dung tối thiểu 16 px, chiều cao dòng khoảng 1,6. Nhãn ngắn như mã ngôn ngữ và badge có thể dùng 14 px. Dùng chữ hệ thống hỗ trợ dấu tiếng Việt. Dùng chữ số tabular cho giá trị thay đổi.
- Dùng một `h1` trên mỗi trang và thứ tự đề mục theo cấu trúc nội dung. Cho chữ và điều khiển xuống hàng khi bản dịch dài hoặc người dùng phóng to.

## Điều hướng và điều khiển

- Dùng `header`, `nav`, `main` và các vùng có nhãn. Đặt liên kết bỏ qua điều hướng trước header.
- Mục tiêu tương tác độc lập tối thiểu 44 × 44 px. Giữ viền `:focus-visible` 3 px và đủ khoảng trống quanh nó. Nút biểu tượng cần tên truy cập. Slider hiển thị giá trị và đơn vị cạnh nhãn và đọc chúng qua `aria-valuetext`.
- Dùng tab Radix để điều hướng bằng phím mũi tên và kích hoạt bằng Enter hoặc Space. Dùng drawer Radix để giữ focus khi mở, hỗ trợ Escape và trả focus về nút mở.
- Từ 1024 px, trang bài học dùng ba cột cho danh mục, mô phỏng và tab nội dung. Dưới 1024 px, dùng một cột với danh mục trong drawer. Đặt mô phỏng trước vùng nội dung trong thứ tự đọc.

## Chuyển động và mô phỏng

- Tuân thủ `prefers-reduced-motion`. Tránh hiệu ứng tự chạy trên giao diện. Với mô phỏng cần chuyển động, cho người học tạm dừng, lùi hoặc tiến từng bước.
- Cung cấp mô tả chữ và trạng thái có thể đọc cho canvas hoặc 3D. Giữ điều khiển bàn phím bên ngoài vùng vẽ. Khi không thể hiển thị renderer, mô tả trạng thái và cung cấp nội dung bài học còn dùng được.
