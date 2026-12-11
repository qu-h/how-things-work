# ADR 0020 — Hợp đồng mô phỏng

Trạng thái · Accepted

§6 cần một bộ điều khiển chung cho model có trạng thái thay đổi theo thời gian và model trình diễn một chuỗi bước logic. Model chịu trách nhiệm về thuật toán và kiểm tra tham số. Renderer nhận trạng thái để trình bày.

`SimulationModel<Params, State, Snapshot>` phân biệt hai loại bằng `kind`. Model liên tục dùng `step(dt)` với thời gian tính bằng giây. Model theo bước dùng `stepTo(n)` với chỉ số tuyệt đối. Hai loại cùng có `init`, `reset`, `setParameters`, `snapshot`, `restore` và `dispose`. Kết quả validation có trường `ok` và kèm các issue có đường dẫn khi từ chối. Việc từ chối giữ nguyên model.

Model có trách nhiệm công bố trạng thái ổn định cho renderer và lưu đủ dữ liệu để khôi phục, kể cả tham số và PRNG. Có thể dùng `SeededRandom` trong engine để tái lập chuỗi số. Engine dùng TypeScript thuần và giữ các model bài học trong subpath `models/<id>`.
