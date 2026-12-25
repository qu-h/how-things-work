import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const booking = (vi: string, en: string, rejected = false) => [
  { route: ['ana', 'a', 'db'], kind: 'first', caption: t('Ana đặt ghế', 'Ana requests a seat') },
  { route: ['ben', 'b', 'db'], kind: 'second', caption: t('Ben đặt ghế', 'Ben requests a seat') },
  { route: ['db', 'b', 'ben'], kind: rejected ? 'reject' : 'reply', caption: t(vi, en) },
];
const result = (seatsLeft: number | null, sold: number | null, lockWait: number) => ({
  seatsLeft, sold, lockWait, oversold: sold === 2 ? t('Có', 'Yes') : t('Không', 'No'),
});
const payment = { route: ['a', 'pay'], kind: 'pay', caption: t('Thanh toán', 'Payment'), bounce: true };

export const scene: SceneLesson = {
  id: 'transactions',
  entities: [
    { id: 'ana', kind: 'client', label: t('Ana', 'Ana'), x: 90, y: 70 },
    { id: 'ben', kind: 'client', label: t('Ben', 'Ben'), x: 90, y: 250 },
    { id: 'a', kind: 'server', label: t('Máy chủ 1', 'Server 1'), x: 310, y: 70 },
    { id: 'b', kind: 'server', label: t('Máy chủ 2', 'Server 2'), x: 310, y: 250 },
    { id: 'db', kind: 'database', label: t('Dữ liệu', 'Database'), x: 610, y: 160 },
    { id: 'pay', kind: 'bank', label: t('Cổng trả tiền', 'Payments'), x: 610, y: 45 },
    { id: 'x', kind: 'bank', label: t('Tài khoản A', 'Account A'), x: 610, y: 70 },
    { id: 'y', kind: 'bank', label: t('Tài khoản B', 'Account B'), x: 610, y: 250 },
  ],
  links: [['ana','a'], ['ben','b'], ['a','db'], ['b','db'], ['a','pay'], ['a','x'], ['b','y'], ['a','y'], ['b','x']],
  legend: {
    first: t('Ana', 'Ana'), second: t('Ben', 'Ben'), reply: t('Phản hồi', 'Reply'),
    reject: t('Từ chối', 'Rejected'), pay: t('Giao dịch thẻ', 'Card charge'),
  },
  metrics: [
    { id: 'seatsLeft', label: t('Ghế còn trống', 'Seats left'), direction: 'neutral', max: 1 },
    { id: 'sold', label: t('Vé đã xác nhận', 'Tickets confirmed'), direction: 'neutral', max: 2 },
    { id: 'oversold', label: t('Bán trùng', 'Oversold'), direction: 'neutral' },
    { id: 'lockWait', label: t('Chờ khóa', 'Lock wait'), direction: 'lower', unit: ' ms', max: 3000 },
  ],
  steps: [
    {
      id: "seat", chapter: t("Đặt vé", "Booking"),
      title: t("Ghế cuối cùng", "The last seat"),
      body: [t("Ana và Ben vào hai máy chủ khác nhau. Cả hai máy đều hỏi cùng một cơ sở dữ liệu xem ghế 7 còn trống không.", "Ana and Ben reach separate servers. Both servers ask the same database whether seat 7 is free.")],
      changes: [t("+ Còn một ghế", "+ One seat available")],
      visible: ['ana','ben','a','b','db'], metrics: result(1,0,0), flows: booking('Còn một ghế', 'One left'),
    },
    {
      id: "race", chapter: t("Đặt vé", "Booking"),
      title: t("Hai vé cho một ghế", "Two tickets for one seat"),
      body: [t("Cả hai đọc 1 trước lần ghi đầu tiên. Mỗi máy tính sẵn 1 − 1 rồi ghi 0 và phát vé. Lần ghi sau che mất tác động của lần trước.", "Both read 1 before either writes. Each computes 1 − 1 locally, stores 0 and issues a ticket. The second write masks the first decrement.")],
      changes: [t("− Hai lần xác nhận", "− Two confirmations")],
      metrics: result(0,2,0), flows: booking('Vé thứ hai', 'Second ticket'),
    },
    {
      id: "commit", chapter: t("Cô lập", "Isolation"),
      title: t("Ghi trọn vẹn vẫn có thể ghi đè", "Atomic commits can still overwrite"),
      body: [t("Ở mức Read Committed của PostgreSQL, mỗi lệnh đọc thường thấy dữ liệu đã hoàn tất trước khi lệnh bắt đầu. Hai giao dịch vẫn có thể đọc 1 rồi cùng ghi hằng số 0.", "At PostgreSQL Read Committed, each ordinary query sees data committed before that query began. Both transactions can still read 1 and later write a literal 0.")],
      changes: [t("+ Gom các lệnh trong giao dịch", "+ Group statements in a transaction")],
      metrics: result(0,2,0), flows: booking('Vẫn có vé', 'Still confirmed'),
    },
    {
      id: "lock", chapter: t("Cách xử lý", "Remedies"),
      title: t("Khóa hàng trước khi quyết định", "Lock the row before deciding"),
      body: [t("Ana dùng SELECT FOR UPDATE trên hàng ghế 7. Ben cũng xin khóa nên phải chờ. Khi Ana hoàn tất, Ben đọc lại và thấy hết ghế.", "Ana uses SELECT FOR UPDATE on seat 7. Ben requests the same lock and waits. After Ana commits, Ben sees the updated count of zero.")],
      changes: [t("+ Ben chờ 40 ms", "+ Ben waits 40 ms")],
      highlighted: ['db'], metrics: result(0,1,40), flows: booking('Hết ghế', 'Sold out', true),
    },
    {
      id: "atomic", chapter: t("Cách xử lý", "Remedies"),
      title: t("Kiểm tra ngay khi giảm", "Check while decrementing"),
      body: [t("Một lệnh UPDATE giảm bộ đếm ngay trong cơ sở dữ liệu nếu giá trị còn dương. Chỉ phát vé khi đúng một hàng thay đổi và giao dịch thành công.", "One UPDATE decrements the stored count only if it is positive. Issue a ticket only after one row changes and the transaction commits.")],
      changes: [t("~ Chờ còn 2 ms", "~ Wait falls to 2 ms")],
      metrics: result(0,1,2), flows: booking('Không đổi hàng nào', 'Zero rows changed', true),
    },
    {
      id: "version", chapter: t("Cách xử lý", "Remedies"),
      title: t("Phiên bản 8 đã cũ", "Version 8 is stale"),
      body: [t("Ana đổi phiên bản từ 8 lên 9 cùng lúc với việc đặt ghế. Lệnh ghi của Ben yêu cầu phiên bản 8 nên thất bại. Ben phải đọc lại và xét lại điều kiện.", "Ana changes version 8 to 9 as she books. Ben’s write requires version 8 and fails. He must reload and reconsider availability.")],
      changes: [t("+ Kiểm tra phiên bản", "+ Version check")],
      metrics: result(0,1,0), flows: booking('Đã sang bản 9', 'Now version 9', true),
    },
    {
      id: "levels", chapter: t("Cô lập", "Isolation"),
      title: t("Có thể xếp thành một hàng không?", "Could these run in sequence?"),
      body: [t("Trong PostgreSQL, Repeatable Read giữ ảnh chụp ổn định nhưng vẫn có thể sai lệch khi ghi các hàng khác nhau. Serializable chỉ cho phép kết quả tương đương một thứ tự tuần tự, có thể phải thử lại cả giao dịch.", "PostgreSQL Repeatable Read keeps a stable snapshot but can allow skew across rows. Serializable requires an outcome equivalent to some serial order and may require retrying the entire transaction.")],
      changes: [t("~ Thử lại khi xung đột", "~ Retry on serialization failure")],
      metrics: result(0,1,0), flows: booking('Thử lại giao dịch', 'Retry transaction', true),
    },
    {
      id: "phantom", chapter: t("Cô lập", "Isolation"),
      title: t("Không có hàng nào để khóa", "No row to lock"),
      body: [t("Bỏ bộ đếm và tìm vé của ghế 7. Ở Read Committed, cả hai truy vấn FOR UPDATE đều trả về rỗng. Không có ràng buộc duy nhất, hai hàng riêng có thể cùng được thêm, phá vỡ quy tắc chung.", "Remove the counter and look for seat 7 bookings. At Read Committed both FOR UPDATE queries return nothing. Without uniqueness, two separate inserts can violate the shared rule.")],
      changes: [t("− Không còn bộ đếm", "− Counter removed")],
      metrics: result(null,2,0), flows: booking('Thêm vé trùng', 'Duplicate inserted'),
    },
    {
      id: "deadlock", chapter: t("Chuyển tiền", "Transfers"),
      title: t("Vòng chờ giữa hai tài khoản", "A cycle between accounts"),
      body: [t("Ana giữ A và cần B. Ben giữ B và cần A. Cơ sở dữ liệu hủy giao dịch của Ben để phá vòng chờ. Hai bên nên luôn khóa A trước B.", "Ana holds A and needs B. Ben holds B and needs A. The database aborts Ben’s transaction to break the cycle. Both should acquire A before B.")],
      changes: [t("− Hủy một giao dịch", "− One transaction aborted")],
      visible: ['ana','ben','a','b','x','y'], metrics: result(null,null,1000),
      flows: [
        { route: ['ana','a','x'], kind: 'first', caption: t('Giữ A', 'Holds A') },
        { route: ['ben','b','y'], kind: 'second', caption: t('Giữ B', 'Holds B') },
        { route: ['a','y'], kind: 'first', caption: t('Chờ B', 'Waits for B') },
        { route: ['b','x'], kind: 'second', caption: t('Chờ A', 'Waits for A') },
      ],
    },
    {
      id: "unique", chapter: t("Cách xử lý", "Remedies"),
      title: t("Chặn vé trùng tại nơi lưu", "Reject duplicates at storage"),
      body: [t("Đặt ràng buộc UNIQUE trên cặp mã buổi diễn và số ghế, cả hai đều bắt buộc. Lần thêm thứ hai cho cùng cặp bị từ chối dù ứng dụng quên kiểm tra.", "Require a UNIQUE pair of non-null show and seat identifiers. A second insert for the pair fails even if the app skips its check.")],
      changes: [t("+ Mỗi cặp chỉ xuất hiện một lần", "+ One row per pair")],
      visible: ['ana','ben','a','b','db'], metrics: result(0,1,0), flows: booking('Trùng khóa', 'Duplicate key', true),
    },
    {
      id: "slow", chapter: t("Thanh toán", "Payment"),
      title: t("Ba giây chờ thẻ", "Three seconds for a card"),
      body: [t("Ana gọi cổng thanh toán khi đang giữ khóa. Số ghế đã ghi nhận vẫn là 1 nhưng Ben phải đợi. Các yêu cầu đang chờ cũng chiếm kết nối.", "Ana calls the payment service while holding a lock. The committed count is still 1 but Ben must wait. Waiting requests also occupy connections.")],
      changes: [t("+ Chờ 3.000 ms", "+ Wait reaches 3,000 ms")],
      added: ['pay'], metrics: result(1,0,3000), flows: [...booking('Đang chờ', 'Waiting'), payment],
    },
    {
      id: "hold", chapter: t("Thanh toán", "Payment"),
      title: t("Giữ chỗ đến 12:10", "Reserve until 12:10"),
      body: [t("Ghi chỗ giữ cho Ana rồi nhả khóa. Sau khi trả tiền, giao dịch mới chỉ xác nhận nếu chỗ vẫn thuộc Ana và chưa hết hạn. Thu hồi chỗ quá hạn chưa bán.", "Commit Ana’s hold and release the lock. After payment a new transaction confirms only a valid, unexpired hold owned by Ana. Reclaim expired unsold holds.")],
      changes: [t("~ Chờ khóa còn 2 ms", "~ Lock wait falls to 2 ms")],
      metrics: result(0,1,2), flows: [...booking('Đã giữ chỗ', 'Already held', true), payment],
    },
    {
      id: "recap", chapter: t("Tổng kết", "Recap"),
      title: t("Một ghế, một xác nhận", "One seat, one confirmation"),
      body: [t("Kiểm tra điều kiện trong lần ghi, bảo vệ cặp buổi diễn và ghế, rồi trả kết nối trước khi chờ bên ngoài. Khi thử lại, dùng mã yêu cầu cũ để tránh thu tiền hai lần.", "Guard the write, enforce show-seat uniqueness and release the connection before external waits. Reuse the payment request identifier on retries to avoid duplicate charges.")],
      changes: [t("~ Một vé hợp lệ", "~ One valid ticket")],
      metrics: result(0,1,2), flows: [...booking('Hết ghế', 'Sold out', true), payment],
    },
  ],
};
