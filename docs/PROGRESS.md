# PROGRESS — How Things Work

> Do host (Claude, PM) cập nhật tự động từ báo cáo có cấu trúc của từng task Codex. Không sửa tay trong lúc pool đang chạy.
> Cập nhật: 2026-12-11T05:14:12.046Z · Trạng thái pool: ready

## Phạm vi đợt này
Phase 0 (R01–R03), Phase 1 (A01–A05), Phase 2 (S01–S03), Phase 3 (C01–C10, C01 = S02 Ohm), Phase 4 (P01), Q01–Q04, D01.
Để đợt sau: X01 (3D prototype), X02 (Content Studio).

## Đã làm bởi host trước khi giao việc
- Khung pnpm workspace (apps/web, packages/*, tools/*), manifest + cài dependency (pnpm 12.28, Node 20.20.2), git init (chưa commit).
- AGENTS.md, CLAUDE.md, docs/DECISIONS.md (H-01..H-03), registry dùng chung apps/web/src/simulations/registry.ts.

## Task
| ID | Việc | Tài khoản | Trạng thái | Phụ thuộc |
|---|---|---|---|---|
| htw-r01-site-analysis | R01 · Khảo sát kỹ thuật 2 website tham khảo + nhóm tham khảo | tester1 | TODO | — |
| htw-a01-schema | A01 · Kiến trúc + content schema (Zod) + ADR | worker1 | TODO | — |
| htw-s01-sim-contract | S01 · Simulation contract + renderer SVG 2D cơ sở | worker2 | TODO | — |
| htw-a02-web-shell | A02 · Khung Next.js (static export) + UI dùng chung + theme/locale | worker3 | TODO | — |
| htw-q01-tooling-ci | Q01a · Playwright, CI, README Windows/Linux | tester2 | TODO | — |
| htw-r02-crawler | R02 · Crawler TypeScript + Playwright, inventory metadata | tester1 | TODO | htw-r01-site-analysis |
| htw-a03-learning-engine | A03 · Learning engine: lesson loader, locale, navigation, progress | worker1 | TODO | htw-a01-schema, htw-s01-sim-contract |
| htw-s02-ohm | S02 · Bài Ohm hoàn chỉnh (model + view + nội dung) | worker2 | TODO | htw-s01-sim-contract, htw-a01-schema |
| htw-a04-web-lesson | A04 · Lesson page thật: loader, MDX, simulation slot, quiz, progress | worker3 | TODO | htw-a02-web-shell, htw-a03-learning-engine, htw-s01-sim-contract |
| htw-s03-graph-timeline | S03 · Graph renderer (React Flow) + timeline/sequence primitives | worker1 | TODO | htw-s01-sim-contract, htw-a03-learning-engine |
| htw-q02-ohm-verify | Q02 · Kiểm thử độc lập bài Ohm (unit + e2e) | tester2 | TODO | htw-s02-ohm, htw-a04-web-lesson, htw-q01-tooling-ci |
| htw-r03-licenses | R03 · License/provenance + khảo sát thư viện | tester1 | TODO | htw-r02-crawler |
| htw-c02-series-parallel | C02 · Mạch nối tiếp/song song | worker2 | TODO | htw-s02-ohm, htw-a04-web-lesson |
| htw-c03-rc-circuit | C03 · Nạp/xả tụ điện RC | worker2 | TODO | htw-c02-series-parallel |
| htw-c04-logic-gates | C04 · Cổng logic | worker2 | TODO | htw-c03-rc-circuit |
| htw-c05-public-key | C05 · Mật mã khóa công khai | worker1 | TODO | htw-s03-graph-timeline, htw-s02-ohm |
| htw-c06-tls-handshake | C06 · TLS handshake | worker1 | TODO | htw-c05-public-key |
| htw-c07-dns | C07 · Phân giải DNS | worker1 | TODO | htw-c06-tls-handshake |
| htw-c08-btree | C08 · B-tree index | worker3 | TODO | htw-a04-web-lesson, htw-s02-ohm |
| htw-c09-observer | C09 · Observer pattern | tester1 | TODO | htw-r03-licenses, htw-s03-graph-timeline, htw-a04-web-lesson |
| htw-c10-extract-method | C10 · Refactoring: Extract Method | tester1 | TODO | htw-c09-observer |
| htw-p01-pipeline | P01 · Importer, generator, translator (pipeline nội dung) | worker3 | TODO | htw-a03-learning-engine, htw-r02-crawler |
| htw-q03-lesson-review | Q03 · Review độc lập 10 bài + e2e mỗi bài | tester2 | TODO | htw-c04-logic-gates, htw-c07-dns, htw-c08-btree, htw-c10-extract-method, htw-q02-ohm-verify |
| htw-a05-polish | A05 · Hoàn thiện responsive, a11y, theme, lỗi content, fallback renderer | worker3 | TODO | htw-c08-btree, htw-q02-ohm-verify |
| htw-d01-deploy-doc | D01 · Hướng dẫn triển khai static | tester2 | TODO | htw-q01-tooling-ci, htw-a04-web-lesson |
| htw-q04-final-gate | Q04 · Quality gate cuối MVP | tester2 | TODO | htw-q03-lesson-review, htw-a05-polish, htw-p01-pipeline, htw-d01-deploy-doc |

## Báo cáo
_Chưa có báo cáo._

## Bước tiếp theo
- htw-r01-site-analysis: R01 · Khảo sát kỹ thuật 2 website tham khảo + nhóm tham khảo
- htw-a01-schema: A01 · Kiến trúc + content schema (Zod) + ADR
- htw-s01-sim-contract: S01 · Simulation contract + renderer SVG 2D cơ sở
- htw-a02-web-shell: A02 · Khung Next.js (static export) + UI dùng chung + theme/locale
- htw-q01-tooling-ci: Q01a · Playwright, CI, README Windows/Linux
