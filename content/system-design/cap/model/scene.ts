import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: 'cap',
  entities: [
    { id: "u", kind: "client", label: t("Khách Âu", "EU client"), x: 90, y: 60 },
    { id: "v", kind: "client", label: t("Khách Mỹ", "US client"), x: 90, y: 260 },
    { id: "e", kind: "database", label: t("Châu Âu", "Europe"), x: 360, y: 60 },
    { id: "s", kind: "database", label: t("Mỹ", "US"), x: 360, y: 260 },
    { id: "r", kind: "database", label: t("Bản thứ ba", "Third copy"), x: 610, y: 160 },
  ],
  links: [["e","s"],["e","u"],["s","v"],["e","r"],["r","s"]],
  legend: { send: t('Truyền', 'Send'), risk: t('Rủi ro', 'Risk'), ack: t('Phản hồi', 'Reply') },
  metrics: [
    { id: "consistent", label: t("Nhất quán", "Consistency"), direction: "neutral" },
    { id: "available", label: t("Sẵn sàng", "Availability"), direction: "neutral" },
    { id: "errors", label: t("Yêu cầu lỗi (%)", "Failed requests (%)"), direction: "lower" },
    { id: "conflicts", label: t("Xung đột", "Conflicts"), direction: "lower" },
  ],
  steps: [
    {
      id: 'copies', chapter: t("Tình huống", "Scenario"),
      title: t("Một ghế cuối", "One remaining seat"),
      body: [t("Hai bản sao đều báo còn một ghế. Khi đường truyền tốt, thay đổi ở châu Âu đến được Mỹ.", "Both copies show one seat left. A healthy link carries European updates to the US.")],
      changes: [t("~ Sao chép thay đổi", "~ Replicate update")],
      metrics: { consistent: t("Có", "Yes"), available: t("Có", "Yes"), errors: 0, conflicts: 0 },
      visible: ["e","s","u","v"], highlighted: ["s"],
      flows: [
        { route: ["e","s"], kind: "send", caption: t("Sao chép thay đổi", "Replicate update") },
        { route: ["e","u"], kind: "ack", caption: t("Còn một ghế", "One seat left") },
        { route: ["s","v"], kind: "ack", caption: t("Còn một ghế", "One seat left") },
      ],
    },
    {
      id: 'partition', chapter: t("Tình huống", "Scenario"),
      title: t("Mất liên lạc", "Partition"),
      body: [t("Hai kho vẫn chạy nhưng không trao đổi được. Mỗi nơi nhận một yêu cầu cho cùng chiếc ghế.", "Both stores run but cannot communicate. Each receives a request for the same seat.")],
      changes: [t("~ Đặt ghế ở châu Âu", "~ Book in Europe")],
      metrics: { consistent: t("?", "?"), available: t("?", "?"), errors: 0, conflicts: 0 },
      visible: ["u","e","v","s"], highlighted: ["e"],
      flows: [
        { route: ["u","e"], kind: "send", caption: t("Đặt ghế ở châu Âu", "Book in Europe") },
        { route: ["v","s"], kind: "send", caption: t("Đặt ghế ở Mỹ", "Book in the US") },
      ],
    },
    {
      id: 'consistent', chapter: t("Cơ chế", "Mechanism"),
      title: t("Chỉ nơi có thẩm quyền được ghi", "Only the primary writes"),
      body: [t("Châu Âu giữ quyền bán. Mỹ từ chối yêu cầu cần xác nhận. Một trong hai yêu cầu thất bại.", "Europe retains sale authority. The US rejects requests needing confirmation. One of two requests fails.")],
      changes: [t("~ Từ chối bán", "~ Reject sale")],
      metrics: { consistent: t("Có", "Yes"), available: t("Một phần", "Partial"), errors: 50, conflicts: 0 },
      visible: ["s","v","u","e"], highlighted: ["v"],
      flows: [
        { route: ["s","v"], kind: "risk", caption: t("Từ chối bán", "Reject sale") },
        { route: ["u","e"], kind: "send", caption: t("Đặt ghế ở châu Âu", "Book in Europe") },
      ],
    },
    {
      id: 'available', chapter: t("Cơ chế", "Mechanism"),
      title: t("Cả hai cùng bán", "Both regions sell"),
      body: [t("Mỗi nơi trừ một ghế trên bản riêng và trả thành công. Hai vé cùng trỏ đến ghế cuối.", "Each region decrements its own copy and returns success. Two tickets now claim the final seat.")],
      changes: [t("~ Đặt ghế ở châu Âu", "~ Book in Europe")],
      metrics: { consistent: t("Không", "No"), available: t("Có", "Yes"), errors: 0, conflicts: 1 },
      visible: ["u","e","v","s"], highlighted: ["e"],
      flows: [
        { route: ["u","e"], kind: "send", caption: t("Đặt ghế ở châu Âu", "Book in Europe") },
        { route: ["v","s"], kind: "risk", caption: t("Bán trùng ghế", "Duplicate sale") },
      ],
    },
    {
      id: 'heal', chapter: t("Cơ chế", "Mechanism"),
      title: t("Hợp nhất sau sự cố", "Reconcile after recovery"),
      body: [t("Khi kết nối trở lại, hệ thống giữ một lượt đặt và hoàn tiền cho khách còn lại. Hai bản hội tụ nhưng khách đã nhận xác nhận sai.", "After reconnection the service keeps one booking and refunds the other. Copies converge even though one confirmation was wrong.")],
      changes: [t("~ Đối chiếu hai vé", "~ Reconcile tickets")],
      metrics: { consistent: t("Có", "Yes"), available: t("Có", "Yes"), errors: 0, conflicts: 0 },
      visible: ["e","s","v"], highlighted: ["s"],
      flows: [
        { route: ["e","s"], kind: "send", caption: t("Đối chiếu hai vé", "Reconcile tickets") },
        { route: ["s","v"], kind: "ack", caption: t("Hoàn tiền", "Refund") },
      ],
    },
    {
      id: 'skew', chapter: t("Cơ chế", "Mechanism"),
      title: t("Đồng hồ chạy nhanh", "Clock skew"),
      body: [t("Mỹ ghi địa chỉ lúc 0 giây nhưng đóng dấu 3. Châu Âu sửa lúc 2 và đóng dấu 2. Chọn dấu lớn nhất làm mất bản sửa.", "The US saves an address at second 0 but stamps it 3. Europe corrects it at second 2 with stamp 2. Choosing the largest stamp loses the correction.")],
      changes: [t("~ Dấu 3 thắng dấu 2", "~ Stamp 3 beats 2")],
      metrics: { consistent: t("Hội tụ", "Converged"), available: t("Có", "Yes"), errors: 0, conflicts: 1 },
      visible: ["s","e","u"], highlighted: ["e"],
      flows: [
        { route: ["s","e"], kind: "risk", caption: t("Dấu 3 thắng dấu 2", "Stamp 3 beats 2") },
        { route: ["u","e"], kind: "send", caption: t("Sửa địa chỉ", "Correct address") },
      ],
    },
    {
      id: 'theorem', chapter: t("Cơ chế", "Mechanism"),
      title: t("Khi nào phải chọn?", "When is a choice forced?"),
      body: [t("Nếu thông điệp bị chặn vô hạn, phía bị cô lập không thể vừa luôn trả kết quả vừa biết mọi lần ghi đã hoàn tất ở phía kia.", "If messages are blocked indefinitely, an isolated replica cannot always return a result and know every completed remote write.")],
      changes: [t("~ Sao chép thay đổi", "~ Replicate update")],
      metrics: { consistent: t("Có", "Yes"), available: t("Có", "Yes"), errors: 0, conflicts: 0 },
      visible: ["e","s","v"], highlighted: ["s"],
      flows: [
        { route: ["e","s"], kind: "send", caption: t("Sao chép thay đổi", "Replicate update") },
        { route: ["s","v"], kind: "ack", caption: t("Đọc khi mạng tốt", "Read on healthy network") },
      ],
    },
    {
      id: 'quorum', chapter: t("Cơ chế", "Mechanism"),
      title: t("Hai nhóm giao nhau", "Intersecting groups"),
      body: [t("Ghi v2 lên hai trong ba bản. Đọc hai bản bất kỳ sẽ gặp ít nhất một bản đã nhận v2. Bên đọc cần so phiên bản.", "Write v2 to two of three copies. Any pair read includes at least one recipient of v2. The reader must compare versions.")],
      changes: [t("~ Ghi v2 lên hai bản", "~ Write v2 to two copies")],
      metrics: { consistent: t("Có", "Yes"), available: t("Có", "Yes"), errors: 0, conflicts: 0 },
      visible: ["u","e","r","s","v"], highlighted: ["r"],
      flows: [
        { route: ["u","e","r"], kind: "send", caption: t("Ghi v2 lên hai bản", "Write v2 to two copies") },
        { route: ["r","s","v"], kind: "ack", caption: t("So v2 với v1 rồi trả v2", "Compare v2 with v1 and return v2") },
      ],
    },
    {
      id: 'operations', chapter: t("Cơ chế", "Mechanism"),
      title: t("Thanh toán và lượt thích", "Payments and likes"),
      body: [t("Một lượt thích có thể ghi cục bộ. Thanh toán trong ví dụ đợi hai bản xác nhận và cần cơ chế chống thu trùng.", "A like can be local. The example payment waits for two copies and needs duplicate-charge protection.")],
      changes: [t("~ Xác nhận thanh toán", "~ Confirm payment")],
      metrics: { consistent: t("Tùy thao tác", "Per operation"), available: t("Tùy thao tác", "Per operation"), errors: 0, conflicts: 0 },
      visible: ["u","e","r","v","s"], highlighted: ["r"],
      flows: [
        { route: ["u","e","r"], kind: "send", caption: t("Xác nhận thanh toán", "Confirm payment") },
        { route: ["v","s"], kind: "send", caption: t("Ghi lượt thích", "Save like") },
      ],
    },
    {
      id: 'session', chapter: t("Ứng dụng", "Application"),
      title: t("Cam kết trong phiên", "Session guarantees"),
      body: [t("Đọc lại dữ liệu vừa ghi giúp người sửa thấy thay đổi của mình. Đọc đơn điệu ngăn phiên quay về phiên bản cũ hơn bản đã thấy.", "Read-your-writes lets an editor see their own update. Monotonic reads prevent a session from returning to an older version.")],
      changes: [t("~ Ghi phiên bản mới", "~ Save new version")],
      metrics: { consistent: t("Tùy thao tác", "Per operation"), available: t("Có", "Yes"), errors: 0, conflicts: 0 },
      visible: ["u","e"], highlighted: ["e"],
      flows: [
        { route: ["u","e"], kind: "send", caption: t("Ghi phiên bản mới", "Save new version") },
        { route: ["e","u"], kind: "ack", caption: t("Đọc lại bản vừa ghi", "Read own update") },
      ],
    },
    {
      id: 'recap', chapter: t("Ứng dụng", "Application"),
      title: t("Chọn theo hậu quả", "Choose by consequence"),
      body: [t("Khi mạng tốt, hai vùng có thể cùng phục vụ và đồng bộ. Trước sự cố, hãy quyết định thao tác nào được phép trả dữ liệu cũ.", "Healthy regions can serve and synchronize together. Decide before failure which operations may return stale data.")],
      changes: [t("~ Sao chép thay đổi", "~ Replicate update")],
      metrics: { consistent: t("Có", "Yes"), available: t("Có", "Yes"), errors: 0, conflicts: 0 },
      visible: ["e","s","v"], highlighted: ["s"],
      flows: [
        { route: ["e","s"], kind: "send", caption: t("Sao chép thay đổi", "Replicate update") },
        { route: ["s","v"], kind: "ack", caption: t("Trả trạng thái ghế", "Return seat status") },
      ],
    },
  ],
};
