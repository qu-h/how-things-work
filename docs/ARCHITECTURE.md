# Kiến trúc How Things Work

MVP tạo các trang tĩnh với Next.js App Router và pnpm workspace. Trình duyệt chạy mô phỏng, quiz và lưu tiến độ ngay trên thiết bị. Bản xuất tĩnh dùng HTML, CSS, JavaScript và asset có thể phục vụ từ static hosting. [ADR 0001](adr/0001-static-export-locale-routing.md) mô tả cách sinh route theo ngôn ngữ.

## Các package

| Package | Trách nhiệm | Phụ thuộc nội bộ |
| --- | --- | --- |
| `packages/content-schema` | Schema Zod, kiểu TypeScript suy ra từ schema, kiểm tra liên kết giữa các tệp | — |
| `content` (`@htw/content`) | Mọi thứ riêng của từng bài: manifest, bài giảng, quiz, model, view, dữ liệu trình phát | `simulation-engine`, `renderer-2d`, `renderer-graph`, `ui` |
| `packages/simulation-engine` | Contract mô phỏng và lõi TypeScript thuần cho model của các bài. Model cung cấp trạng thái xác định cùng các thao tác khởi tạo, reset, đặt tham số, tiến thời gian hoặc bước, snapshot và dispose | — |
| `packages/learning-engine` | Tải bài, điều phối bước học, locale, điều hướng, state và tiến độ | `content-schema`, `simulation-engine` |
| `packages/renderer-2d` | View React hiển thị snapshot bằng SVG/Canvas | `simulation-engine` |
| `packages/renderer-graph` | View React hiển thị đồ thị và luồng trạng thái | `simulation-engine` |
| `packages/ui` | Thành phần giao diện dùng chung | — |
| `apps/web` | Ghép dữ liệu, nội dung MDX, chrome của bài, quiz, controls và registry để tạo trang | Các package trên |

Hợp đồng dữ liệu đi từ `content-schema → learning-engine → apps/web`. Chiều import đi từ bên tiêu thụ về bên cung cấp. Model mô phỏng chạy được ngoài React và DOM. Renderer nhận snapshot và hiển thị trạng thái. Learning engine hoặc lớp giao diện chuyển thao tác của người học thành lời gọi model qua contract; công thức, quy tắc cập nhật và kiểm tra vật lý nằm trong model.

## Quy ước theo bài học

| Thành phần | Vị trí |
| --- | --- |
| Danh mục khóa và thứ tự module/bài | `content/<course>/course.json` |
| Manifest, bài giảng hai ngôn ngữ, quiz, asset | `content/<course>/<id>/{lesson.json,vi.mdx,en.mdx,quiz.json,assets/}` |
| Model | `content/<course>/<id>/model/index.ts`, import qua `@htw/content/<course>/<id>/model` |
| View | `content/<course>/<id>/view/index.tsx`, import qua `@htw/content/<course>/<id>/view` |
| Dữ liệu trình phát khôi phục (sinh tự động) | `content/<course>/<id>/player/{lesson.js,vi.json}`, nối trong `content/<course>/player.tsx` |
| Điểm nối view vào ứng dụng | Một entry lazy-load cho bài trong `apps/web/src/simulations/registry.ts` |

`lesson.json` có thể khai báo loại renderer `3d` cho hợp đồng dữ liệu. Renderer 3D thuộc giai đoạn sau MVP. Cấu trúc thư mục và quy tắc manifest nằm trong [ADR 0003](adr/0003-content-layout.md), [ADR 0014](adr/0014-lesson-colocation.md) và [CONTENT_SCHEMA.md](CONTENT_SCHEMA.md).

## Từ nội dung đến trang tĩnh

1. Adapter build-time trong learning engine đọc JSON và hai tệp MDX. Validator nhận dữ liệu đã đọc cùng danh sách khóa từ simulation registry, rồi trả lỗi kèm đường dẫn và gợi ý sửa. Các bước đọc tệp và xử lý lỗi I/O thuộc adapter.
2. App Router sinh trước tham số route theo locale và danh mục có thể xuất bản. Bài `draft` mặc định bị loại khỏi danh mục xuất bản. Web chỉ biên dịch MDX tin cậy trong Git ở build time. [ADR 0002](adr/0002-trusted-build-time-mdx.md)
3. Trang tĩnh truyền manifest và cấu hình cần thiết cho giao diện tương tác. `simulationId` tra cứu khóa trong registry khai báo trong source. Registry lazy-load view bằng đường dẫn do lập trình viên viết. [ADR 0004](adr/0004-simulation-registry-allowlist.md)
4. Trình duyệt điều khiển model, chấm quiz và lưu bookmark/tiến độ theo ID ổn định của bài. [ADR 0005](adr/0005-local-progress.md)
