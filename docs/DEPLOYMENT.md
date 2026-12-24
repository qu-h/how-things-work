# Triển khai How Things Work dưới dạng website tĩnh

**Chỉ công bố nội dung của `apps/web/out/` sau khi build thành công.** Với cấu hình hiện tại, đặt `index.html` của thư mục này ngay tại gốc tên miền. Máy chủ chỉ cần phục vụ tệp qua HTTPS.

## Tạo bản xuất

Từ gốc workspace đã có dependency, dùng Node 20.19+ và pnpm 12. Chạy từng lệnh và dừng khi có lỗi.

```sh
pnpm content:validate
pnpm build
pnpm test:e2e
```

Chạy các bước này trên máy build hoặc CI có trình duyệt cho E2E. Xem [README](../README.md) để chuẩn bị môi trường. Không phát hành lại thư mục cũ nếu build lỗi.

[`next.config.ts`](../apps/web/next.config.ts) đặt `output: "export"`, `trailingSlash: true` và `images.unoptimized: true`. Script build của web chạy tiếp [postbuild](../apps/web/scripts/postbuild.mjs) để tạo bản sao tên phẳng cho tệp prefetch bị tách thành thư mục trên Windows. Chạy riêng `next build` sẽ bỏ qua bước này. Giữ nguyên `_next/`, các tệp `.txt` (kể cả `__next.*`), ảnh, phông chữ và `404.html`. Phát hành đồng bộ HTML và tài nguyên của cùng một bản build.

Không đưa cả repo, `.git/`, `.env*`, khóa, mã nguồn, `content/`, `research/`, `node_modules/`, `.next/`, nhật ký hay báo cáo kiểm thử lên máy chủ tĩnh. Kiểm tra cả tệp sao chép từ `public/`, source map và dữ liệu nhúng trong HTML/JS. Mọi thứ trong bản xuất đều có thể đọc công khai.

## Kiểm tra đường dẫn trực tiếp

Sau E2E, chạy từ gốc repo và dừng bằng Ctrl+C khi xong.

```sh
node apps/web/e2e/serve-export.mjs 3291
```

Mở đường dẫn dưới đây tại `http://127.0.0.1:3291` trong tab mới rồi tải lại. Để kiểm tra mã HTTP mà không tự đi theo chuyển hướng, chạy lệnh sau ở terminal thứ hai (PowerShell hoặc Bash).

```sh
node -e "for (const p of ['/','/vi/courses/electronics/','/vi/lessons/ohms-law','/vi/lessons/ohms-law/','/en/lessons/ohms-law/','/vi/lessons/ohms-law/index.txt','/vi/lessons/missing/']) fetch('http://127.0.0.1:3291'+p,{redirect:'manual'}).then(r=>console.log(p,r.status,r.headers.get('location')))"
```

Kết quả GET trên bản xuất có sẵn khi soạn hướng dẫn, đối chiếu nội dung phản hồi thành công với tệp trên đĩa.

| Đường dẫn | Kết quả cục bộ |
| --- | --- |
| `/`, `/vi/courses/electronics/` | 200, đúng `index.html` của từng thư mục |
| `/vi/lessons/ohms-law` và `/vi/lessons/ohms-law/` | Cả hai trả 200, cùng `vi/lessons/ohms-law/index.html`, không chuyển hướng |
| `/en/lessons/ohms-law/` | 200, đúng HTML tiếng Anh |
| `/vi/lessons/ohms-law/index.txt` | 200, đúng tệp dữ liệu |
| `/vi/lessons/missing/` | 404 |

Dùng URL có dấu `/` cuối cho trang. Bật phục vụ `index.html` theo thư mục. Nhà cung cấp có thể chuyển hướng URL thiếu dấu `/` sang URL chuẩn trước khi trả 200. Giữ nguyên URL tệp có phần mở rộng. Cấu hình trang lỗi `404.html` với mã 404, tránh quy tắc SPA trả trang chủ cho mọi URL. Trên bản xem trước, kiểm tra lại bảng, chuyển ngôn ngữ và mở bài từ khóa học. Trong Network, xác nhận JS, CSS và prefetch trả đúng loại dữ liệu, kể cả khi tải lại.

## Nếu đặt dưới đường dẫn con

Ví dụ với GitHub Pages tại `/<repo>/`, thêm `basePath: "/how-things-work"` vào đối tượng cấu hình nếu repo tên `how-things-work`, rồi build lại. Không thêm dấu `/` cuối vào giá trị này. Gắn nội dung `out/` tại đúng tiền tố một lần. [Next.js](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath) ghi tiền tố vào bundle lúc build và tự áp dụng cho `next/link`.

**Cần rà soát mã trước khi dùng đường dẫn con.** Liên kết HTML trong `apps/web/src/app/(entry)/page.tsx` hiện trỏ từ gốc tên miền. Sửa cả liên kết thủ công, chuyển hướng và URL ảnh tuyệt đối từ gốc để giữ tiền tố. Kiểm tra `/how-things-work/`, `/how-things-work/vi/lessons/ohms-law/` và `/how-things-work/_next/` (mở một tệp JS thực tế) trên máy chủ gắn đúng tiền tố. Máy chủ E2E ở trên phục vụ tại gốc.

## Chọn dịch vụ có gói miễn phí

Trước mỗi lần phát hành, kiểm tra lại **điều khoản sử dụng, đối tượng được miễn phí, hạn mức build, số lượng và kích thước tệp, lưu lượng và chi phí vượt hạn mức**. Với dịch vụ tự build, chọn gốc monorepo, lệnh `pnpm build` và thư mục xuất `apps/web/out`.

| Dịch vụ | Thiết lập và tài liệu chính thức |
| --- | --- |
| GitHub Pages | Dùng [GitHub Actions cho Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) để đóng gói trực tiếp `apps/web/out`, giữ `_next` và bỏ qua Jekyll. Kiểm tra đường dẫn con và [giới hạn Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). GitHub Free yêu cầu repo công khai cho Pages. |
| Cloudflare Pages | Chọn [Next.js Static HTML Export](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/), điều chỉnh lệnh và thư mục theo monorepo. Xem [giới hạn Pages](https://developers.cloudflare.com/pages/platform/limits/). |
| Netlify | Đặt [Build command và Publish directory](https://docs.netlify.com/build/configure-builds/overview/) như trên. Kiểm tra [gói Free](https://www.netlify.com/pricing/). |
| Vercel | Chọn Other và đặt [Build Command, Output Directory](https://vercel.com/docs/builds/configure-a-build) cho bản tĩnh. [Hobby](https://vercel.com/docs/plans/hobby) dành cho mục đích cá nhân, phi thương mại. |

## Chính sách bảo mật nội dung (CSP)

Đặt header HTTP trên máy chủ hoặc CDN có hỗ trợ tùy chỉnh header. Bản xuất tĩnh không chạy `headers()` của Next.js. Thử trước trên bản xem trước với một dòng sau.

```http
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' 'unsafe-inline'; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'
```

HTML bài Ohm có script nội tuyến của Next.js và thuộc tính style. Mẫu này cho phép chúng, chặn mã từ máy chủ khác khi thực thi và không cấp quyền eval. Quyền chạy script nội tuyến làm giảm khả năng chống XSS. Để siết chặt, thay `'unsafe-inline'` trong `script-src` bằng danh sách hash SHA-256 của từng script nội tuyến theo trang, tính lại sau mỗi build và tránh để CDN sửa HTML.

Kiểm tra header trên phản hồi HTML, mở Console, tải lại bài, đổi giao diện, thao tác mô phỏng và làm quiz. Xử lý vi phạm trước khi đổi tên header thành `Content-Security-Policy` rồi kiểm tra lại. Chế độ Report-Only chỉ cảnh báo. Máy chủ E2E không tự thêm CSP.
