# Chiến lược kiểm thử

## Kiểm tra trong CI

Workflow [CI](../../.github/workflows/ci.yml) chạy trên Linux với Node.js 20.19.0 và phiên bản pnpm trong `package.json`. Workflow cài dependency từ lockfile, xác thực nội dung, chạy lint, kiểm tra kiểu, chạy unit test, build và chạy Playwright.

| Bước | Phạm vi |
| --- | --- |
| `pnpm content:validate` | Kiểm tra tính hợp lệ của nội dung bài học |
| `pnpm lint`, `pnpm typecheck` | Kiểm tra mã nguồn và kiểu TypeScript |
| `pnpm test --exclude '**/e2e/**'` | Chạy Vitest trong workspace. Tham số exclude giữ các tệp Playwright ngoài tập test của Vitest |
| `pnpm build` | Kiểm tra build và tạo bản xuất tĩnh |
| `pnpm test:e2e` | Kiểm tra bản xuất tĩnh trên hai kích thước viewport |

## Smoke test

[Bộ smoke test](../../apps/web/e2e/smoke.spec.ts) kiểm tra trang chủ mở danh mục tiếng Việt, điều hướng đến khóa Điện tử, mở và tải lại URL bài Định luật Ohm, chuyển VI/EN và lưu chế độ tối sau khi tải lại. Test cũng bắt lỗi console và ngoại lệ JavaScript. Playwright chạy mobile 390 × 844 và desktop 1440 × 900.

Trong giai đoạn dựng route, bước kiểm tra HTTP 404 đánh dấu test phụ thuộc là `fixme`. Khi route có trong bản xuất, test tự chạy toàn bộ assertion. Xem số lượt `fixme` trong kết quả. Khi các route smoke được hoàn thành, bỏ điều kiện `fixme` để việc mất route trở thành lỗi CI.

Liệt kê test mà không khởi động browser hoặc máy chủ tĩnh.

```sh
pnpm --filter @htw/web exec playwright test --list
```

Chạy smoke test trên Chrome đã cài sau khi tạo bản xuất mới. [ADR 0080](../adr/0080-kiem-thu-ban-xuat-tinh.md) ghi lý do dùng bản xuất tĩnh.

```sh
pnpm build
pnpm test:e2e
```

Để dùng Chromium như CI trên Linux, cài browser và các thư viện hệ thống cần thiết khi môi trường cho phép, rồi chọn browser cho lệnh chạy.

```sh
pnpm --filter @htw/web exec playwright install --with-deps chromium
HTW_PLAYWRIGHT_BROWSER=chromium pnpm test:e2e
```

## Phạm vi kiểm tra MVP

Các đợt kiểm tra bài học bổ sung quiz, bookmark, lưu tiến độ sau reload, điều khiển mô phỏng, lỗi nội dung và renderer dự phòng. Đợt kiểm tra cuối xác minh điều hướng bàn phím, focus, giao diện mobile, URL truy cập trực tiếp và bản xuất tĩnh. Khi đo bundle size hoặc Lighthouse, ghi phiên bản công cụ, điều kiện đo và kết quả thực tế.
