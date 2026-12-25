# ADR 0014: Gom mọi tệp của một bài về một thư mục

**Trạng thái** — Chấp nhận (2026-12-25). Thay H-03, bổ sung ADR 0003.

## Bối cảnh
Một bài từng nằm rải ở `content/`, `simulation-engine/src/models/`, một trong ba renderer và `renderer-graph/src/<khoá nguồn>/generated/`. Với 237 bài, sửa hay xoá một bài phải tìm ở nhiều cây thư mục.

## Quyết định
```
content/<course>/
  course.json
  player.tsx, player-lessons.*   chỉ ở khoá dùng trình phát khôi phục (ADR 0012)
  <id>/
    lesson.json  vi.mdx  en.mdx  quiz.json  assets/
    model/    model TypeScript thuần và test
    view/     view React và test
    player/   module và từ điển sinh bởi port-step-course.mjs, không sửa tay
```
- `content/` là workspace package `@htw/content`. Chiều phụ thuộc: `apps/web → content → packages`. Package dùng chung không import ngược lại.
- Bài dùng chung code với bài khác bằng import tương đối, ví dụ `../../cap-tank/model`.
- Test trong `model/` chạy ở môi trường Node để giữ model độc lập với DOM; test trong `view/` chạy với jsdom.
- Registry allowlist (ADR 0004) giữ nguyên vai trò, chỉ đổi đường dẫn import.

## Hệ quả
- Phòng thí nghiệm 3D của Electronics 101 và Learn Arduino (ADR 0013) là một ứng dụng nguyên khối cho cả khoá, không tách theo bài được, nên vẫn ở `packages/renderer-3d/src/labs/`.
- `research/conversion/briefs/` là dữ liệu đầu vào của đợt chuyển đổi, không phải tệp của bài, nên giữ chỗ cũ.
- Báo cáo cũ trong `docs/PROGRESS.md` và `docs/qa/` vẫn ghi đường dẫn tại thời điểm viết.
