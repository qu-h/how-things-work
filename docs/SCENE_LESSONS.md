# Chuyển bản trích thành bài học theo cảnh

Đọc [hướng dẫn chuyển đổi](CONVERSION_GUIDE.md) trước. Dùng [Caching](../packages/simulation-engine/src/models/caching/scene.ts) cho chỉ số số học và [Sessions & Cookies](../packages/simulation-engine/src/models/sessions-cookies/scene.ts) cho chỉ số định tính.

## 1. Lập bảng bước

Tra `research/conversion/plan.json` theo lessonId. Giữ courseId, moduleId và thứ tự trong kế hoạch. Đọc `records[].data` cùng `sources` trong brief. Mỗi bước nguồn tương ứng một bước trong `scene.steps`. Chọn id ngắn, duy nhất, ổn định. Chép đúng dãy id vào `lesson.json.steps`. Đặt renderer là `graph`, simulationId bằng lessonId, parameters là `[]` và reviewStatus là `draft`.

Trong `packages/simulation-engine/src/models/<id>/scene.ts`, xuất `export const scene: SceneLesson = { ... }`. Nhập kiểu từ `../../core/scene`. Dùng hàm `const t = (vi: string, en: string) => ({ vi, en })` cho mọi nhãn, đoạn văn và giá trị định tính. Tất cả dữ liệu là hằng số TypeScript tin cậy do tác giả viết. Không chạy mã của bundle.

## 2. Dựng sơ đồ

- Vùng SVG rộng 720, cao 320. Đặt tâm nút trong khoảng x từ 70 đến 650, y từ 30 đến 290. Hộp rộng 136, cao 48. Dùng nhãn ngắn vừa hộp ở cả hai ngôn ngữ. Ưu tiên các cột 90, 340, 610 và các hàng 65, 160, 255. Tránh đường đi xuyên nút khác.
- Đặt máy khách bên trái, dịch vụ ở giữa, kho dữ liệu bên phải. Đặt nhánh phụ ở hàng khác. Mỗi entity có id duy nhất, kind, label, x, y. Dùng generic nếu thiếu loại phù hợp.
- Mỗi link là một cặp id hai chiều, ví dụ `['app', 'db']`. Route là **dãy id thực thể** theo hướng truyền, ví dụ `['client', 'app', 'db']`. Mỗi cặp liên tiếp phải có link và hai đầu đều phải hiện. Không chép nguyên mã đường như `us`, giá trị null hoặc mảng chọn ngẫu nhiên trong brief. Dựng lại từng nhánh có ý nghĩa theo lời kể. Ghi rõ nếu chỉ minh họa một nhánh.
- Mặc định hiện mọi nút. `visible` đặt lại tập hiện, sau đó `added` thêm và `removed` loại nút. Bước sau kế thừa kết quả. `highlighted` chỉ nhấn mạnh nút đang hiện ở bước đó. Nút vừa thêm cũng được nhấn mạnh.
- Ánh xạ kind của mỗi flow vào `legend`, ví dụ `read: t('Đọc', 'Read')`. Chú giải hiện các luồng đang dùng, tên nút theo thứ tự và caption song ngữ. Đừng dựa vào màu để truyền tải ý nghĩa. `rate` dương, mặc định 1, một vòng mất 3 / rate giây. `bounce: true` đi ngược lại toàn bộ đường sau khi đến đích. Tốc độ chỉ minh họa. Khi giảm chuyển động, mũi tên và chú giải vẫn hiện.

## 3. Chỉ số và lời kể

Khai báo mỗi metric một lần với id, label, direction (`higher` nếu tăng là tốt, `lower` nếu giảm là tốt, `neutral` nếu tùy ngữ cảnh). Thêm unit và max cho thang số từ 0, ví dụ % và 100. Mỗi bước phải có đủ giá trị. Điền lại giá trị trước cho trường được kế thừa, dùng null cho số không xác định và `t(...)` cho trạng thái. Mũi tên so với bước liền trước trong bài, kể cả khi nhảy bước. Chênh lệch tỷ lệ tính theo điểm phần trăm.

Viết chapter, title, body (mảng đoạn ngắn), changes (mảng dòng bắt đầu bằng +, ~ hoặc −) và callout nếu cần. Chọn warn, tip, insight hoặc next. Body và callout chỉ hỗ trợ các cặp thẻ phẳng `<b>`, `<em>`, `<span class="term">`. Không lồng thẻ. Viết nguyên nhân và hệ quả nhìn thấy ngay ở bước đó. Với chủ đề bảo mật, nêu giới hạn và cách phòng vệ, không đưa quy trình tấn công.

## 4. Nối model, view và nội dung

Trong `models/<id>/index.ts`:

```ts
import { createSceneModel } from '../../core/scene';
import { scene } from './scene';
export { scene };
export const createModel = () => createSceneModel(scene);
```

Trong `packages/renderer-graph/src/views/<id>/index.tsx`, thay ID bằng mã thật:

```tsx
'use client';
import { scene } from '@htw/simulation-engine/models/ID';
import { makeSceneView } from '../../core/scene';
export default makeSceneView(scene);
```

Đọc lại registry và thêm đúng một mục lazy import từ `@htw/renderer-graph/views/ID`. Shell điều khiển bước qua stepId. Nút phát, lùi, tiến và thanh trượt chỉ thay đổi phiên xem cục bộ. Chọn bước mới ở shell sẽ đưa phiên về bước đó.

Viết đủ tám mục MDX theo closed-loop ở cả hai ngôn ngữ. Giải thích kiến thức nền, đưa một thao tác hoặc dự đoán cho từng bước theo thứ tự, thiết kế thí nghiệm so sánh hai trạng thái, giải thích ngộ nhận và giới hạn số liệu. Tránh chép lại lời kể. Ghi nguồn gốc, quyền sử dụng và ít nhất một nguồn kiểm chứng đã mở theo hướng dẫn chuyển đổi. Tạo ít nhất ba câu quiz có objectiveIds hợp lệ và giải thích VI/EN.

## 5. Kiểm tra

Chạy `node tools/source-recovery/sync-courses.mjs`. Script đánh số liên tục theo các bài đang có. Không sửa tay lessonIds. Test model phải đối chiếu dãy id với manifest, kiểm tra biên, reset, snapshot và kết quả khi nhảy bước. Test jsdom phải đổi bước từ shell và bằng nút, kiểm tra cả hai ngôn ngữ. Chạy các lệnh Vitest và typecheck trong [hướng dẫn](CONVERSION_GUIDE.md). Nhờ host kiểm tra giao diện hẹp, sáng/tối, bàn phím, cảm ứng và giảm chuyển động.

## 6. Thêm bài thực hành

Đọc [ADR 0011](adr/0011-practice-engine.md). Với bài có mô phỏng, đặt kind là practice, practiceType là incident, spot hoặc drill, renderer là graph và parameters là mảng rỗng. Dùng một bước cho cả phiên, chẳng hạn choose hoặc round. Bài practice/quiz theo ADR 0010 không dùng engine này.

1. Xuất `scenario` và `export const createModel = () => createPracticeModel(scenario)` từ models/ID/index.ts. Nhập kiểu và hàm từ `../../core/practice`. Viết brief và takeaway song ngữ.
2. Với [incident](../packages/simulation-engine/src/models/practice-db-melting/index.ts), khai báo ask, gauges, start và options. Mỗi start hoặc outcome chứa scene đúng một bước theo quy tắc ở trên và values đủ khóa gauge. Mỗi giá trị gồm value song ngữ và tone good, bad, warn hoặc none. Mỗi phương án có id, text, verdict best, ok hoặc bad, explanation và outcome. Có ít nhất một best để reveal chọn. So sánh mọi kết quả với start. Với spot, dùng id của nút hiện trên cảnh đầu làm id phương án, đổi right thành best và giải thích từng đích sai.
3. Với [drill](../packages/simulation-engine/src/models/practice-napkin/index.ts), truyền questions là mảng hoặc hàm thuần nhận seed. Mỗi câu có id riêng, prompt, unit, answer hữu hạn, tolerance và working gồm các dòng lời giải. Ví dụ `{ factor: 2 }` nhận từ 50 đến 200 khi đáp án là 100, còn `{ absolute: 2 }` nhận từ 98 đến 102. Dùng giá trị gốc để chấm, chỉ làm tròn khi hiển thị. retry(id) giữ đề, reveal(id) mở lời giải và nextRound() đổi bộ số.
4. Trong view có 'use client', nhập scenario từ `@htw/simulation-engine/models/ID` và makePracticeView từ `../../core/practice`. Dùng `export default makePracticeView(scenario)`. Thêm đúng một lazy import trong registry.
5. Viết MDX bốn mục theo hướng dẫn chuyển đổi, ánh xạ see sang bước thực của bài đích, thêm quiz riêng có ít nhất ba câu và chạy đồng bộ khóa. Khi rà soát, so sánh từng nhánh với cảnh ban đầu và kiểm tra cả hai biên dung sai.
