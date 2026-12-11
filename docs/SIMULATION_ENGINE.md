# Simulation Engine

`@htw/simulation-engine` cung cấp hợp đồng model và điều khiển thời gian bằng TypeScript thuần. `@htw/renderer-2d` dùng kết quả từ model để hiển thị SVG và nối các thao tác điều khiển với React.

## Viết model

- Đặt mỗi model trong `packages/simulation-engine/src/models/<id>/index.ts` và dùng đường dẫn import `@htw/simulation-engine/models/<id>`.
- Chọn `ContinuousModel<Params, State, Snapshot>` với `kind: 'continuous'` và `step(dt)` tính bằng giây, hoặc `StepBasedModel<Params, State, Snapshot>` với `kind: 'step-based'` và `stepTo(n)` nhận chỉ số tuyệt đối. `stepTo(n)` có thể được gọi để nhảy nhiều bước. Kết quả phải tương đương với đi qua từng bước.
- Gọi `init(parameters, seed)` với tham số ban đầu đã kiểm tra trước khi tạo `Timeline`. Định nghĩa một seed mặc định cố định cho model.
- Khi gọi `setParameters` với bộ tham số đầy đủ, trả `{ ok: true }` nếu cập nhật được hoặc `{ ok: false, issues }` nếu có lỗi. Mỗi issue gồm `path` và `message`. Khi từ chối, giữ nguyên tham số, trạng thái và PRNG.
- `reset()` đưa model về bước 0 với bộ tham số hiện hành và seed từ `init()`. `snapshot()` phải giữ dữ liệu độc lập đủ để khôi phục và tính tiếp, gồm cả tham số, bước logic và trạng thái PRNG nếu có. `restore()` đọc snapshot mà không giữ tham chiếu có thể bị sửa. Mỗi `state` đã công bố phải giữ giá trị ổn định sau các lần cập nhật.
- Dùng `SeededRandom` để tạo số trong khoảng `[0, 1)`. Seed và snapshot của PRNG là số nguyên 32 bit không dấu. Lưu `random.snapshot()` trong snapshot của model và dùng `random.restore(snapshot.random)` khi tua lại.

## Điều khiển thời gian

`new Timeline(model, { dt, lastStep })` nhận một model đã khởi tạo ở bước 0. `dt` mặc định là 1/60 giây cho model liên tục và 1 giây cho model theo bước. Có thể đặt `lastStep` để dừng tại một bước cuối xác định.

Gọi `play()`, rồi truyền thời gian thực tính bằng giây cho `tick(elapsed)`. Bộ tích lũy giữ lại phần chưa đủ một bước. `setSpeed(multiplier)` thay đổi tốc độ phát bằng cách nhân thời gian thực với một hệ số dương. `pause()` giữ lại phần bước chưa đủ, còn `seek(n)`, `stepBack()` và `stepForward()` dừng phát và xóa phần này.

Tua lùi khôi phục snapshot tại `firstStep` rồi tính lại đến đích. Tua tới dùng trạng thái hiện hành. `replay()` tua về `firstStep` và chạy lại ở tốc độ đang chọn. Mỗi cập nhật tham số thành công tạo mốc mới ở vị trí hiện hành, giữ trạng thái vừa cập nhật và giới hạn tua lùi đến mốc đó. `reset()` đưa lịch sử về bước 0 với tham số mới nhất. Gọi `dispose()` khi kết thúc phiên để giải phóng model.

## Kết nối với React và SVG

Truyền một hàm ổn định vào `useSimulation(createModel, { dt, lastStep })`. Mỗi lần gọi, hàm này phải tạo và khởi tạo một instance riêng. Khai báo hàm ở cấp module khi cấu hình cố định hoặc dùng `useCallback` khi hàm phụ thuộc props. Hook trả `null` trước khi khởi tạo, sau đó trả `state`, `position`, trạng thái phát và các điều khiển của Timeline. Dùng `session.setParameters` để đồng bộ kết quả kiểm tra, trạng thái hiển thị và lịch sử. Hook tự huỷ requestAnimationFrame và dispose model khi đổi phiên hoặc unmount.

```tsx
const session = useSimulation(createModel);

return (
  <Stage
    viewBox={[0, 0, 240, 120]}
    title="Mạch điện"
    description="Pin và các linh kiện nối bằng dây dẫn."
  >
    <Battery x={60} y={60} />
    <Wire d="M84 60H156" flowSpeed={session?.isPlaying ? 36 : 0} />
    <Resistor x={180} y={60} />
  </Stage>
);
```

`Stage` dùng `title` làm tên truy cập và `description` làm mô tả. Có thể truyền `viewport={{ zoom, panX, panY }}` để phóng quanh tâm và dịch khung nhìn theo đơn vị SVG. Các ký hiệu mạch đặt hai đầu nối ở `x = ±24` trước khi áp dụng tọa độ và góc quay. `MeterLabel` ghép giá trị định dạng sẵn với đơn vị.

`Wire.flowSpeed` là tốc độ minh hoạ bằng đơn vị SVG trên giây. Dấu của giá trị chọn chiều dọc theo path. Giá trị 0 ẩn nét minh hoạ. Tốc độ trôi electron là đại lượng vật lý riêng. Khi trình duyệt yêu cầu giảm chuyển động, dây vẫn hiển thị nét đứt tĩnh và điều khiển phát mô phỏng vẫn hoạt động theo yêu cầu của người học.
