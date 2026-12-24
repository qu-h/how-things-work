# Báo cáo lấy nguồn và trích dữ liệu — 2026-12-24

## Kết quả

- Task: `htw-source-recovery`.
- Trạng thái: hoàn thành lấy tài nguyên công khai và xuất dữ liệu trong phạm vi dưới đây. Chưa nhập vào ứng dụng.
- Thư mục kết quả: [research/source-snapshots/2026-12-24T07-33-35-084Z/](../../research/source-snapshots/2026-12-24T07-33-35-084Z/).
- Đã kiểm tra SHA-256 của **429 tệp gốc**, tổng **41.132.880 byte**, và cú pháp của **152 tệp JavaScript định dạng lại**. Xem [verification.json](../../research/source-snapshots/2026-12-24T07-33-35-084Z/verification.json).
- Có 254 tệp trong đồ thị tài nguyên được chọn cho EN/VI và 175 tệp bổ sung đã tải ở lượt khảo sát rộng hơn. Manifest giữ URL và hash của cả hai nhóm. Các tài nguyên UI dùng chung có thể bao gồm ngôn ngữ khác.
- Thư mục `research/source-snapshots/` hiện được `.gitignore` loại khỏi Git; các bản tải về và dữ liệu trích xuất tồn tại cục bộ tại đường dẫn trên.

| Site | Dữ liệu bài học đã tách | Phần bổ sung | Tệp nên mở |
|---|---|---|---|
| Electronics 101 | **68/68 bài** theo catalog | Metadata, tham số và cấu hình mô phỏng tĩnh | [lessons.json](../../research/source-snapshots/2026-12-24T07-33-35-084Z/electronics-101-six.vercel.app/lessons.json) |
| Designed to Scale | **40/40 bài** theo catalog | **23 thực hành, 6 blueprint, 13 cheatsheet** | [lessons.json](../../research/source-snapshots/2026-12-24T07-33-35-084Z/designed-to-scale.vercel.app/lessons.json), [practice.json](../../research/source-snapshots/2026-12-24T07-33-35-084Z/designed-to-scale.vercel.app/practice.json), [blueprints.json](../../research/source-snapshots/2026-12-24T07-33-35-084Z/designed-to-scale.vercel.app/blueprints.json), [cheatsheets.json](../../research/source-snapshots/2026-12-24T07-33-35-084Z/designed-to-scale.vercel.app/cheatsheets.json) |
| Learn Arduino | **16/16 bài** theo catalog | Cấu hình, nội dung và ví dụ code có thể đọc dưới dạng literal | [lessons.json](../../research/source-snapshots/2026-12-24T07-33-35-084Z/learn-arduino-red.vercel.app/lessons.json) |
| Well-Kept Secrets | **80/80 bài**, **934 bước** theo allowlist (bổ sung 29 bài ngày 2026-12-24, theo yêu cầu của chủ dự án) | Chỉ dữ liệu literal; bundle đầy đủ không lưu | [selected-lessons.json](../../research/source-snapshots/2026-12-24T07-33-35-084Z/well-kept-secrets.vercel.app/selected-lessons.json) |

Tổng cộng đã có bản ghi cho **175 bài học**, cùng **42 mục thực hành/blueprint/cheatsheet**. Số bài khớp catalog không có nghĩa toàn bộ hành vi tương tác đã chuyển thành JSON: hàm vẽ, callback, lời gọi hàm, spread và biểu thức không thể xác định tĩnh được bỏ qua. Mỗi bản ghi có `omittedExpressions`; các tệp bài học ghi `completeLessonExport: false`. Mã tương tác của ba site đầu vẫn có trong các bundle gốc đã tải.

## Nguồn và quyền sử dụng

Người dùng xác nhận có quyền sử dụng lại, sau đó xác nhận phạm vi **“toàn bộ”** cho bốn site, mã, nội dung, tài sản, sửa đổi/dịch và phân phối trong How Things Work. [source-permission.json](../../research/source-permission.json) lưu câu trả lời và phạm vi câu hỏi; một bản sao nằm trong thư mục kết quả. Đây là xác nhận của người dùng, chưa xác minh độc lập; giấy phép công khai vẫn là `unknown`. Giữ thông báo gốc và ghi nguồn.

Các site đã được đọc robots.txt trước khi lấy tài nguyên. Requests cùng site cách nhau ít nhất một giây, có timeout, retry có backoff, giới hạn số tệp/dung lượng và dừng khi gặp từ chối truy cập. Không đi theo redirect, không dùng tài khoản đăng nhập, không chạy bundle tải về. Công cụ chỉ theo các tham chiếu tài nguyên công khai mà nó nhận diện được, cùng origin; không tải audio/video.

[Báo cáo kiểm tra entrypoint](../../research/source-inspection/2026-12-24T07-31-56-588Z.json) ghi HTTP, robots, URL bundle, dấu vết build và hash của bốn site. [Đối chiếu GitHub](../../research/source-inspection/repository-search-2026-12-24.json) không tìm thấy kho khớp trong 116 kho công khai của `dilums` theo tên, mô tả hoặc homepage. Kết quả này không loại trừ kho có tên khác, thuộc tổ chức khác hoặc kho riêng tư.

## Cách đọc thư mục kết quả

- `manifest.json`: URL gốc, đường dẫn cục bộ, SHA-256, sự kiện HTTP/cache, phạm vi và kết quả đồ thị được chọn.
- `<site>/original/`: HTML, JavaScript, CSS, phông và các tài nguyên công khai đã tải.
- `<site>/readable/`: JavaScript được định dạng lại bằng TypeScript AST printer. Vẫn giữ tên biến đã minify; không phải source TypeScript/Vite nguyên bản.
- `<site>/literal-records.json`: các object literal trích được, bao gồm cả metadata/UI ngoài bài học.
- `<site>/lessons.json`: bản ghi đã đối chiếu ID hoặc tiêu đề với catalog. Chọn bản ghi chứa nhiều dữ liệu tĩnh nhất khi có nhiều ứng viên.
- `extraction-summary.json`, `verification.json`: số lượng xuất và kết quả kiểm tra.

Không thấy khai báo `sourceMappingURL` trong các JavaScript đã lưu; các entrypoint được kiểm tra cũng không có khai báo source map qua header. Không dò tên `.map` tự đoán, không tái tạo cấu trúc dự án, tên biến hoặc đoạn mã còn thiếu.

## Phạm vi chưa lấy hoặc chưa xác minh

- Well-Kept Secrets: ban đầu chỉ xuất 51 ID trong allowlist. Sau đó, chủ dự án yêu cầu bổ sung 29 bài còn lại. Lần chạy lại `research:recover` có cùng SHA-256 bundle và giữ nguyên dữ liệu 51 bài cũ. Các bài có chủ đề tấn công chỉ được biên soạn ở mức cơ chế và phòng thủ, xem docs/CONVERSION_GUIDE.md. Ghi chú gốc: của công cụ, không lưu bundle đầy đủ. Không hỗ trợ thu thập phần hướng dẫn phá hoặc đánh giá độ khó của cơ chế mật mã. 29 bài ngoài danh sách chưa được xuất; một số chưa được đánh giá riêng để tách phần có thể hỗ trợ.
- Đồ thị hoàn tất chỉ là các tham chiếu cùng origin được công cụ nhận diện trong phạm vi EN/VI. Không đồng nghĩa đã ghi lại mọi nhánh giao diện, URL tính động hoặc tài nguyên ngoài origin. Các bản dịch tải theo bài ở ngôn ngữ khác không được lấy đầy đủ.
- Fragment bài học trong catalog chưa được chạy lại trên trình duyệt. Learn Arduino có các URL `#lesson-4`… trong catalog cũ; giữ chúng ở `catalogSourceUrl`, xuất ID thật đọc được từ dữ liệu như `knob`, `rgb`, `sensor` trong `data.id`. Chưa thay catalog bằng URL suy đoán. Electronics đã đối chiếu các đường dẫn với HTML tải được.
- Các tệp nghiên cứu chưa đáp ứng schema lesson của How Things Work; chưa dịch nội dung, dựng lại mô phỏng, tạo quiz hay thay đổi registry. Trạng thái review của nội dung ứng dụng được giữ nguyên.

## Tệp công cụ và cách chạy lại

Không cần cài thêm dependency. Dùng dependency có sẵn của workspace; phiên này quan sát Node `24.14.1`, pnpm `12.28.0`, TypeScript `5.9.3`.

```powershell
$env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'
pnpm research:inspect --dry-run
pnpm research:inspect
pnpm research:snapshot --dry-run
pnpm research:snapshot
# Bổ sung tài nguyên, tái sử dụng và kiểm tra hash tệp đã tải:
pnpm research:snapshot --resume 2026-12-24T07-33-35-084Z
pnpm research:recover research/source-snapshots/2026-12-24T07-33-35-084Z
node tools/source-recovery/verify.mjs research/source-snapshots/2026-12-24T07-33-35-084Z
```

Trên Linux, đặt biến bằng `export PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Lệnh snapshot mới tạo thư mục theo thời điểm; thay đường dẫn cho lệnh recover/verify tương ứng. Lệnh recover đọc lại bundle Well-Kept Secrets trong bộ nhớ để xuất allowlist, nên cần kết nối mạng; không thực thi mã nguồn đó.

## Kiểm tra đã chạy

- `pnpm --filter @htw/crawler typecheck`: đạt.
- `pnpm --filter @htw/crawler exec vitest run --pool=threads --configLoader runner`: **24/24 đạt**.
- `node --test tools/source-recovery/static-data.test.mjs`: **4/4 đạt**; có kiểm tra không thực thi callback, chặn vòng tham chiếu và giải quyết biến theo lexical scope.
- Chạy tải thật và xuất dữ liệu thật: hoàn tất trong phạm vi được chọn, không có sự kiện từ chối truy cập ở bản manifest cuối.
- Kiểm tra dữ liệu: **429/429 hash khớp**, **152/152 JavaScript định dạng lại parse được**; các bộ 68/40/16 bài, 51 bài chọn lọc, 594 bước, 23 thực hành, 6 blueprint và 13 cheatsheet đều khớp số lượng mong đợi.
- `git diff --check` trên các tệp đã sửa được theo dõi: đạt; **20 liên kết cục bộ** trong ba tài liệu nghiên cứu liên quan trỏ tới đường dẫn tồn tại.
- Không chạy build Next.js, không cài dependency, commit, push hoặc deploy.

Tệp thay đổi gồm ba lệnh research trong `package.json`, công cụ và kiểm thử mới trong `tools/crawler/` và `tools/source-recovery/`, hồ sơ trong `research/`, cập nhật liên kết/quyền trong `CURRICULUM_INVENTORY.md` và `SOURCE_LICENSES.md`, cùng báo cáo này. Không sửa `docs/PROGRESS.md` hoặc `docs/DECISIONS.md`; host có thể dùng báo cáo để cập nhật.
