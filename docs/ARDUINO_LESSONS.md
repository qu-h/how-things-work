# Viết bài Arduino Uno R3

Đọc [hướng dẫn chuyển đổi](CONVERSION_GUIDE.md) và [ADR 0044](adr/0044-arduino-sketch.md). Xem hai mẫu [bo mạch](../packages/simulation-engine/src/models/arduino-board/index.ts) và [Blink](../packages/simulation-engine/src/models/arduino-blink/index.ts). Chỉ dùng nguồn USB 5 V. Không dùng VIN, jack nguồn hay điện lưới. Ngắt nguồn trước khi đổi dây. LED ngoài cần điện trở nối tiếp.

## Mô hình

1. Tạo `packages/simulation-engine/src/models/<id>/index.ts`. Trong package dùng `../../core/arduino`. Trả về một instance mới từ `createSketch(program, defaults)` cho mỗi lần mount. Tham số là bản ghi phẳng. Giá trị select là chuỗi, slider là số.
2. Viết `validate(p)` cho toàn bộ tham số. Trả về `{ ok: true }` hoặc `{ ok: false, issues: [{ path: ['on'], message: 'Invalid delay' }] }`. Lỗi không đổi trạng thái.
3. `setup(board, p)` chạy ở 0 ms và trả về bộ nhớ riêng. `loop(board, p, memory)` trả về bộ nhớ kế tiếp mỗi 50 ms, kể cả lúc sketch chờ. So sánh `board.millis()` với hạn chờ, không dùng timer hoặc vòng chờ. Muốn mô phỏng nhiều thao tác tức thời, gộp chúng vào cùng bước như lần ghi HIGH đầu tiên của Blink.
4. `line(board, memory)` trả số dòng bắt đầu từ 1, tính cả dòng trống. `read(board, p, memory)` trả các đại lượng riêng của bài, không có tác dụng phụ. Không trả tham chiếu có thể thay đổi. Khung chung đã có `ms`, `line`, `led` (D13) và `serial`. Mã hiển thị là chuỗi tĩnh hoặc mẫu nội suy giá trị đã kiểm tra. Không phân tích hay chạy mã từ brief.
5. Khi lùi, khôi phục snapshot hoặc đổi tham số, mô hình có thể chạy lại từ đầu đến bước đích. Chỉ phụ thuộc vào tham số và đồng hồ mô phỏng. Reset về 0 với tham số hiện tại.

## API bo mạch

- `pinMode(13, 'OUTPUT')`, `digitalWrite(13, true)`, `digitalRead(13)`. D0–D13 dùng số 0–13. Nút nối GND dùng `INPUT_PULLUP` (điện trở kéo lên nội), `setInput(pin, !pressed)`.
- `analogWrite(9, 128)` đặt PWM 8 bit trên một trong các chân 3, 5, 6, 9, 10, 11. `brightness(9)` bằng 128/255. Mô hình dùng giá trị trung bình. `digitalRead` so sánh với ngưỡng 0,5, không tái tạo cạnh xung.
- `setVoltage('A0', 2.5)` rồi `analogRead('A0')` cho 512. A0–A5 có 1024 khoảng lượng tử, mã tối đa 1023. Giới hạn số trong mô hình không bảo vệ phần cứng.
- `Serial.println(value)` giữ 100 dòng gần nhất. Không mô phỏng tốc độ baud.

## Giao diện và kiểm tra

Trong `packages/renderer-2d/src/views/<id>/index.tsx`, dùng factory ổn định với `useSimulation(factory, { dt: UNO_TICK_MS / 1000 })`. Đồng bộ các giá trị shell bằng effect phụ thuộc từng giá trị và `session?.setParameters`. Xem [view Blink](../packages/renderer-2d/src/views/arduino-blink/index.tsx).

Nhập từ `../../core/arduino` trong renderer hoặc `@htw/renderer-2d` bên ngoài. Dùng `UnoBoardSvg`, `BoardExplorer`, `SketchControls`, `CodePanel` và `SerialMonitor` khi sketch có Serial. `Breadboard` vẽ một nhánh có tên chân và GND. Chọn `LED`, `button`, `pot`, `buzzer`, `servo`, `LDR` hoặc `sensor`. Truyền `label` đã dịch và `value` chuẩn hóa 0–1. Chân cùng tên trên hai hình nối với nhau. Đây là sơ đồ chức năng, không phải hướng dẫn cấp nguồn cho tải thật. Nút tương tác phải có điều khiển bàn phím và cảm ứng tương ứng. Khi giảm chuyển động hoặc chu kỳ hiển thị dưới 350 ms, ẩn nhấp nháy lúc chạy và cho xem từng bước khi dừng.

Thêm đúng một lazy import trong registry và đủ bốn tệp nội dung. Chạy `node tools/source-recovery/sync-courses.mjs`. Kiểm tra mốc trước, tại và sau khi đổi trạng thái, biên tham số, snapshot, reset, dòng được tô và thao tác bàn phím theo các lệnh trong hướng dẫn chuyển đổi.
