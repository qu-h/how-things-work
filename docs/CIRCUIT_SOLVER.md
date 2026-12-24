# Bộ giải mạch cho bài Điện tử

Dùng `solveCircuit(netlist, options?)` từ `@htw/simulation-engine`. Trong chính package đó, model có thể import từ `../../core/circuit`. Mỗi lần gọi giải một điểm làm việc DC hoặc tiến đúng một bước thời gian. Hàm không giữ trạng thái giữa các lần gọi.

## Ví dụ LED đỏ nối tiếp điện trở

```ts
import { solveCircuit, type Netlist } from '@htw/simulation-engine';

const circuit: Netlist = {
  ground: '0',
  nodes: ['supply', 'anode'],
  elements: [
    { id: 'battery', kind: 'voltage', a: 'supply', b: '0', volts: 5.15 },
    { id: 'limit', kind: 'resistor', a: 'supply', b: 'anode', ohms: 330 },
    { id: 'light', kind: 'led', a: 'anode', b: '0', color: 'red' },
  ],
};
const r = solveCircuit(circuit);
if (!r.converged) throw new Error('No operating point');
const milliamps = r.currents.light! * 1000;
```

Ở 10 mA, tiếp giáp đỏ sụt 1,8 V và điện trở nội 5 Ω sụt 0,05 V. Nút anode đạt 1,85 V. Điện trở ngoài sụt 3,3 V và tiêu tán 33 mW. Pin cấp 51,5 mW nên `r.power.battery` bằng −0,0515 W.

## Quy ước

- `nodes` liệt kê các nút, có thể bỏ qua nút tham chiếu `ground` (0 V). Tên nút và id linh kiện phải duy nhất trong từng nhóm. Dùng đơn vị SI và số hữu hạn.
- Mỗi `CircuitElement` có `id, kind, a, b`. Điện áp nhánh bằng V(a) − V(b), dòng dương đi từ a sang b. `voltages` tra theo nút, `currents`, `power` và `baseCurrents` tra theo id. Công suất dương là công suất nhận. Nguồn nuôi riêng của op-amp không được mô hình hóa.
- Đọc kết quả chỉ khi `converged` đúng. `iterations` đếm lần giải hệ. Mạch có nút trôi, vòng dây lý tưởng dư ràng buộc, nguồn mâu thuẫn hay hồi tiếp dao động có thể không giải được. Hiển thị thông báo và giữ trạng thái hợp lệ trước đó. Tên nút sai, id trùng hoặc giá trị dương bắt buộc sai gây ngoại lệ.

| kind | Trường và hành vi |
| --- | --- |
| resistor | `ohms` dương |
| voltage, current | `volts` hoặc `amps` có dấu, nguồn lý tưởng |
| switch, wire | `closed: false` ngắt dòng, `true` như dây nối 0 V |
| diode, led, zener | a là anode. `series` dương mặc định 1 Ω (LED 5 Ω). `forward` là điện áp tiếp giáp ở 10 mA, mặc định 0,7 V hoặc `LED_VF[color]` cho LED. Zener cần `breakdown` dương ở chiều ngược |
| capacitor | `farads` dương, `initial` mặc định 0 V. Hở mạch ở DC |
| npn, pnp | a là collector, b là emitter, `base` là tên nút cực gốc. `beta` mặc định 100 |
| opamp | a là đầu ra so với b, `plus` và `minus` là tên nút vào. `low`, `high` là giới hạn điện áp. `mode: 'comparator'` cho mức cao khi V+ lớn hơn V−, còn lại mức thấp. `mode: 'linear'` dùng `gain` mặc định 100000 rồi giới hạn theo hai mức |

`LED_VF` gồm red 1,8 V, orange 2 V, yellow 2,1 V, green 2,2 V, blue 3,2 V và white 3,3 V. Đây là giá trị minh họa. Shockley dùng nVt bằng 50 mV, nhánh đánh thủng ngược dùng 30 mV. Không suy ra giới hạn an toàn của linh kiện thật.

Với NPN, dòng base bằng phần dương của (Vbe − 0,65 V) / 100 Ω. Dòng collector bằng giá trị nhỏ hơn giữa βIb và phần dương của (Vce − 0,2 V) / 1 Ω. PNP đảo dấu điện áp và dòng. `currents` là dòng collector, `baseCurrents` là dòng vào base, công suất tính cả hai. Mô hình bỏ qua hoạt động đảo cực và tích trữ điện tích.

## Biến trở và cảm biến

- Trải `...potentiometer('p', 'supply', 'tap', '0', 10000, 0.25)` vào elements. Khi không tải, điện áp tap bằng 25% điện áp nguồn. Hai phần có id p-a và p-b. Ở vị trí 0 hoặc 1, phần có điện trở bằng 0 trở thành dây.
- `ldrResistance(lux, at10Lux = 10000, gamma = 0.7)` trả về R10 × (10 / lux)^γ. Dùng độ rọi dương.
- `ntcResistance(celsius, at25 = 10000, beta = 3950)` trả về R25 × exp[β(1/T − 1/298,15)] với T tính bằng kelvin. Gán kết quả hai hàm cảm biến vào `ohms`.

## Tích hợp vào bài

Với bài tĩnh, xem [conductors](../packages/simulation-engine/src/models/conductors/index.ts). Kiểm tra tham số trước khi dựng netlist, lấy số đo từ kết quả và lưu state mới. Đặt lại bước quan sát khi reset, giữ tham số đã chọn. View đồng bộ qua `session.setParameters` và gửi thay đổi về shell qua `onParametersChange`.

Với bài động, model lưu điện áp từng tụ theo id và dùng cùng một dt (giây) ở mọi bước. Ví dụ với tụ c nối từ out xuống ground và dt bằng 1 µs, trong `step` gọi:

```ts
const next = solveCircuit(netlist, { dt: 1e-6, previous: { c: state.vc } });
if (next.converged) state = { ...state, vc: next.voltages.out! };
```

Nếu b khác ground, lưu V(a) − V(b). Bước đầu tiên có thể bỏ previous để dùng initial. Euler lùi dùng I = C(V mới − V cũ)/dt. Chọn dt nhỏ so với hằng số thời gian ngắn nhất và kiểm tra lại với nửa dt. Snapshot cần chứa điện áp tụ, thời điểm và tham số để tua lại được. Chỉ bài có timeline mới hiển thị PlaybackControls.

## Sơ đồ SVG

Import từ `@htw/renderer-2d`, đặt trong Stage. Diode, Zener, LED, Capacitor, Potentiometer, LDR và Thermistor có chân tại (−24, 0), (24, 0) trước khi dịch x, y và xoay rotation theo độ. Anode và cực dương ở trái. LED nhận glow từ 0 đến 1 và glowColor. Capacitor nhận polarised. Con chạy ở (0, −24). Transistor nhận kind npn hoặc pnp, chân B (−24, 0), C (12, −24), E (12, 24). OpAmp có đầu − (−24, −9), đầu + (−24, 9), đầu ra (24, 0). Ground nối tại gốc. MeterLabel nhận value và unit. CurveChart nhận points dạng cặp [x, y], xLabel, yLabel và kích thước tùy chọn. Ghi đơn vị trên nhãn và cung cấp số đo bằng văn bản ngoài SVG.
