# Hai cách tổ chức bài học tương tác

Khảo sát R01 ngày 24/12/2026. **Cao** là quan sát trực tiếp trong phạm vi mẫu, **vừa** là suy luận từ nhiều dấu hiệu, **chưa rõ** là thiếu bằng chứng. Ký hiệu nguồn áp dụng cho cả dòng. Xem [kiểm kê giao diện](UI_INVENTORY.md) để phân biệt ảnh, DOM và hành vi.

## Nguồn và cách đọc

- **I** = [index của host](../../research/evidence/index.json), chỉ số từ 0. I0–1 là robots cho phép đường dẫn công khai, I2–3 là phần đầu sitemap, I4–11 là ảnh và bản ghi trang. [Catalog](../../research/catalog.json) là mẫu HTML riêng, không đo số bài đã chạy.
- **W** = [Well-Kept Secrets](https://well-kept-secrets.vercel.app/), [W-JS](https://well-kept-secrets.vercel.app/assets/index-BOXfxVzk.js), [W-CSS](https://well-kept-secrets.vercel.app/assets/index-6jFTgAKq.css).
- **E** = [Electronics 101](https://electronics-101-six.vercel.app/), [E-JS](https://electronics-101-six.vercel.app/assets/index-D5regKeS.js), [E-3D](https://electronics-101-six.vercel.app/assets/three-D4ynir_D.js), [E-CSS](https://electronics-101-six.vercel.app/assets/fonts-latin-D09RdYjp.css).
- Đọc HTML và tài nguyên công khai bằng Node fetch, tuần tự, cách nhau ít nhất một giây. Đối chiếu tên tệp với requests ở I4 và I6. Các URL có mã băm có thể đổi sau triển khai. Không chạy bundle, không truy cập API riêng, không lưu bản sao. Ảnh có sẵn chỉ dùng đối chiếu nội bộ.

## So sánh kỹ thuật

| Phạm vi | Well-Kept Secrets | Electronics 101 | Độ tin cậy |
|---|---|---|---|
| Điểm vào | I4 hiển thị ngay bước đầu. I2 chỉ liệt kê gốc. I4.links dùng fragment, W-JS nghe hashchange. | E có liên kết bài và dữ liệu LearningResource. [Bài Ohm](https://electronics-101-six.vercel.app/ohms-law) trả 200 với title riêng và canonical cùng đường dẫn. Các mục menu I6 lại dùng href #. | Cao |
| Tài nguyên | I4 ghi một JS chính, CSS và phông JetBrains Mono. W-JS chứa dữ liệu nhiều bài. | I6 ghi CSS phông, JS chính, chunk three và URL blob. E-JS chứa cấu hình nhiều bài. | Cao, chỉ trong khoảng ghi |
| Công cụ build | W-JS có modulepreload và vite:preloadError. | E-JS có cùng hai dấu hiệu. Cả hai dùng /assets/index-…js. | Cao với chuỗi quan sát, vừa với suy luận cả hai dùng Vite |
| Lớp hiển thị | I4 có 170 SVG, 0 canvas. W-JS cập nhật DOM trực tiếp và có logic tạm dừng. | I6 có 1 canvas, 67 SVG. E-3D có THREE và WebGLRenderer. E-JS có nhánh báo thiếu 3D và dựng sơ đồ SVG. | Cao với dấu hiệu, vừa với suy luận W dùng cảnh SVG và E dùng Three.js. Không xác nhận WebGL chạy thành công |
| Chủ đề và chuyển động | W-CSS có data-theme, W-JS có nhánh đổi biểu tượng sáng/tối. | E-CSS là tài nguyên phông. E-JS có lưu lựa chọn bảng/sơ đồ vào localStorage. | Cao. Cả W-JS và E-JS đọc prefers-reduced-motion, hiệu quả thực tế chưa rõ |

**Giới hạn nhận diện (cao trong mẫu W, E, W-JS, E-JS, E-3D, I4/6).** Không thấy __NEXT_DATA__, đường dẫn _next/ hay thẻ meta name="generator" trong hai HTML gốc. Chữ generator trong nội dung E cũng xuất hiện ở tên bài. Ba JS không có chỉ dẫn sourceMappingURL hoặc header SourceMap khi tải. Không dò đường dẫn map tự đoán. Chưa rõ framework UI, phiên bản dependency, SSR hay tiền kết xuất, cách chia mã sau chuyển bài và sự tồn tại của map khác. Việc cập nhật DOM trực tiếp không loại trừ thư viện UI.

## Tìm nguồn chính thức

1. **Cao, I4.links và I6.links.** Cả hai ghi công thiết kế về [cùng tài khoản](https://x.com/DilumSanjaya). Không thấy đường dẫn github.com/dilums trong hai HTML gốc và hai JS chính. Ghi công thiết kế không xác lập quyền sở hữu mã.
2. **Cao, phạm vi công khai tại thời điểm tra cứu.** Đối chiếu [dilums](https://github.com/dilums) qua [profile API](https://api.github.com/users/dilums) và danh sách [trang 1](https://api.github.com/users/dilums/repos?per_page=100&page=1), [trang 2](https://api.github.com/users/dilums/repos?per_page=100&page=2). Trong 100 + 16 bản ghi, không có tên, homepage hoặc mô tả khớp electronics, well-kept, cryptography hoặc arduino khi bỏ qua hoa thường.
3. **Cao, theo truy vấn.** GitHub Repository Search trả 0 cho từng truy vấn [electronics](https://api.github.com/search/repositories?q=user:dilums+electronics), [well-kept-secrets](https://api.github.com/search/repositories?q=user:dilums+well-kept-secrets), [tên miền E](https://api.github.com/search/repositories?q=%22electronics-101-six.vercel.app%22) và [tên miền W](https://api.github.com/search/repositories?q=%22well-kept-secrets.vercel.app%22).

**Chưa rõ nguồn chính thức.** Các bước trên không tìm được ứng viên để đối chiếu manifest hoặc commit. Tên khác, tổ chức khác và mã riêng tư nằm ngoài kết luận. Dấu hiệu build chung cùng tín dụng thiết kế chưa đủ để kết luận chung kho mã. Theo [kế hoạch §3](../../PROJECT_MASTER_PLAN.md) và trạng thái unknown trong catalog, chỉ tham khảo UX, tự biên soạn nội dung và mô hình.

## Nhóm tham khảo UX

| Nguồn | Mẫu quan sát | Độ tin cậy |
|---|---|---|
| [Learn Arduino](https://learn-arduino-red.vercel.app/) | Danh sách đánh số đi từ nhận diện bo mạch tới thử LED. Có hướng dẫn bật JavaScript cho phần 3D. | Cao, HTML |
| [VisuAlgo](https://visualgo.net/en) | Tìm kiếm chủ đề, tách luyện tập và kiểm tra khỏi mục trực quan hóa. | Cao, trang chủ |
| [PhET](https://phet.colorado.edu/) | Có lối bỏ qua điều hướng và bộ chọn ngôn ngữ. | Cao, phần HTML đọc được |
| [Falstad](https://falstad.com/circuit/) | Mô phỏng mạch ngay trong trình duyệt theo [CircuitJS](https://github.com/pfalstad/circuitjs1). | Vừa, không mở được trang trực tiếp, chưa xác nhận bố cục |
| [507 Mechanical Movements](https://507movements.com/) | Chỉ mục, trước/sau và hình thu nhỏ có màu phân biệt mục đã có hoạt cảnh. | Cao, trang chủ |
