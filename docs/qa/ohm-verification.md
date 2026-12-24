# Q02 · Kiểm tra độc lập bài Định luật Ohm

Ngày 24/12/2026, tester2. Phạm vi gồm rà soát test model, chạy test web và viết spec cho bản xuất tĩnh. Host phụ trách chạy trình duyệt.

## Giá trị đối chiếu

Trong mạch kín lý tưởng, I = V/R (A), P = VI (W). Đổi sang mA bằng cách nhân I với 1.000. Mạch hở không có dòng điện qua điện trở.

| V (V) | R (Ω) | Công tắc | I (mA) | P (W) |
| ---: | ---: | --- | ---: | ---: |
| 5 | 100 | Đóng | 50 | 0,25 |
| 6 | 100 | Đóng | 60 | 0,36 |
| 6 | 10 | Đóng | 600 | 3,6 |
| 24 | 10 | Đóng | 2.400 | 57,6 |
| 24 | 10 | Mở | 0 | 0 |

Đã đọc `packages/simulation-engine/src/models/ohms-law/index.test.ts`. Test mặc định kiểm tra 0,05 A và 0,25 W. Vòng lặp kiểm tra IR = V và P = I²R trên 25 mức điện áp × 100 mức điện trở, gồm R nhỏ nhất 10 Ω. Vì R > 0, hai đẳng thức tương đương với công thức trên. Có test mở mạch ở 24 V, 10 Ω và từ chối R bằng 0 hoặc âm. Reset model giữ tham số. Nút Reset của bài học khôi phục mặc định qua learning-engine. Chỉ rà soát mã test model vì phạm vi thay đổi thuộc web.

## Kết quả tại sandbox

Đặt `$env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'` trước các lệnh pnpm.

| Lệnh | Kết quả |
| --- | --- |
| `pnpm --filter @htw/web exec vitest run --pool=threads --configLoader runner` | Lần đầu registry chưa tìm thấy view observer-pattern. Chạy lại khi tệp xuất hiện đạt 5/5 trong 2 tệp, gồm tích hợp Ohm bằng jsdom. |
| `pnpm --filter @htw/web exec tsc --noEmit --incremental false` | Đạt |
| `pnpm --filter @htw/web exec eslint e2e/browser-test.ts e2e/smoke.spec.ts e2e/ohms-law.spec.ts` | Đạt |

Chưa ghi nhận lỗi sản phẩm có thể tái hiện trong phạm vi đã chạy. Lỗi import tạm thời đã hết khi chạy lại cùng lệnh. Chưa có kết quả trình duyệt.

## Host chạy trên bản xuất có bật bài nháp

1. HOST-CHECK `pnpm --filter @htw/web build`
2. HOST-CHECK `pnpm --filter @htw/web exec playwright test e2e/smoke.spec.ts e2e/ohms-law.spec.ts --project=desktop --project=mobile`

Smoke kiểm tra số đo sau tải lại. Spec Ohm kiểm tra VI/EN, bàn phím, hai thanh trượt, công tắc, Reset, phản hồi và điểm quiz, đánh dấu, tiến độ, bố cục 390 px và lỗi console. Khi rời bài qua liên kết trang chủ, spec kiểm tra SVG animate đã bị gỡ. Bộ đếm RAF theo dõi callback đăng ký trên route bài học và các callback chúng đăng ký tiếp. Một callback thử xác nhận bộ đếm hoạt động vì hiệu ứng dây dẫn dùng SVG. Sau hai khung hình chuyển tiếp, bộ đếm phải giữ nguyên qua tám khung hình tiếp theo trong cùng tài liệu. Phép đo này chỉ bao phủ khoảng quan sát đó.
