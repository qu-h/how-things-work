import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneEntity, SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const entities: SceneEntity[] = [
  { id: 'trip', kind: 'server', x: 120, y: 160, label: t("Đặt chuyến", "Trip") },
  { id: 'flight', kind: 'database', x: 530, y: 52, label: t("Vé máy bay", "Flight") },
  { id: 'hotel', kind: 'database', x: 530, y: 160, label: t("Khách sạn", "Hotel") },
  { id: 'car', kind: 'database', x: 530, y: 268, label: t("Thuê xe", "Car") },
];

function frame(id: string, title: SceneText, flows: SceneFlow[], values: PracticeFrame['values']): PracticeFrame {
  const legend = {
    book: t("Đặt chỗ", "Book"),
    fail: t("Hết xe", "Sold out"),
    lock: t("Chuẩn bị", "Prepare"),
    undo: t("Hủy", "Cancel"),
    retry: t("Thử lại", "Retry")
  };
  return {
    values,
    scene: {
      id, entities, legend, metrics: [],
      links: [["trip","flight"],["trip","hotel"],["trip","car"]],
      steps: [{ id, title, chapter: title, body: [], changes: [], metrics: {}, flows,
        highlighted: [...new Set(flows.flatMap(flow => flow.route))] }],
    },
  };
}

export const scenario: ChoiceScenario = {
  id: 'practice-half-trip', kind: 'incident',
  brief: t("Ba dịch vụ dùng ba cơ sở dữ liệu riêng. Khách đã trả 640 USD cho vé máy bay và phòng khách sạn thì hãng xe báo hết xe. Khách chỉ muốn mua trọn gói.", "Three services use separate databases. A traveller has paid $640 for a flight and hotel when the rental desk reports no cars left. The traveller needs the whole package."),
  ask: t("Dịch vụ đặt chuyến nên xử lý thế nào?", "How should the booking service respond?"),
  gauges: [
    { id: 'trip', label: t("Khách còn giữ", "The traveller holds") },
    { id: 'charged', label: t("Tiền thực trả", "Charged") },
    { id: 'locks', label: t("Khóa ghế và phòng liên dịch vụ", "Seats and rooms locked") },
    { id: 'whole', label: t("Trọn gói hoặc hủy hết", "All or nothing") },
  ],
  start: frame('start', t("Chuyến đi dang dở", "Partial trip"), [
      { kind: 'book', route: ["trip","flight"], caption: t("Đã đặt vé", "Flight booked") },
      { kind: 'book', route: ["trip","hotel"], caption: t("Đã đặt phòng", "Room booked") },
      { kind: 'fail', route: ["car","trip"], caption: t("Không còn xe", "No cars left") }
    ], {
      trip: { value: t("Vé và phòng", "flight + hotel"), tone: 'bad' },
      charged: { value: t("640 USD", "$640"), tone: 'bad' },
      locks: { value: t("Không", "none"), tone: 'good' },
      whole: { value: t("Không", "no"), tone: 'bad' }
    }),
  options: [
    {
      id: 'local', verdict: 'bad',
      text: t("Gói cả ba lần đặt vào một giao dịch cục bộ", "Wrap all bookings in one local transaction"),
      explanation: t("Lệnh hoàn tác tại dịch vụ đặt chuyến không thể thu hồi hai giao dịch đã hoàn tất ở hai cơ sở dữ liệu khác. Khách vẫn mất 640 USD.", "A local rollback cannot reverse commits at the airline and hotel databases. The traveller still pays $640."),
      outcome: frame('local', t("Hai giao dịch đã hoàn tất", "Two commits stand"), [
        { kind: 'book', route: ["trip","flight"], caption: t("Vé vẫn còn", "Ticket retained") },
        { kind: 'book', route: ["trip","hotel"], caption: t("Phòng vẫn còn", "Room retained") }
      ], {
        trip: { value: t("Vé và phòng", "flight + hotel"), tone: 'bad' },
        charged: { value: t("640 USD", "$640"), tone: 'bad' },
        locks: { value: t("Không", "none"), tone: 'good' },
        whole: { value: t("Không", "no"), tone: 'bad' }
      }),
    },
    {
      id: 'prepare', verdict: 'ok',
      text: t("Dùng cam kết hai pha ngay từ đầu", "Use two-phase commit from the outset"),
      explanation: t("Nếu cả ba hỗ trợ giao thức, bên xe bỏ phiếu từ chối nên cả nhóm hủy. Trong lúc chờ quyết định, ghế và phòng bị khóa. Điều phối viên gặp sự cố có thể kéo dài thời gian chờ.", "If all participants support the protocol, the car service votes no and all abort. Seats and rooms stay locked pending the decision, potentially longer if the coordinator fails."),
      outcome: frame('prepare', t("Dừng trước khi cam kết", "Abort before commit"), [
        { kind: 'lock', route: ["trip","flight"], caption: t("Khóa ghế", "Lock seat") },
        { kind: 'lock', route: ["trip","hotel"], caption: t("Khóa phòng", "Lock room") },
        { kind: 'fail', route: ["car","trip"], caption: t("Xe từ chối, nhả khóa", "Car votes no, release locks") }
      ], {
        trip: { value: t("Không còn gì", "nothing"), tone: 'good' },
        charged: { value: t("0 USD", "$0"), tone: 'good' },
        locks: { value: t("Mỗi lần đặt", "during every booking"), tone: 'warn' },
        whole: { value: t("Có", "yes"), tone: 'good' }
      }),
    },
    {
      id: 'saga', verdict: 'best',
      text: t("Dùng saga để hủy phòng rồi hủy vé", "Use a saga to cancel the room, then the flight"),
      explanation: t("Dịch vụ điều phối gửi hai yêu cầu hủy mới theo thứ tự ngược. Khách được hoàn tiền mà không cần giữ khóa xuyên dịch vụ, nhưng phải chờ cả hai bước xong.", "The coordinator issues new cancellation requests in reverse order. The refund needs no cross-service locks, but recovery takes both steps."),
      outcome: frame('saga', t("Bù trừ theo thứ tự ngược", "Compensate in reverse"), [
        { kind: 'fail', route: ["car","trip"], caption: t("Hết xe", "Sold out") },
        { kind: 'undo', route: ["trip","hotel"], caption: t("1. Hủy phòng", "1. Cancel room") },
        { kind: 'undo', route: ["trip","flight"], caption: t("2. Hủy vé", "2. Cancel flight") }
      ], {
        trip: { value: t("Không còn gì", "nothing"), tone: 'good' },
        charged: { value: t("0 USD · đã hoàn tiền", "$0 · refunded"), tone: 'good' },
        locks: { value: t("Không", "none"), tone: 'good' },
        whole: { value: t("Sau khi bù trừ", "eventually"), tone: 'good' }
      }),
    },
    {
      id: 'retry', verdict: 'bad',
      text: t("Tiếp tục đặt xe cho đến khi thành công", "Keep retrying the rental"),
      explanation: t("Hãng đã xác nhận hết xe. Gửi lại yêu cầu không tạo thêm xe hay trả lại tiền vé và phòng.", "The rental desk confirmed a shortage. Retrying creates no inventory and refunds neither booking."),
      outcome: frame('retry', t("Vẫn hết xe", "Still sold out"), [
        { kind: 'retry', route: ["trip","car"], caption: t("Đặt xe lại", "Try again") },
        { kind: 'fail', route: ["car","trip"], caption: t("Vẫn hết xe", "Still sold out") }
      ], {
        trip: { value: t("Vé và phòng", "flight + hotel"), tone: 'bad' },
        charged: { value: t("640 USD", "$640"), tone: 'bad' },
        locks: { value: t("Không", "none"), tone: 'good' },
        whole: { value: t("Không", "no"), tone: 'bad' }
      }),
    },
  ],
  takeaway: t("Chuẩn bị thao tác bù cho từng bước. Nếu có thể, kiểm tra phần dễ thất bại trước và thu tiền sau cùng.", "Plan compensation for each step. Where possible, try the riskiest reservation first and charge last."),
};

export const createModel = () => createPracticeModel(scenario);
