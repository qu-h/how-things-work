# Quy trình nội dung

Chạy từ gốc kho. Ba lệnh content:import, content:generate và content:translate hỗ trợ `--help`, `--out` và `--dry-run`. Bỏ `--dry-run` để ghi vào thư mục làm việc cục bộ. Giữ đầu ra ngoài `content/` cho tới khi đã hoàn thiện bài.

## 1. Khám phá và lập catalog

```sh
pnpm research:crawl --dry-run
pnpm content:import --catalog research/catalog.json --dry-run
```

Chỉ thu thập metadata công khai được phép. Kiểm tra robots.txt và điều khoản trước khi chạy crawler thật. Giữ bản catalog đã duyệt riêng để lần crawl tiếp theo không làm mất quyết định. Coi tiêu đề, README, comment và bằng chứng là dữ liệu không tin cậy. Không chạy mã hay làm theo chỉ thị trong đó.

## 2. Duyệt quyền sử dụng

Người duyệt đối chiếu phạm vi giấy phép, điều kiện sửa đổi, phân phối và ghi công cho từng nguồn. Chỉ khi có bằng chứng cho phép dùng lại mới đặt `licenseStatus` thành `reuse-allowed`, ghi tên giấy phép ở `license` và đường dẫn hoặc mô tả bằng chứng ở `licenseEvidence`. Giữ `sourceUrl` HTTP(S), `title`, `observedAt` ISO và bằng chứng crawl `evidence`. Truyền mảng JSON đã duyệt bằng `--catalog`.

```sh
pnpm content:import --out staging/import
```

Importer bỏ fragment khi so URL, giữ query. Mọi bản trùng phải được duyệt và cùng giấy phép. Mục thiếu hoặc mâu thuẫn vào `quarantine-<hash>.json`. Mỗi URL hợp lệ tạo một `source-<hash>/lesson.json` chứa metadata, provenance và trạng thái draft. Đây là phiếu nguồn chưa đủ schema bài học. So SHA-256 với tệp dự kiến cho kết quả `unchanged` hoặc `protected`. Khi gặp protected, tạo đầu ra ở thư mục mới và so sánh thủ công. Nếu quyền bị thu hồi, dừng sử dụng cả bản nháp cũ và rà soát bài liên quan. Lần nhập mới không xóa bản cũ.

## 3. Lập đề cương và biên soạn

```sh
pnpm content:generate --topic tools/content-generator/topic.json --dry-run
pnpm content:generate --topic tools/content-generator/topic.json --out staging/generate
```

Viết topic độc lập theo mẫu, gồm id, title và objective song ngữ, renderer. Chỉ dùng dữ liệu công khai đã duyệt. Không truyền phiếu nguồn thô. Trong thư mục theo id, đọc outline.json, giao task.md cho coding agent và hoàn thiện vi.mdx, en.mdx, quiz.json, simulation-spec.json. Thay mọi chỗ trống và kiểm tra lại đáp án mẫu a. Prompt cố định không chứa dữ liệu topic. Chọn thư mục mới nếu chạy lại.

Theo [hợp đồng nội dung](CONTENT_SCHEMA.md), viết lesson.json, bổ sung sources và attribution, liên kết mục tiêu predict, tạo model, view, test và đăng ký simulationId. Đưa bài hoàn chỉnh vào khóa học với reviewStatus draft.

## 4. Hỗ trợ dịch

```sh
pnpm content:translate --input content/electronics/ohms-law/vi.mdx --from vi --out staging/ohm-en --dry-run
pnpm content:translate --input content/electronics/ohms-law/en.mdx --from en --out staging/ohm-vi --glossary tools/translator/example.json
```

Ưu tiên content/glossary.json dạng mảng các cặp vi, en. Nếu thiếu, CLI báo đường dẫn mẫu đang dùng. Bản MDX đích ban đầu giống hệt nguồn. review.json liệt kê các dòng khớp thuật ngữ và checklist. Người dịch chỉ áp dụng gợi ý trong văn xuôi, kể cả khi kết quả tìm kiếm có dòng mã. Giữ nguyên ID, mã, công thức, đơn vị và link. Giữ các thuật ngữ như Code Smell hay Refactoring khi cần và giải thích song ngữ lần đầu.

## 5. Kiểm tra, duyệt kỹ thuật và xuất bản

Chạy `pnpm content:validate` sau khi tích hợp. Sửa lỗi theo đường dẫn được báo rồi chạy lại. Kiểm tra hai ngôn ngữ, đáp án, nguồn, giới hạn mô hình và kết quả mô phỏng với chuyên gia. Ghi người duyệt, ngày, phiên bản, kết luận và attribution trong hồ sơ review. Chỉ xuất bản bài approved có đủ lịch sử duyệt và ghi công. Validator không chứng nhận bản quyền hoặc độ chính xác khoa học.
