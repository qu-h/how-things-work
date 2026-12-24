# PROGRESS — How Things Work

> Do host (Claude, PM) cập nhật tự động từ báo cáo có cấu trúc của từng task Codex. Không sửa tay trong lúc pool đang chạy.
> Cập nhật: 2026-12-24T04:48:50.645Z · Trạng thái pool: completed

## Phạm vi đợt này
Phase 0 (R01–R03), Phase 1 (A01–A05), Phase 2 (S01–S03), Phase 3 (C01–C10, C01 = S02 Ohm), Phase 4 (P01), Q01–Q04, D01.
X01 (3D prototype), X02 (Content Studio): làm sau khi qua gate MVP.

## Đã làm bởi host trước khi giao việc
- Khung pnpm workspace (apps/web, packages/*, tools/*), manifest + cài dependency (pnpm 12.28, Node 20.20.2), git init.
- AGENTS.md, CLAUDE.md, docs/DECISIONS.md (H-01..H-03), registry dùng chung apps/web/src/simulations/registry.ts.

## Task
| ID | Việc | Tài khoản | Trạng thái | Phụ thuộc |
|---|---|---|---|---|
| htw-a01-schema | A01 · Kiến trúc + content schema (Zod) + ADR | worker1 | DONE | — |
| htw-s01-sim-contract | S01 · Simulation contract + renderer SVG 2D cơ sở | worker2 | DONE | — |
| htw-a02-web-shell | A02 · Khung Next.js (static export) + UI dùng chung + theme/locale | worker3 | DONE | — |
| htw-a03-learning-engine | A03 · Learning engine: lesson loader, locale, navigation, progress | worker1 | DONE | — |
| htw-s02-ohm | S02 · Bài Ohm hoàn chỉnh (model + view + nội dung) | worker2 | DONE | — |
| htw-a04-web-lesson | A04 · Lesson page thật: loader, MDX, simulation slot, quiz, progress | worker3 | DONE | htw-a03-learning-engine, htw-s03-graph-timeline |
| htw-s03-graph-timeline | S03 · Graph renderer (React Flow) + timeline/sequence primitives | worker3 | DONE | — |
| htw-c02-series-parallel | C02 · Mạch nối tiếp/song song | worker2 | DONE | htw-s02-ohm |
| htw-c03-rc-circuit | C03 · Nạp/xả tụ điện RC | worker2 | DONE | htw-c02-series-parallel |
| htw-c04-logic-gates | C04 · Cổng logic | worker2 | DONE | htw-c03-rc-circuit |
| htw-c05-public-key | C05 · Mật mã khóa công khai | worker1 | DONE | htw-s03-graph-timeline, htw-a03-learning-engine |
| htw-c06-tls-handshake | C06 · TLS handshake | worker1 | DONE | htw-c05-public-key |
| htw-c07-dns | C07 · Phân giải DNS | worker1 | DONE | htw-c06-tls-handshake |
| htw-c08-btree | C08 · B-tree index | worker3 | DONE | htw-a04-web-lesson, htw-s02-ohm |
| htw-q03-lesson-review | Q03 · Review độc lập 10 bài + e2e mỗi bài | tester2 | CANCELLED | htw-c04-logic-gates, htw-c07-dns, htw-c08-btree, htw-c10-extract-method, htw-q02-ohm-verify |
| htw-a05-polish | A05 · Hoàn thiện responsive, a11y, theme, lỗi content, fallback renderer | worker3 | DONE | htw-c08-btree, htw-q02-ohm-verify |
| htw-q04-final-gate | Q04 · Quality gate cuối MVP | tester2 | CANCELLED | htw-q03-lesson-review, htw-a05-polish, htw-p01-pipeline, htw-d01-deploy-doc |
| htw-q03a-review | Q03a · Review độc lập điện tử + B-tree | tester1 | DONE | htw-c04-logic-gates, htw-c08-btree, htw-a04-web-lesson |
| htw-q03b-review | Q03b · Review độc lập bảo mật/mạng/thiết kế phần mềm | tester2 | DONE | htw-c07-dns, htw-c09-observer, htw-c10-extract-method, htw-a04-web-lesson |
| htw-r02-crawler | R02 · Crawler TypeScript + Playwright, inventory metadata | tester1 | DONE | — |
| htw-q01-tooling-ci | Q01b · Sửa smoke e2e + lỗi 404 của bản xuất tĩnh trên Windows | tester2 | DONE | — |
| htw-c10-extract-method | C10 · Refactoring: Extract Method | tester1 | DONE | htw-s02-ohm |
| htw-c09-observer | C09 · Observer pattern | tester1 | DONE | htw-s03-graph-timeline, htw-s02-ohm |
| htw-r01-site-analysis | R01 · Khảo sát kỹ thuật 2 website tham khảo + nhóm tham khảo | tester1 | DONE | htw-r02-crawler |
| htw-r03-licenses | R03 · License/provenance + khảo sát thư viện | tester1 | DONE | htw-r02-crawler |
| htw-q02-ohm-verify | Q02 · Kiểm thử độc lập bài Ohm (unit + e2e) | tester2 | DONE | htw-s02-ohm, htw-a04-web-lesson, htw-q01-tooling-ci |
| htw-p01-pipeline | P01 · Importer, generator, translator (pipeline nội dung) | tester2 | DONE | htw-a03-learning-engine, htw-q01-tooling-ci |
| htw-d01-deploy-doc | D01 · Hướng dẫn triển khai static | tester2 | DONE | htw-q01-tooling-ci |
| htw-x01-3d-piston | X01 · Bài 3D mẫu: cơ cấu tay quay – con trượt (piston) | worker1 | DONE | htw-c07-dns, htw-a04-web-lesson |
| htw-x02-studio | X02 · Content Studio local-first (bản gọn) | worker2 | DONE | htw-c04-logic-gates, htw-a04-web-lesson |

## Báo cáo
### htw-a01-schema — DONE

Schemas, cross validation, ARCHITECTURE.md and ADR 0001-0004 exist. Missing docs/CONTENT_SCHEMA.md and ADR 0005 moved to htw-a03.

- File thay đổi: `packages/content-schema/`, `docs/ARCHITECTURE.md`, `docs/CONTENT_SCHEMA.md`, `docs/adr/0001-*`, `docs/adr/0002-*`, `docs/adr/0003-*`, `docs/adr/0004-*`, `docs/adr/0005-*`
- Lệnh đã chạy / kết quả: host: content-schema vitest pass, tsc pass
- Vấn đề / blocker: —

### htw-s01-sim-contract — DONE

Contract, Timeline, FixedTimestep, SeededRandom, Stage, circuit primitives, useSimulation exist; host added LessonViewProps.

- File thay đổi: `packages/simulation-engine/src/index.ts`, `packages/simulation-engine/src/core/`, `packages/simulation-engine/vitest.config.ts`, `packages/renderer-2d/src/index.ts`, `packages/renderer-2d/src/core/`, `packages/renderer-2d/vitest.config.ts`, `docs/SIMULATION_ENGINE.md`, `docs/adr/0020-*`, `docs/adr/0021-*`
- Lệnh đã chạy / kết quả: host: simulation-engine and renderer-2d vitest pass
- Vấn đề / blocker: —

### htw-a02-web-shell — DONE

Static-export shell with locale routes, theme, @htw/ui and mock catalog exists.

- File thay đổi: `apps/web/`, `packages/ui/`, `docs/UI_GUIDELINES.md`, `docs/adr/0040-*`, `docs/adr/0041-*`, `!apps/web/e2e/`, `!apps/web/playwright.config.ts`
- Lệnh đã chạy / kết quả: host: web lint 0 errors, tsc pass, next build 25 static pages
- Vấn đề / blocker: —

### htw-a03-learning-engine — DONE

Implemented A03 and finished the A01 schema guide and ADR 0005. All three packages typecheck, and all 127 tests pass, including validation of the real Ohm lesson. The server API exports loadContent({ simulationIds, includeDrafts }), readContentTree, parseContent and ContentError. The client API exports localize, courseOutline, lessonNeighbors, prerequisiteStatus, initialLessonState, transitionLesson, isCorrectAnswer, buildSearchIndex, normalizeSearch, searchLessons, emptyProgress, recordProgress, toggleBookmark, migrateProgress, loadProgress and saveProgress. Loaded lessons contain manifest, translations and quiz. Drafts are hidden by default. Added optional bilingual glossary support and versioned localStorage under htw.progress.

- File thay đổi: `docs/CONTENT_SCHEMA.md`, `docs/adr/0005-local-progress.md`, `packages/content-schema/src/manifests.ts`, `packages/learning-engine/package.json`, `packages/learning-engine/src/catalog.ts`, `packages/learning-engine/src/index.ts`, `packages/learning-engine/src/lesson.ts`, `packages/learning-engine/src/progress.ts`, `packages/learning-engine/src/server.ts`, `packages/learning-engine/src/storage.ts`, `packages/learning-engine/test/core.test.ts`, `packages/learning-engine/test/server.test.ts`, `tools/content-validator/src/cli.ts`, `tools/content-validator/src/run.ts`, `tools/content-validator/test/run.test.ts`
- Lệnh đã chạy / kết quả: Set $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' before pnpm commands.; pnpm --filter @htw/content-schema typecheck — passed; pnpm --filter @htw/content-schema exec vitest run --pool=threads --configLoader runner — 111 passed; pnpm --filter @htw/learning-engine typecheck — passed; pnpm --filter @htw/learning-engine exec vitest run --pool=threads --configLoader runner — 12 passed; pnpm --filter @htw/content-validator typecheck — passed; pnpm --filter @htw/content-validator exec vitest run --pool=threads --configLoader runner — 4 passed, including the real repository content and registry; git diff --check -- packages/content-schema packages/learning-engine tools/content-validator — passed
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — tsx cannot run in the worker sandbox. The underlying validator passed against the real repository through Vitest.

### htw-s02-ohm — DONE

Hoàn thành bài Định luật Ohm với model TypeScript, sơ đồ SVG tương tác, nhãn và nội dung VI/EN, 3 câu hỏi có giải thích, nguồn kiểm chứng, course manifest và một registry entry lazy-load. Giữ reviewStatus draft. Kiểm thử jsdom xác nhận thay đổi điện áp, điện trở và công tắc cập nhật số đo thực tế, hỗ trợ giảm chuyển động và cleanup khi unmount.

- File thay đổi: `packages/simulation-engine/src/models/ohms-law/index.ts`, `packages/simulation-engine/src/models/ohms-law/index.test.ts`, `packages/renderer-2d/src/views/ohms-law/index.tsx`, `packages/renderer-2d/src/views/ohms-law/labels.ts`, `packages/renderer-2d/src/views/ohms-law/index.test.tsx`, `content/electronics/course.json`, `content/electronics/ohms-law/lesson.json`, `content/electronics/ohms-law/vi.mdx`, `content/electronics/ohms-law/en.mdx`, `content/electronics/ohms-law/quiz.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Đã đặt $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' trước các lệnh pnpm.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 19/19 đạt, bao gồm 2.500 tổ hợp tham số.; pnpm --filter @htw/renderer-2d exec vitest run --pool=threads --configLoader runner — 6/6 đạt, gồm 2 test jsdom của bài Ohm.; pnpm --filter @htw/simulation-engine typecheck — đạt.; pnpm --filter @htw/renderer-2d typecheck — đạt.; pnpm --filter @htw/web typecheck — đạt.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 20/20 đạt khi bổ sung test tạm gọi trực tiếp validateRepository() của content-validator. Đã xóa test tạm.; git diff --check -- apps/web/src/simulations/registry.ts — đạt.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — CLI sử dụng tsx bị giới hạn trong sandbox. Hàm validateRepository() bên dưới CLI đã vượt qua kiểm thử Vitest.; HOST-CHECK pnpm --filter @htw/web dev — mở /vi/lessons/ohms-law và /en/lessons/ohms-law với draft được bật. Xác nhận 5 V/100 Ω cho 50 mA và 0,25 W, tăng lên 10 V cho 100 mA và 1 W, mở công tắc cho 0 mA và 0 W. Kiểm tra giao diện sáng/tối và reduced motion trên trình duyệt. Sandbox không cho chạy Next dev hoặc trình duyệt.

### htw-a04-web-lesson — DONE

Implemented A04 with real learning-engine content, static lesson routes, trusted MDX rendering, lazy simulation views, manifest controls, bilingual quizzes, bookmarks, progress, course navigation and indexed home search. Draft preview defaults to enabled and can be disabled with HTW_PREVIEW_DRAFTS=false. Incomplete lessons are omitted from the catalog. Quiz scores use a separate versioned localStorage key because the shared progress adapter strips additional fields. The temporary Extract Method ordering mismatch was corrected by its owner.

- File thay đổi: `apps/web/next.config.ts`, `apps/web/postcss.config.mjs`, `apps/web/vitest.config.ts`, `apps/web/src/app/globals.css`, `apps/web/src/app/[locale]/page.tsx`, `apps/web/src/app/[locale]/courses/[courseId]/page.tsx`, `apps/web/src/app/[locale]/lessons/[lessonId]/page.tsx`, `apps/web/src/components/course-catalog.tsx`, `apps/web/src/components/lesson.tsx`, `apps/web/src/components/lesson.test.tsx`, `apps/web/src/components/parameters.tsx`, `apps/web/src/components/quiz.tsx`, `apps/web/src/components/simulation-slot.tsx`, `apps/web/src/lib/catalog.ts`, `apps/web/src/lib/catalog.test.tsx`, `apps/web/src/lib/theory.tsx`, `apps/web/src/lib/use-progress.ts`, `apps/web/src/lib/mock-catalog.ts (deleted)`, `apps/web/src/simulations/registry.ts (type contract only)`
- Lệnh đã chạy / kết quả: $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/web typecheck — passed; $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/web lint — passed with zero warnings; $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/web exec vitest run --pool=threads --configLoader runner — 5 tests passed in 2 files; Integration tests rendered /vi/lessons/ohms-law/, /en/lessons/ohms-law/ and /vi/ in jsdom, verifying theory, keyboard slider changes, switch behavior, quiz feedback, score restoration, bookmarks, completion and search.
- Vấn đề / blocker: HOST-CHECK pnpm --filter @htw/web dev — verify /vi/, /vi/courses/electronics/, /vi/lessons/ohms-law/ and /en/lessons/ohms-law/ in a browser. Next dev and browser execution are unavailable in the worker sandbox.; HOST-CHECK pnpm --filter @htw/web build && pnpm test:e2e — verify static exports, lazy renderer loading and navigation in the host QA environment.; The quiz score is persisted separately from the learning-engine progress record. Consolidation requires a future shared progress schema extension.

### htw-s03-graph-timeline — DONE

Implemented GraphRenderer, SequenceDiagram, and StepTimeline with shared simulation playback, accessible text fallbacks, keyboard interaction, and theme-aware highlighting. Added public API documentation and ADR 0043. No lesson views were modified.

- File thay đổi: `packages/renderer-graph/src/index.ts`, `packages/renderer-graph/src/core/graph.tsx`, `packages/renderer-graph/src/core/edges.ts`, `packages/renderer-graph/src/core/sequence.tsx`, `packages/renderer-graph/src/core/timeline.tsx`, `packages/renderer-graph/src/core/renderer.test.tsx`, `docs/adr/0043-graph-timeline.md`
- Lệnh đã chạy / kết quả: $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/renderer-graph typecheck — passed; $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/renderer-graph exec vitest run --pool=threads --configLoader runner — passed, 3 tests in 1 file
- Vấn đề / blocker: HOST-CHECK: Verify React Flow edge positioning, keyboard focus visibility, responsive SVG scrolling, and light/dark rendering in a browser once a lesson view integrates these primitives. Browser execution is unavailable in the worker sandbox.

### htw-c02-series-parallel — DONE

Hoàn thành C02 với mô hình mạch nối tiếp/song song gồm 2–3 điện trở, sơ đồ SVG, số đo dòng điện và sụt áp, nội dung VI/EN, 3 câu hỏi có giải thích và 2 nguồn OpenStax đã xác minh. Đã tích hợp course và registry, giữ reviewStatus draft. Kiểm thử jsdom xác nhận thay đổi tham số cập nhật sơ đồ, số đo, hỗ trợ giảm chuyển động và cleanup.

- File thay đổi: `packages/simulation-engine/src/models/series-parallel/index.ts`, `packages/simulation-engine/src/models/series-parallel/index.test.ts`, `packages/renderer-2d/src/views/series-parallel/index.tsx`, `packages/renderer-2d/src/views/series-parallel/index.test.tsx`, `content/electronics/series-parallel/lesson.json`, `content/electronics/series-parallel/quiz.json`, `content/electronics/series-parallel/vi.mdx`, `content/electronics/series-parallel/en.mdx`, `content/electronics/course.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Đã đặt $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' trước các lệnh pnpm.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 27/27 đạt, gồm công thức, KVL/KCL, biên, reset, step và snapshot. Lần chạy bổ sung đạt 28/28 với kiểm thử validateRepository() tạm thời, đã xóa tệp tạm.; pnpm --filter @htw/renderer-2d exec vitest run --pool=threads --configLoader runner — 7/7 đạt.; pnpm --filter @htw/simulation-engine typecheck — đạt.; pnpm --filter @htw/renderer-2d typecheck — đạt.; pnpm --filter @htw/web typecheck — đạt khi chạy lại sau khi các tệp tích hợp web xuất hiện.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — CLI dùng tsx bị giới hạn trong sandbox. Hàm validateRepository() đã đạt qua Vitest.; HOST-CHECK pnpm --filter @htw/web dev — mở /vi/lessons/series-parallel và /en/lessons/series-parallel khi bật draft. Với 6 V, R1 = 100 Ω và R2 = 200 Ω, xác nhận nối tiếp cho 300 Ω, 20 mA, sụt áp 2 V và 4 V. Chuyển song song cho 90 mA, thêm R3 = 300 Ω cho 110 mA. Kiểm tra giao diện sáng/tối, màn hình hẹp và reduced motion. Chưa chạy trình duyệt do giới hạn sandbox.

### htw-c03-rc-circuit — DONE

Hoàn thành C03 với mô hình RC bước thời gian cố định, đồ thị SVG, mốc τ, điều khiển nạp/xả và phát lại. Đã tích hợp khóa học, registry, nội dung VI/EN và 3 câu hỏi có giải thích. Bài giữ trạng thái draft. Kiểm thử xác nhận điện áp sau một τ đạt 63,2% khi nạp và còn 36,8% khi xả.

- File thay đổi: `packages/simulation-engine/src/models/rc-circuit/index.ts`, `packages/simulation-engine/src/models/rc-circuit/index.test.ts`, `packages/renderer-2d/src/views/rc-circuit/index.tsx`, `packages/renderer-2d/src/views/rc-circuit/index.test.tsx`, `content/electronics/rc-circuit/lesson.json`, `content/electronics/rc-circuit/quiz.json`, `content/electronics/rc-circuit/vi.mdx`, `content/electronics/rc-circuit/en.mdx`, `content/electronics/course.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Đã đặt $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' trước các lệnh pnpm.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 42/42 đạt.; Cùng lệnh Vitest với kiểm thử tạm gọi validateRepository() và kiểm tra riêng khóa Điện tử — 43/43 đạt. Đã xóa kiểm thử tạm.; pnpm --filter @htw/renderer-2d exec vitest run --pool=threads --configLoader runner — 9/9 đạt, gồm thay đổi R, C, chế độ, điều khiển thời gian, giảm chuyển động và cleanup.; pnpm --filter @htw/simulation-engine typecheck — đạt.; pnpm --filter @htw/renderer-2d typecheck — đạt.; pnpm --filter @htw/web typecheck — đạt.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — sandbox không chạy tsx. Hàm validateRepository() đã đạt khi chạy trực tiếp qua Vitest.; HOST-CHECK pnpm --filter @htw/web dev — mở /vi/lessons/rc-circuit và /en/lessons/rc-circuit khi bật draft. Với 5 kΩ và 200 µF, chọn mốc τ = 1 s và kiểm tra 3,161 V khi nạp, 1,839 V khi xả. Tăng R lên 10 kΩ để kiểm tra τ = 2 s, thử phát, tạm dừng, đặt lại và hai giao diện sáng/tối. Sandbox không cho chạy trình duyệt hoặc Next dev.

### htw-c04-logic-gates — DONE

Hoàn thành C04 với sáu cổng logic, đầu vào tương tác, đầu ra tức thời và bảng chân trị tự sinh có đánh dấu hàng hiện tại. Tích hợp khóa Điện tử và registry, biên soạn nội dung VI/EN cùng 4 câu hỏi có giải thích. Bài giữ trạng thái draft. Kiểm tra riêng cả 4 bài Điện tử đạt.

- File thay đổi: `packages/simulation-engine/src/models/logic-gates/index.ts`, `packages/simulation-engine/src/models/logic-gates/index.test.ts`, `packages/renderer-2d/src/views/logic-gates/index.tsx`, `packages/renderer-2d/src/views/logic-gates/index.test.tsx`, `content/electronics/logic-gates/lesson.json`, `content/electronics/logic-gates/quiz.json`, `content/electronics/logic-gates/vi.mdx`, `content/electronics/logic-gates/en.mdx`, `content/electronics/course.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Đã đặt $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' trước các lệnh pnpm.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 61/61 đạt, gồm mọi tổ hợp đầu vào của sáu cổng, bước, reset, snapshot và tham số sai.; pnpm --filter @htw/renderer-2d exec vitest run --pool=threads --configLoader runner — 10/10 đạt, gồm chọn hàng, cập nhật đầu ra, chuyển sang NOT và giao diện tiếng Việt.; pnpm --filter @htw/simulation-engine typecheck — đạt.; pnpm --filter @htw/renderer-2d typecheck — đạt.; pnpm --filter @htw/web typecheck — đạt.; Gọi trình kiểm tra nội dung qua Vitest tạm — khóa Điện tử đạt 4/4 bài. Toàn kho còn lỗi schema của btree-index. Đã xóa kiểm thử tạm.; git diff --check -- apps/web/src/simulations/registry.ts — đạt.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — sandbox không chạy tsx. Lần kiểm tra toàn kho gần nhất báo content/databases/btree-index/lesson.json có parameters.1.id là insertKey, không đúng quy tắc chữ thường. Chủ sở hữu C08 cần sửa và chạy lại.; HOST-CHECK pnpm --filter @htw/web dev — mở /vi/lessons/logic-gates và /en/lessons/logic-gates khi bật draft. Kiểm tra AND tại 11 cho 1, XOR tại 11 cho 0, NOT chỉ có hai hàng và bỏ qua B, chọn hàng cập nhật công tắc, thử giao diện sáng/tối. Sandbox không cho chạy trình duyệt hoặc Next dev.

### htw-c05-public-key — DONE

Implemented the bilingual public-key lesson as a symbolic educational model with no real cryptography. Added encryption and signing modes, mismatched-key experiments, an eavesdropper view, accessible timeline controls, three explained quiz questions, verified sources, and lazy registry integration. The lesson remains draft. All package checks passed on the final run.

- File thay đổi: `packages/simulation-engine/src/models/public-key/index.ts`, `packages/simulation-engine/src/models/public-key/index.test.ts`, `packages/renderer-graph/src/views/public-key/index.tsx`, `packages/renderer-graph/src/views/public-key/index.test.tsx`, `content/security/course.json`, `content/security/public-key/lesson.json`, `content/security/public-key/vi.mdx`, `content/security/public-key/en.mdx`, `content/security/public-key/quiz.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Set $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' before all pnpm commands.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 27 passed.; pnpm --filter @htw/simulation-engine typecheck — passed.; pnpm --filter @htw/renderer-graph exec vitest run --pool=threads --configLoader runner — 4 passed, including lesson playback, parameter changes, observer visibility and wrong-key handling in jsdom.; pnpm --filter @htw/renderer-graph typecheck — passed.; pnpm --filter @htw/content-validator exec vitest run --pool=threads --configLoader runner — 4 passed, including repository content and registry validation.; pnpm --filter @htw/web typecheck — passed on rerun.; git diff --check -- apps/web/src/simulations/registry.ts — passed.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — run the CLI on the host because tsx is unavailable in the worker sandbox. The underlying repository validator passed through Vitest.; HOST-CHECK pnpm --filter @htw/web dev — open /vi/lessons/public-key and /en/lessons/public-key with draft preview enabled. Verify both toggles, playback, seeking, reset, responsive layout, keyboard navigation, reduced motion and light/dark themes in a browser. Browser execution was unavailable in the worker sandbox.

### htw-c06-tls-handshake — DONE

Implemented the draft bilingual TLS 1.3 lesson with an eight-step client/server timeline, encryption visibility and TLS 1.2 round-trip comparison. Added three explained quiz questions, RFC references, model and renderer tests, course registration and one lazy registry entry. All sandbox-compatible acceptance checks passed.

- File thay đổi: `packages/simulation-engine/src/models/tls-handshake/index.ts`, `packages/simulation-engine/src/models/tls-handshake/index.test.ts`, `packages/renderer-graph/src/views/tls-handshake/index.tsx`, `packages/renderer-graph/src/views/tls-handshake/index.test.tsx`, `content/security/tls-handshake/lesson.json`, `content/security/tls-handshake/quiz.json`, `content/security/tls-handshake/vi.mdx`, `content/security/tls-handshake/en.mdx`, `content/security/course.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Set $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' before pnpm commands.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 42 passed initially. A subsequent run passed 44 tests including a temporary isolated security-course validation test, since removed.; pnpm --filter @htw/renderer-graph exec vitest run --pool=threads --configLoader runner — 5 passed, including TLS stepping, seeking, encryption visibility, comparison, Vietnamese labels and reset in jsdom.; pnpm --filter @htw/simulation-engine typecheck — passed.; pnpm --filter @htw/renderer-graph typecheck — passed.; pnpm --filter @htw/web typecheck — passed.; pnpm --filter @htw/content-validator exec vitest run --pool=threads --configLoader runner — all 4 passed on final run, including repository content and registry validation.; git diff --check -- apps/web/src/simulations/registry.ts content/security/course.json — passed.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — run the CLI on the host because tsx is unavailable in the worker sandbox. The underlying repository validation passed through Vitest.; HOST-CHECK pnpm --filter @htw/web dev — open /vi/lessons/tls-handshake and /en/lessons/tls-handshake with draft preview enabled. Verify both toggles, playback, seeking, reset, responsive layout, keyboard navigation, reduced motion and light/dark themes in a browser. Browser execution was unavailable in this sandbox.; The lesson remains draft pending expert review. The educational model assumes a successful full server-authenticated handshake without retries, resumption or early data.

### htw-c07-dns — DONE

Implemented the bilingual draft DNS lesson, including recursive resolution, cold and warm cache paths, TTL countdown, step-through controls, accessible sequence diagram, three explained quiz questions, RFC 1034/1035 references, networking course registration and one lazy registry entry. All sandbox-compatible acceptance checks passed.

- File thay đổi: `packages/simulation-engine/src/models/dns-resolution/index.ts`, `packages/simulation-engine/src/models/dns-resolution/index.test.ts`, `packages/renderer-graph/src/views/dns-resolution/index.tsx`, `packages/renderer-graph/src/views/dns-resolution/index.test.tsx`, `content/networking/course.json`, `content/networking/dns-resolution/lesson.json`, `content/networking/dns-resolution/quiz.json`, `content/networking/dns-resolution/vi.mdx`, `content/networking/dns-resolution/en.mdx`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Set $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' before pnpm commands.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 61 tests passed. A subsequent run passed 62 tests including temporary repository-wide content validation. Removed the temporary test afterward.; pnpm --filter @htw/renderer-graph exec vitest run --pool=threads --configLoader runner — 7 tests passed, including DNS stepping, seeking, cache hits, expiry, reset and bilingual labels in jsdom.; pnpm --filter @htw/simulation-engine typecheck — passed.; pnpm --filter @htw/renderer-graph typecheck — passed.; pnpm --filter @htw/web typecheck — passed.; git diff --check -- apps/web/src/simulations/registry.ts — passed.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — run the CLI on the host because tsx is unavailable in the sandbox. The underlying repository validator passed through Vitest.; HOST-CHECK pnpm --filter @htw/web dev — open /vi/lessons/dns-resolution and /en/lessons/dns-resolution with draft preview enabled. Verify cache toggle, age slider, playback, seeking, reset, responsive layout, keyboard navigation, reduced motion and both themes in a browser.; The lesson remains draft pending expert review. The educational model uses an illustrative five-second TTL, instantaneous exchanges and caching of only the final A record.

### htw-c08-btree — DONE

Hoàn thành C08 với mô hình B+ tree bậc 3–6, chèn khóa và tách nút theo từng bước, tô đường tìm kiếm, so sánh với quét toàn bộ, nội dung VI/EN và 3 câu hỏi song ngữ. Đã thêm course manifest và đúng một registry entry lazy-load. Giữ reviewStatus draft. Kiểm thử jsdom xác nhận các thanh trượt, điều khiển từng bước, chế độ giảm chuyển động và cleanup hoạt động.

- File thay đổi: `packages/simulation-engine/src/models/btree-index/tree.ts`, `packages/simulation-engine/src/models/btree-index/index.ts`, `packages/simulation-engine/src/models/btree-index/index.test.ts`, `packages/renderer-2d/src/views/btree-index/index.tsx`, `packages/renderer-2d/src/views/btree-index/index.test.tsx`, `content/databases/course.json`, `content/databases/btree-index/lesson.json`, `content/databases/btree-index/vi.mdx`, `content/databases/btree-index/en.mdx`, `content/databases/btree-index/quiz.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Đã đặt $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' trước các lệnh pnpm.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 61/61 đạt, bao gồm kiểm tra bất biến sau 800 lần chèn có seed.; pnpm --filter @htw/renderer-2d exec vitest run --pool=threads --configLoader runner — 13/13 đạt, gồm 2 test B+ tree và một test tạm gọi validateRepository(). Đã xóa test tạm.; pnpm --filter @htw/web exec vitest run --pool=threads --configLoader runner — 5/5 đạt, bao gồm biên dịch nội dung song ngữ.; pnpm --filter @htw/simulation-engine typecheck — đạt.; pnpm --filter @htw/renderer-2d typecheck — đạt.; pnpm --filter @htw/web typecheck — đạt.; git diff --check -- apps/web/src/simulations/registry.ts — đạt.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — CLI sử dụng tsx bị giới hạn trong sandbox. Hàm validateRepository() đã đạt qua Vitest.; HOST-CHECK pnpm --filter @htw/web dev — mở /vi/lessons/btree-index/ và /en/lessons/btree-index/. Với bậc 4, chèn và tìm 85, xác nhận tách lá rồi tách gốc, đường [50] → [70, 85] → [85, 90] và 4 phép so sánh so với 10 khi quét toàn bộ. Kiểm tra phát lại, giao diện sáng/tối và màn hình nhỏ. Sandbox không hỗ trợ Next dev và trình duyệt.

### htw-a05-polish — DONE

Hoàn thành A05 theo phạm vi rút gọn của PM. Bố cục mobile dùng lưới tab 2 × 2, hỗ trợ ngắt nội dung dài, tăng khả năng nhận biết tab đang chọn và focus bàn phím. Bổ sung trang 404 song ngữ và mục tiêu học tập khi renderer lỗi. TypeScript, lint và 10 kiểm thử web đều đạt.

- File thay đổi: `apps/web/next.config.ts`, `apps/web/src/app/global-not-found.tsx`, `apps/web/src/app/globals.css`, `apps/web/src/components/lesson-workspace.tsx`, `apps/web/src/components/lesson.tsx`, `apps/web/src/components/simulation-slot.tsx`
- Lệnh đã chạy / kết quả: Đã đặt $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' trước các lệnh pnpm.; pnpm --filter @htw/web exec tsc --noEmit --incremental false — đạt khi chạy lại sau khi agent phụ trách Studio sửa lỗi kiểu.; pnpm --filter @htw/web lint — đạt.; pnpm --filter @htw/web exec vitest run --pool=threads --configLoader runner — đạt 10/10 trong 4 tệp.; git diff --check -- apps/web/src/app/globals.css apps/web/next.config.ts apps/web/src/components/lesson-workspace.tsx apps/web/src/components/lesson.tsx apps/web/src/components/simulation-slot.tsx — đạt.
- Vấn đề / blocker: HOST-CHECK pnpm --filter @htw/web build — xác nhận globalNotFound của Next.js tạo out/404.html song ngữ.; HOST-CHECK pnpm --filter @htw/web exec playwright test e2e/smoke.spec.ts e2e/ohms-law.spec.ts --project=mobile — xác nhận viewport 390 × 844 không tràn ngang, bốn tab dễ đọc và focus bàn phím hiển thị rõ.; HOST-CHECK Mở /vi/lessons/invalid-id/ trên máy chủ static có cấu hình trang 404 và xác nhận hai liên kết quay về danh mục hoạt động. Sandbox không hỗ trợ kiểm tra trình duyệt trực tiếp.; Các viewport 360, 768, 1024 và 1440 px nằm ngoài phạm vi PM rút gọn, chưa kiểm tra trực quan.

### htw-q03a-review — DONE

Đã rà soát 5 bài và 16 câu hỏi song ngữ. Không phát hiện lỗi P0/P1 về kiến thức, công thức, đáp án, giải thích, tính nhất quán VI/EN hoặc giới hạn mô hình. Cả 5 bài vẫn ở trạng thái draft.

- File thay đổi: `docs/qa/LESSON_REVIEW_A.md`
- Lệnh đã chạy / kết quả: Get-Content -Encoding utf8 content/electronics/*/*.mdx,content/databases/btree-index/*.mdx — đã đọc và đối chiếu 10 bản nội dung.; Get-ChildItem content/electronics/*/quiz.json,content/databases/btree-index/quiz.json \| ForEach-Object { $q=Get-Content $_.FullName -Raw -Encoding utf8 \| ConvertFrom-Json; foreach($i in $q.questions){foreach($o in $i.options){if($i.correctAnswers -contains $o.id){"$($o.label.vi) / $($o.label.en)"}}}} — xác nhận 16 đáp án song ngữ chính xác.; node -e "console.log([5*(1-Math.exp(-1)),5*Math.exp(-1),100*Math.exp(-2),5*Math.exp(-5)])" — kết quả khớp các giá trị RC sau khi làm tròn.; Select-String -Path content/electronics/*/*.mdx,content/databases/btree-index/*.mdx -Pattern '^## (Giới hạn mô hình\|Model limit)' -Encoding utf8 \| Measure-Object — đủ 10 mục giới hạn mô hình.; Đã mở 9 nguồn tham khảo công khai và kiểm tra quy tắc phân tách, tìm kiếm cây B+ trong tree.ts.
- Vấn đề / blocker: Theo phạm vi rút gọn của PM, không viết E2E hoặc chạy bộ kiểm thử toàn kho. Rà soát tự động không thay thế thẩm định chuyên gia.

### htw-q03b-review — DONE

Đã rà soát độc lập 5 bài và 15 câu hỏi VI/EN. Không phát hiện lỗi P0/P1. Cả 5 bài vẫn ở trạng thái draft.

- File thay đổi: `docs/qa/LESSON_REVIEW_B.md`
- Lệnh đã chạy / kết quả: Đối chiếu nội dung và mã mô phỏng với 10 nguồn trích dẫn, gồm RFC, NIST, Microsoft Learn và Martin Fowler.; node -e — kiểm tra 5 manifest, 15 đáp án dự kiến, câu hỏi, lựa chọn và giải thích VI/EN. Tất cả đều đạt.
- Vấn đề / blocker: Không chạy E2E hoặc bộ kiểm thử toàn repo theo yêu cầu cập nhật của PM. Rà soát tự động không thay thế đánh giá chuyên gia.

### htw-r02-crawler — DONE

Implemented the TypeScript crawler with Node fetch and Playwright transports. The live fetch run completed nine successful HTTP requests and recorded five verified pages in research/catalog.json, including one Well-Kept Secrets page and four Electronics 101 pages. The crawler discovered 70 candidate URLs across both sites. Unverified metadata remains unknown.

- File thay đổi: `tools/crawler/src/cli.ts`, `tools/crawler/src/crawl.ts`, `tools/crawler/src/policy.ts`, `tools/crawler/src/transport.ts`, `tools/crawler/test/crawler.test.ts`, `research/catalog.json`, `research/crawl-runs/2026-12-24T04-14-42-990Z.json`
- Lệnh đã chạy / kết quả: $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/crawler typecheck — passed; pnpm --filter @htw/crawler exec vitest run --pool=threads --configLoader runner — 8/8 passed; pnpm --filter @htw/crawler exec tsc -p tsconfig.json --noEmit false --outDir dist --rootDir src — passed before adding tests; node tools/crawler/dist/cli.js --dry-run — passed; node tools/crawler/dist/cli.js --max-pages 4 --fresh — passed, 5 entries and 9 HTTP 200 responses; Node assertions verified five unique catalog URLs, all nine required fields and unknown license status. Temporary compilation outputs removed.
- Vấn đề / blocker: HOST-CHECK: pnpm --filter @htw/crawler start --playwright --max-pages 4 --fresh; Chrome execution remains unverified in the sandbox. The Playwright adapter disables JavaScript and subresources for safe metadata extraction, so JavaScript-only hash-route lessons remain outside this inventory.; The live inventory is a conservative sample. Electronics 101 exposed 69 candidate URLs, of which four were visited. Well-Kept Secrets exposed one static URL.

### htw-q01-tooling-ci — DONE

Đã sửa postbuild cho bản xuất Windows, URL bài Ohm và lỗi tranh chấp khi chuyển hướng trang chủ. Xác minh 24 tệp prefetch từ bản xuất thực tế có bản sao đúng tên và nội dung. Bỏ fixme vì các route smoke đã tồn tại.

- File thay đổi: `apps/web/package.json`, `apps/web/scripts/postbuild.mjs`, `apps/web/scripts/postbuild.test.mjs`, `apps/web/e2e/smoke.spec.ts`, `docs/adr/0081-prefetch-windows.md`, `docs/qa/TEST_STRATEGY.md`
- Lệnh đã chạy / kết quả: pnpm --filter @htw/web exec vitest run --pool=threads --configLoader runner --exclude '**/e2e/**' — 2/2 passed.; pnpm --filter @htw/web exec eslint scripts e2e/smoke.spec.ts — passed.; Node kiểm tra bản xuất thực tế trong thư mục tạm — 24/24 tệp khớp nội dung, đã dọn thư mục tạm.; Node đối chiếu các script README với package.json — passed.; git diff --check -- apps/web/e2e apps/web/package.json docs/qa — passed.; pnpm --filter @htw/web exec tsc --noEmit --incremental false — failed, TS2307 tại registry.ts do thiếu view Ohm.
- Vấn đề / blocker: HOST-CHECK pnpm --filter @htw/web exec playwright test --list; HOST-CHECK pnpm build và pnpm test:e2e sau khi view Ohm có mặt. Sandbox không hỗ trợ Next build hoặc Playwright.; Thiếu packages/renderer-2d/src/views/ohms-law/index.tsx trong workspace hiện tại. Agent phụ trách bài Ohm cần hoàn thiện view trước khi kiểm tra lại TypeScript.; Vitest không có --exclude '**/e2e/**' thu thập nhầm smoke.spec.ts của Playwright. Lệnh có bộ lọc theo README đã qua.

### htw-c10-extract-method — DONE

Hoàn thành bài Extract Method với mô hình TypeScript, so sánh mã trước/sau qua 4 bước, thanh trượt tương tác, nội dung VI/EN và 3 câu hỏi có giải thích. Đã tạo course manifest với riêng bài này, thêm một registry entry lazy-load và giữ trạng thái draft. Kiểm thử xác nhận hành vi tương đương trên toàn bộ 101 đầu vào của mô hình.

- File thay đổi: `packages/simulation-engine/src/models/extract-method/index.ts`, `packages/simulation-engine/src/models/extract-method/index.test.ts`, `packages/renderer-2d/src/views/extract-method/index.tsx`, `packages/renderer-2d/src/views/extract-method/index.test.tsx`, `content/software-design/course.json`, `content/software-design/extract-method/lesson.json`, `content/software-design/extract-method/vi.mdx`, `content/software-design/extract-method/en.mdx`, `content/software-design/extract-method/quiz.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Đã đặt $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' trước các lệnh pnpm.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 42/42 đạt.; pnpm --filter @htw/renderer-2d exec vitest run --pool=threads --configLoader runner — 8/8 đạt, gồm kiểm thử jsdom về thay đổi tham số, tô sáng từng bước, quay lại bước trước và unmount.; pnpm --filter @htw/simulation-engine typecheck — đạt.; pnpm --filter @htw/renderer-2d typecheck — đạt.; pnpm --filter @htw/web typecheck — đạt sau khi view rc-circuit của agent khác xuất hiện.; node --experimental-transform-types --input-type=module -e với registerHooks phân giải import .ts và validateRepository(process.cwd()) từ tools/content-validator/src/run.ts — đạt, 3 khóa học và 6 bài học.; node --input-type=module -e với compile từ @mdx-js/mdx trong apps/web — cả vi.mdx và en.mdx đều biên dịch thành công.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — CLI dùng tsx bị giới hạn trong sandbox. Hàm validateRepository bên dưới CLI đã chạy thành công.; HOST-CHECK pnpm --filter @htw/web dev — mở /vi/lessons/extract-method và /en/lessons/extract-method khi bật draft. Kiểm tra 4 bước tô sáng, thay đổi tiền hàng 49 → 50 → 51 cho tổng 54 → 50 → 51 ở cả hai phiên bản, giao diện sáng/tối và màn hình hẹp. Sandbox không hỗ trợ trình duyệt hoặc next dev.; C09 cần thêm observer-pattern sau extract-method trong cùng module hoặc dùng module riêng để giữ order của extract-method là 1 theo validator.

### htw-c09-observer — DONE

Implemented the bilingual Observer lesson with a tested TypeScript model, interactive graph, subscription controls, ordered event log, three quiz questions and verified sources. Preserved Extract Method in the existing course and added one lazy registry entry. The lesson remains draft. Repository validation passed for all 10 lessons.

- File thay đổi: `packages/simulation-engine/src/models/observer-pattern/index.ts`, `packages/simulation-engine/src/models/observer-pattern/index.test.ts`, `packages/renderer-graph/src/views/observer-pattern/index.tsx`, `packages/renderer-graph/src/views/observer-pattern/index.test.tsx`, `content/software-design/course.json`, `content/software-design/observer-pattern/lesson.json`, `content/software-design/observer-pattern/vi.mdx`, `content/software-design/observer-pattern/en.mdx`, `content/software-design/observer-pattern/quiz.json`, `apps/web/src/simulations/registry.ts`
- Lệnh đã chạy / kết quả: Set $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' before pnpm commands.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 61/61 passed. A final run including temporary validateRepository() coverage passed 62/62 and confirmed all 10 lessons. Removed the temporary test.; pnpm --filter @htw/renderer-graph exec vitest run --pool=threads --configLoader runner — 7/7 passed. jsdom verified subscription edges, score changes, notification order, unsubscribe, reset and Vietnamese controls.; pnpm --filter @htw/simulation-engine typecheck — passed.; pnpm --filter @htw/renderer-graph typecheck — passed.; pnpm --filter @htw/web typecheck — passed.; git diff --check -- apps/web/src/simulations/registry.ts — passed.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — the underlying validateRepository() function passed, but the tsx CLI is unavailable in this sandbox.; HOST-CHECK pnpm --filter @htw/web dev — enable drafts and open /vi/lessons/observer-pattern and /en/lessons/observer-pattern. Subscribe A and B, notify at 10, unsubscribe A, change to 42 and notify. Expect A=10 and B=42. Resubscribe A and confirm B receives first. Check keyboard operation, mobile layout, light/dark themes and reduced motion. Browser execution is unavailable in this sandbox.

### htw-r01-site-analysis — DONE

Completed R01 using host-rendered evidence, public HTML, JavaScript, CSS and GitHub repository searches. Both sites show Vite build fingerprints. No official source repository was confirmed. Documented four lesson examples, five additional UX references, confidence levels and survey limitations.

- File thay đổi: `docs/research/SITE_ANALYSIS.md`, `docs/research/UI_INVENTORY.md`
- Lệnh đã chạy / kết quả: Node fetch of both homepages, public JS/CSS assets and Electronics 101 /ohms-law — HTTP 200 responses.; GitHub API profile, two repository listing pages and four repository searches — 116 public repositories inspected, no confirmed match.; Node assertions against research/evidence/index.json and both Markdown files — passed all 14 local links, eight capture records, viewport widths, SVG/canvas counts and duplicate lesson-heading checks.; git status --short -- docs/research — confirmed both requested documents.
- Vấn đề / blocker: HOST-CHECK: Capture both representative lessons per site at 390×844 and 1440×900 after loading completes, with light and dark themes explicitly selected. Follow the interaction checklist in UI_INVENTORY.md.; All Electronics 101 screenshots show the loading screen. Both Well-Kept Secrets lesson captures represent the same opening step. Quiz submission, playback behavior, simulation response and effective dark mode remain unverified.; Falstad was inaccessible through the web tool. Its UX characterization is limited to the public CircuitJS repository description.

### htw-r03-licenses — DONE

Completed both R03 research documents. Verified all five catalog URLs, five supplementary references and seven §9 projects. Recorded license exceptions, maintenance dates, compatibility assessments and recommendations. Unknown rights remain reference-only.

- File thay đổi: `docs/research/SOURCE_LICENSES.md`, `docs/research/LIBRARY_SURVEY.md`
- Lệnh đã chạy / kết quả: Node fetch against the five catalog URLs returned HTTP 200 and confirmed Dilum Sanjaya in author metadata on all five pages.; Node fetch against GitHub commits, recursive trees, release APIs and pinned license files verified all seven surveyed repositories, including the PhET Ohm’s Law sample.; PowerShell here-string piped to node using node:assert/strict passed coverage, table structure, evidence links, local link resolution and commit-date assertions. Result: PASS 7 24.; git status --short -- docs/research/SOURCE_LICENSES.md docs/research/LIBRARY_SURVEY.md confirmed both new files.
- Vấn đề / blocker: No reuse grant was verified for the five catalog pages. Their code, content and assets remain reference-only.; The public PhET Ohm’s Law repository is unmaintained and contains no application source or LICENSE at the inspected commit.; Compatibility assessments are based on manifests and documentation. Runtime integration and a complete transitive dependency license audit were outside this documentation task.

### htw-q02-ohm-verify — DONE

Hoàn thành Q02. Đã đối chiếu độc lập công thức Ohm và phạm vi test model, thêm 4 kịch bản Playwright, củng cố smoke test và ghi báo cáo QA. Chưa phát hiện lỗi P0/P1 trong phạm vi đã xác minh.

- File thay đổi: `apps/web/e2e/browser-test.ts`, `apps/web/e2e/ohms-law.spec.ts`, `apps/web/e2e/smoke.spec.ts`, `docs/qa/ohm-verification.md`
- Lệnh đã chạy / kết quả: $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/web exec vitest run --pool=threads --configLoader runner — đạt 5/5 sau khi view observer-pattern xuất hiện.; pnpm --filter @htw/web exec tsc --noEmit --incremental false — đạt.; pnpm --filter @htw/web exec eslint e2e/browser-test.ts e2e/smoke.spec.ts e2e/ohms-law.spec.ts — đạt.; git diff --check -- apps/web/e2e — đạt.; Rà soát test model Ohm — bao phủ 2.500 tổ hợp tham số, điện trở tối thiểu, mạch hở và giá trị mặc định. Không chạy lại package ngoài phạm vi thay đổi.
- Vấn đề / blocker: HOST-CHECK pnpm --filter @htw/web build; HOST-CHECK pnpm --filter @htw/web exec playwright test e2e/smoke.spec.ts e2e/ohms-law.spec.ts --project=desktop --project=mobile; Sandbox không hỗ trợ trình duyệt. Các kiểm tra Playwright, bao gồm theo dõi callback RAF và gỡ animation SVG, đang chờ host thực thi.

### htw-p01-pipeline — DONE

Đã triển khai ba CLI importer, generator và translator, thêm scripts gốc, hướng dẫn pipeline và ADR 0082. Cả ba gói vượt qua typecheck và 7/7 bài kiểm thử. Importer cách ly nguồn chưa rõ quyền và bảo vệ nội dung đã sửa. Translator tạo gợi ý theo glossary và checklist, giữ nguyên MDX để người dịch hoàn thiện.

- File thay đổi: `package.json`, `docs/CONTENT_PIPELINE.md`, `docs/adr/0082-content-staging.md`, `tools/content-importer/src/cli.ts`, `tools/content-importer/src/import.ts`, `tools/content-importer/test/import.test.ts`, `tools/content-generator/src/cli.ts`, `tools/content-generator/src/generate.ts`, `tools/content-generator/test/generate.test.ts`, `tools/content-generator/topic.json`, `tools/translator/src/cli.ts`, `tools/translator/src/translate.ts`, `tools/translator/test/translate.test.ts`, `tools/translator/example.json`
- Lệnh đã chạy / kết quả: $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/content-importer typecheck — passed; pnpm --filter @htw/content-importer exec vitest run --pool=threads --configLoader runner — 3/3 passed; pnpm --filter @htw/content-generator typecheck — passed; pnpm --filter @htw/content-generator exec vitest run --pool=threads --configLoader runner — 2/2 passed; pnpm --filter @htw/translator typecheck — passed; pnpm --filter @htw/translator exec vitest run --pool=threads --configLoader runner — 2/2 passed; git diff --check -- package.json — passed
- Vấn đề / blocker: HOST-CHECK pnpm content:import --catalog research/catalog.json --dry-run; HOST-CHECK pnpm content:generate --topic tools/content-generator/topic.json --dry-run; HOST-CHECK pnpm content:translate --input content/electronics/ohms-law/vi.mdx --from vi --dry-run; Chưa có content/glossary.json. Đề xuất host tạo mảng các cặp {vi, en} theo tools/translator/example.json. CLI dùng glossary mẫu khi thiếu tệp chung.; Cả 5 mục catalog hiện có licenseStatus unknown. Importer chỉ chấp nhận reuse-allowed kèm license và licenseEvidence sau khi người duyệt xác nhận.

### htw-d01-deploy-doc — DONE

Đã viết hướng dẫn triển khai static bằng tiếng Việt, gồm thư mục xuất, deep link, basePath, bốn dịch vụ hosting miễn phí, CSP và danh sách tệp cần loại trừ. Đã xác minh HTTP trên bản xuất có sẵn và đối chiếu tài liệu chính thức của các nhà cung cấp. Không triển khai công khai.

- File thay đổi: `docs/DEPLOYMENT.md`
- Lệnh đã chạy / kết quả: node --input-type=module — chạy serve-export.mjs trong cùng tiến trình tại cổng 3291, kiểm tra 7 URL bằng fetch và đối chiếu nội dung với tệp trên đĩa. Đạt 7/7, exit code 0.; Node assert — kiểm tra liên kết nội bộ, khoảng trắng cuối dòng và CSP không chứa unsafe-eval. Đạt.; git status --short -- docs/DEPLOYMENT.md — xác nhận tệp mới.
- Vấn đề / blocker: HOST-CHECK pnpm build và pnpm test:e2e trên bản mới nhất. Kiểm tra HTTP hiện dùng bản xuất có sẵn.; HOST-CHECK Kiểm tra CSP Report-Only trong trình duyệt trước khi bật thực thi.; Triển khai dưới đường dẫn con cần sửa liên kết HTML từ gốc tại apps/web/src/app/(entry)/page.tsx. Đã ghi cảnh báo trong hướng dẫn, ngoài phạm vi sửa mã của D01.

### htw-x01-3d-piston — DONE

Implemented X01 with a pure TypeScript slider-crank model, lazy-loaded 3D primitives, orbit and zoom controls, keyboard-accessible playback, position readings, demand rendering, resource cleanup and an interactive SVG fallback. Added the bilingual mechanics lesson, three quiz questions, verified university references and ADR 0009. The lesson remains draft pending expert review.

- File thay đổi: `packages/simulation-engine/src/models/piston/index.ts`, `packages/simulation-engine/src/models/piston/index.test.ts`, `packages/renderer-3d/src/views/piston/index.tsx`, `packages/renderer-3d/src/views/piston/scene.tsx`, `packages/renderer-3d/src/views/piston/index.test.tsx`, `content/mechanics/course.json`, `content/mechanics/piston/lesson.json`, `content/mechanics/piston/quiz.json`, `content/mechanics/piston/vi.mdx`, `content/mechanics/piston/en.mdx`, `apps/web/src/simulations/registry.ts`, `apps/web/next.config.ts`, `apps/web/src/app/globals.css`, `docs/adr/0009-piston.md`
- Lệnh đã chạy / kết quả: Set $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false' before pnpm commands.; pnpm --filter @htw/simulation-engine typecheck — passed.; pnpm --filter @htw/renderer-3d typecheck — passed.; pnpm --filter @htw/web typecheck — passed.; pnpm --filter @htw/simulation-engine exec vitest run --pool=threads --configLoader runner — 66 tests passed, including five piston tests.; pnpm --filter @htw/renderer-3d exec vitest run --pool=threads --configLoader runner — SVG fallback, stepping, parameter synchronization, Vietnamese labels and animation cleanup passed.; pnpm --filter @htw/web exec vitest run --pool=threads --configLoader runner — 10 tests passed on rerun, including catalog and MDX compilation. Initial run had an Ohm lesson loading timeout.; pnpm --filter @htw/web lint — passed.; git diff --check -- apps/web/src/simulations/registry.ts apps/web/next.config.ts apps/web/src/app/globals.css — passed.
- Vấn đề / blocker: HOST-CHECK pnpm content:validate — run the repository CLI because tsx is unavailable in the worker sandbox.; HOST-CHECK pnpm --filter @htw/web dev — inspect /vi/lessons/piston/ and /en/lessons/piston/ with WebGL enabled and disabled. Verify orbit, zoom, keyboard controls, playback, responsive layout, themes, context loss and GPU cleanup after navigation.; HOST-CHECK pnpm --filter @htw/web build — verify static export and lazy 3D chunk loading during the host QA gate.; Real-device GPU performance and paused rendering were not benchmarked. The model assumes rigid links, constant crank speed and no friction or combustion.

### htw-x02-studio — DONE

Hoàn thành X02 Content Studio tại /vi/studio/ và /en/studio/. Hỗ trợ chỉnh sửa metadata, tham số, quiz, Markdown song ngữ, kiểm tra schema trực tiếp, xem trước văn bản an toàn, hàng đợi duyệt, nhập/xuất bốn tệp và tự lưu localStorage có phiên bản. Trạng thái approved dành riêng cho người duyệt trong Git. Đã viết hướng dẫn và ADR 0022.

- File thay đổi: `apps/web/src/app/[locale]/studio/page.tsx`, `apps/web/src/studio/files.ts`, `apps/web/src/studio/files.test.ts`, `apps/web/src/studio/studio.tsx`, `apps/web/src/studio/studio.test.tsx`, `docs/CONTENT_STUDIO.md`, `docs/adr/0022-content-studio.md`
- Lệnh đã chạy / kết quả: $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/web typecheck — đạt.; $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/web lint — đạt.; $env:PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false'; pnpm --filter @htw/web exec vitest run --pool=threads --configLoader runner — 10/10 kiểm thử đạt trong 4 tệp, gồm 5 kiểm thử Studio.
- Vấn đề / blocker: HOST-CHECK pnpm --filter @htw/web dev — kiểm tra /vi/studio/ và /en/studio/ trên trình duyệt, nhập và tải xuống bốn tệp, tải lại trang, bàn phím và giao diện sáng/tối.; HOST-CHECK pnpm --filter @htw/web build — xác nhận xuất tĩnh cả hai route Studio.; Host bổ sung liên kết điều hướng theo phân công. Bản gọn sử dụng trình sửa JSON trực tiếp cho metadata, tham số và quiz. Thông báo chi tiết từ schema giữ nguyên tiếng Anh.


## Bước tiếp theo
- Xem mục Báo cáo.
