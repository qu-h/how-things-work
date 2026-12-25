import type { SceneFlow, SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const booking = ['guest', 'trip', 'flight', 'hotel', 'car'];
const durable = [...booking, 'log'];
const services = ['flight', 'hotel', 'car'];
const send = (to: string, kind: string, vi: string, en: string, bounce = false): SceneFlow =>
  ({ route: ['trip', to], kind, caption: t(vi, en), bounce });
const start = { route: ['guest', 'trip'], kind: 'request', caption: t('Đặt chuyến đi', 'Book trip') };
const flight = send('flight', 'write', 'Giữ ghế', 'Reserve seat');
const hotel = send('hotel', 'write', 'Giữ phòng', 'Reserve room');
const failed = send('car', 'fail', 'Hết xe', 'No cars left', true);
const save = send('log', 'write', 'Lưu tiến độ', 'Save progress');
const cancel = send('hotel', 'undo', 'Hủy phòng', 'Cancel room');
const atomic = t('Có', 'Yes');
const saga = { allOrNothing: t('Sau khi xử lý xong', 'Eventual business outcome'),
  blocked: t('Không', 'None'), coord: t('Bộ điều phối', 'Orchestrator') };
const problem = t('Vấn đề', 'Problem');
const method = t('Kỹ thuật', 'Technique');
const recovery = t('Khôi phục', 'Recovery');

export const scene: SceneLesson = {
  id: 'sagas',
  entities: [
    { id: 'guest', kind: 'client', label: t('Hành khách', 'Traveller'), x: 90, y: 160 },
    { id: 'trip', kind: 'server', label: t('Chuyến đi', 'Trip service'), x: 330, y: 160 },
    { id: 'bus', kind: 'queue', label: t('Kênh sự kiện', 'Event bus'), x: 330, y: 160 },
    { id: 'log', kind: 'database', label: t('Nhật ký', 'Saga log'), x: 330, y: 270 },
    { id: 'flight', kind: 'server', label: t('Chuyến bay', 'Flights'), x: 610, y: 55 },
    { id: 'hotel', kind: 'server', label: t('Khách sạn', 'Hotels'), x: 610, y: 160 },
    { id: 'car', kind: 'server', label: t('Thuê xe', 'Cars'), x: 610, y: 265 },
    { id: 'support', kind: 'queue', label: t('Hỗ trợ', 'Support'), x: 90, y: 270 },
  ],
  links: [
    ['guest', 'trip'], ['trip', 'flight'], ['trip', 'hotel'], ['trip', 'car'],
    ['trip', 'log'], ['log', 'support'], ['guest', 'bus'], ['bus', 'flight'],
    ['bus', 'hotel'], ['bus', 'car'],
  ],
  legend: {
    request: t('Yêu cầu', 'Request'), write: t('Ghi', 'Write'), fail: t('Sự cố', 'Failure'),
    vote: t('Chuẩn bị', 'Prepare'), abort: t('Hủy giao dịch', 'Abort'),
    undo: t('Bù trừ', 'Compensate'), event: t('Sự kiện', 'Event'),
  },
  metrics: [
    { id: 'allOrNothing', label: t('Trọn gói?', 'All or nothing?'), direction: 'neutral' },
    { id: 'blocked', label: t('Chờ khóa liên dịch vụ', 'Cross-service blocking'), direction: 'neutral' },
    { id: 'coord', label: t('Điều phối', 'Coordination'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'partial', chapter: problem, title: t('Có vé và phòng nhưng thiếu xe', 'A seat and a room but no car'),
      body: [t('Mỗi dịch vụ giữ dữ liệu riêng. Khi nơi cho thuê báo hết xe, hai nơi kia đã ghi nhận đặt chỗ và thu tiền.',
        'Each service owns its data. When the rental desk runs out of cars, the airline and hotel have already booked and charged the traveller.')],
      changes: [t('+ Hai giao dịch cục bộ đã hoàn tất', '+ Two local transactions committed')],
      metrics: { allOrNothing: t('Không', 'No'), blocked: null, coord: t('Không', 'None') },
      visible: booking, highlighted: ['car'], flows: [start, flight, hotel, failed],
    },
    {
      id: 'prepare', chapter: method, title: t('Cam kết hai pha (2PC)', 'Two-phase commit (2PC)'),
      body: [t('Pha một hỏi cả ba bên có thể cam kết không. Pha hai chỉ cho ghi chính thức nếu tất cả đồng ý. Bên thuê xe từ chối nên bộ điều phối yêu cầu hủy.',
        'Phase one asks all three participants to prepare. Phase two commits only on unanimous approval. Cars votes no, so the coordinator orders an abort.')],
      callout: { kind: 'tip', text: t('Mỗi bên phải hỗ trợ giao thức này.', 'Every participant must support the protocol.') },
      changes: [t('~ Dịch vụ chuyến đi thu phiếu', '~ Trip service collects votes')],
      metrics: { allOrNothing: atomic, blocked: t('Trong lúc quyết định', 'During decision'), coord: t('2PC', '2PC') },
      highlighted: ['trip'], flows: [
        ...services.map(id => send(id, 'vote', id === 'car' ? 'Từ chối' : 'Đồng ý', id === 'car' ? 'No' : 'Yes', true)),
        ...['flight', 'hotel'].map(id => send(id, 'abort', 'Nhả khóa', 'Release locks')),
      ],
    },
    {
      id: 'blocked', chapter: problem, title: t('Cả ba đã sẵn sàng rồi mất liên lạc', 'All three prepare, then lose contact'),
      body: [t('Lần này cả ba bỏ phiếu thuận. Bộ điều phối dừng trước khi gửi quyết định. Các bên giữ khóa nên khách khác cũng phải chờ nếu chọn cùng chỗ.',
        'This time all three vote yes. The coordinator crashes before delivering a decision. Held locks delay other travellers requesting the same inventory.')],
      changes: [t('− Mất quyết định cuối cùng', '− Final decision unavailable')],
      metrics: { allOrNothing: atomic, blocked: t('3 dịch vụ', '3 services'), coord: t('2PC', '2PC') },
      highlighted: services, flows: [{ ...start, kind: 'fail', caption: t('Chưa có hồi đáp', 'No reply yet') }],
    },
    {
      id: 'compensate', chapter: method, title: t('Saga bù trừ từng chỗ đã đặt', 'A saga compensates completed bookings'),
      body: [t('Từng nơi tự hoàn tất giao dịch và nhả khóa. Nếu hết xe, dịch vụ chuyến đi tạo hai giao dịch mới theo thứ tự ngược, hủy phòng rồi hủy vé.',
        'Each service commits and releases its locks locally. If cars run out, the trip service starts two new transactions in reverse order, cancelling the room and then the flight.')],
      changes: [t('+ Hai lệnh bù trừ', '+ Two compensations')],
      metrics: { ...saga, coord: t('Saga', 'Saga') }, highlighted: ['hotel', 'flight'],
      flows: [flight, hotel, failed, cancel, send('flight', 'undo', 'Hủy vé', 'Cancel flight')],
    },
    {
      id: 'orchestrate', chapter: method, title: t('Ai quyết định bước tiếp theo?', 'Who decides the next step?'),
      body: [t('Dịch vụ chuyến đi làm bộ điều phối. Sau mỗi phản hồi, nó ghi trạng thái bền vững để biết nên đặt tiếp hay bắt đầu bù trừ khi khởi động lại.',
        'The trip service orchestrates the work. It persists each response so a restart can resume booking or begin compensation.')],
      changes: [t('+ Nhật ký theo mã chuyến đi', '+ Durable log per trip')],
      visible: durable, highlighted: ['log'], metrics: saga, flows: [start, flight, save, hotel],
    },
    {
      id: 'events', chapter: method, title: t('Phối hợp qua sự kiện', 'Choreography through events'),
      body: [t('Khách sạn nghe tin đã đặt vé rồi phát tin đã giữ phòng. Dịch vụ thuê xe phản ứng với tin đó. Khi hết xe, cả hai bên nhận thông báo để hủy.',
        'Hotels reacts to a flight booking and announces a room reservation. Cars reacts to that event. A rental failure notifies both earlier services to cancel.')],
      changes: [t('~ Quy tắc chuyển bước nằm ở từng dịch vụ', '~ Each service owns its transition rules')],
      visible: ['guest', 'bus', ...services], highlighted: ['bus'], metrics: { ...saga, coord: t('Sự kiện', 'Events') },
      flows: [
        { route: ['guest', 'bus', 'flight'], kind: 'request', caption: t('Bắt đầu', 'Start') },
        { route: ['flight', 'bus', 'hotel'], kind: 'event', caption: t('Đã đặt vé', 'Flight booked') },
        { route: ['hotel', 'bus', 'car'], kind: 'event', caption: t('Đã giữ phòng', 'Room reserved') },
        ...['hotel', 'flight'].map(id => ({ route: ['car', 'bus', id], kind: 'event', caption: t('Hết xe', 'Car unavailable') })),
      ],
    },
    {
      id: 'pending', chapter: t('Đánh đổi', 'Trade-off'), title: t('Ghế đang giữ đã hiện là bận', 'A pending seat already looks taken'),
      body: [t('Saga thiếu tính cô lập giữa các bước. Hãy kiểm tra xe trước vì dễ hết, giữ chỗ ở trạng thái chờ rồi mới thu tiền và gửi thư xác nhận.',
        'A saga lacks isolation between steps. Check scarce cars first, mark reservations pending and defer charging and confirmation emails until the end.')],
      changes: [t('~ Kiểm tra xe trước khi giữ ghế', '~ Check cars before holding a seat')],
      visible: durable, highlighted: ['car'], metrics: saga,
      flows: [send('car', 'request', 'Kiểm tra xe', 'Check availability', true), flight, hotel, save],
    },
    {
      id: 'resume', chapter: recovery, title: t('Hai yêu cầu, một phòng', 'Two requests, one room'),
      body: [t('Khách sạn đã giữ phòng nhưng bộ điều phối dừng trước khi ghi nhật ký. Khi nhận lại cùng khóa 81-hotel, khách sạn trả mã đặt cũ.',
        'Hotels booked the room before the orchestrator crashed without logging it. On receiving 81-hotel again, Hotels returns the original reservation.')],
      changes: [t('~ Dùng lại khóa của cùng một thao tác', '~ Reuse the same operation key')],
      highlighted: ['hotel'], metrics: saga, flows: [hotel, send('hotel', 'request', 'Thử lại 81-hotel', 'Retry 81-hotel', true), save],
    },
    {
      id: 'retry', chapter: recovery, title: t('Nếu không hủy được phòng?', 'What if cancellation fails?'),
      body: [t('Khách sạn mất kết nối khi cần hủy phòng. Ghi lại việc còn dang dở, tăng dần khoảng chờ giữa các lần thử và chuyển cho nhân viên sau 4 giờ nếu vẫn kẹt.',
        'Hotels is offline during compensation. Persist the outstanding cancellation, space retries further apart and escalate after four hours if unresolved.')],
      changes: [t('+ Hàng đợi hỗ trợ sau 4 giờ', '+ Support queue after 4 hours')],
      added: ['support'], metrics: saga, flows: [cancel, save,
        { route: ['log', 'support'], kind: 'fail', caption: t('Cần đối soát', 'Needs reconciliation') }],
    },
    {
      id: 'unknown', chapter: recovery, title: t('Hết giờ chờ khi thuê xe', 'Rental request times out'),
      body: [t('Có thể xe đã được đặt nhưng phản hồi bị mất. Tra mã 81-car cho thấy đã đặt thành công. Bộ điều phối ghi kết quả rồi tiếp tục.',
        'The car may be booked even if the reply was lost. Looking up 81-car confirms a booking. The orchestrator records it and continues.')],
      changes: [t('~ Chưa rõ → đã đặt', '~ Unknown → booked')],
      visible: durable, highlighted: ['car'], metrics: saga,
      flows: [send('car', 'fail', 'Hết giờ chờ', 'Timeout'), send('car', 'request', 'Tra 81-car', 'Look up 81-car', true), save],
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'), title: t('Khi nào có thể xác nhận?', 'When is confirmation safe?'),
      body: [t('2PC có thể chờ khi giữ khóa. Saga cho phép thấy trạng thái tạm thời. Chỉ xác nhận sau khi kiểm tra đủ ba kết quả, và bảo đảm cả lệnh đặt lẫn lệnh hủy đều an toàn khi lặp.',
        '2PC can wait while holding locks. Sagas expose intermediate states. Confirm only after checking all three results and make both booking and cancellation safe to repeat.')],
      changes: [t('+ Xác nhận sau khi đối chiếu', '+ Confirm after reconciliation')],
      metrics: saga, highlighted: ['trip'], flows: [save, { route: ['trip', 'guest'], kind: 'event', caption: t('Đã đủ ba chỗ', 'All three booked') }],
    },
  ],
};
