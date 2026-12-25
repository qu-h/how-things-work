import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: 'unique-ids',
  entities: [
    { id: "a", kind: "server", label: t("Máy A", "Worker A"), x: 90, y: 65 },
    { id: "b", kind: "server", label: t("Máy B", "Worker B"), x: 90, y: 255 },
    { id: "s", kind: "server", label: t("Bộ cấp số", "Allocator"), x: 350, y: 160 },
    { id: "x", kind: "database", label: t("Phân mảnh A", "Shard A"), x: 610, y: 65 },
    { id: "y", kind: "database", label: t("Phân mảnh B", "Shard B"), x: 610, y: 255 },
  ],
  links: [["a","x"],["b","y"],["s","a"],["s","b"]],
  legend: { send: t('Truyền', 'Send'), risk: t('Rủi ro', 'Risk'), ack: t('Phản hồi', 'Reply') },
  metrics: [
    { id: "collide", label: t("Trùng trong ví dụ", "Example collision"), direction: "neutral" },
    { id: "idSize", label: t("Độ dài (bit)", "Size (bits)"), direction: "neutral" },
    { id: "sortable", label: t("Theo thứ tự cấp", "Allocation order"), direction: "neutral" },
    { id: "idDep", label: t("Phụ thuộc", "Dependency"), direction: "neutral" },
  ],
  steps: [
    {
      id: 'counter', chapter: t("Tình huống", "Scenario"),
      title: t("Một bộ đếm", "One counter"),
      body: [t("Mỗi đơn lấy số tiếp theo từ cùng một bộ đếm. Hai lượt cấp liên tiếp nhận 1001 và 1002.", "Each order takes the next value from one counter. Consecutive allocations return 1001 and 1002.")],
      changes: [t("~ Ghi đơn A", "~ Insert order A")],
      metrics: { collide: t("Không", "No"), idSize: 64, sortable: t("Có", "Yes"), idDep: t("Một cơ sở dữ liệu", "One database") },
      visible: ["a","x"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "send", caption: t("Ghi đơn A", "Insert order A") },
      ],
    },
    {
      id: 'collision', chapter: t("Tình huống", "Scenario"),
      title: t("Hai bộ đếm", "Two counters"),
      body: [t("Mỗi phân mảnh đều có thể cấp 1004. Khi gộp đơn, chỉ số 1004 không đủ để tìm đúng người mua.", "Each shard can issue 1004. After merging orders, 1004 alone cannot identify the buyer.")],
      changes: [t("~ Cấp 1004", "~ Issue 1004")],
      metrics: { collide: t("Có", "Yes"), idSize: 64, sortable: t("Từng mảnh", "Per shard"), idDep: t("Từng mảnh", "Per shard") },
      visible: ["a","x","b","y"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "send", caption: t("Cấp 1004", "Issue 1004") },
        { route: ["b","y"], kind: "risk", caption: t("Cũng cấp 1004", "Also issue 1004") },
      ],
    },
    {
      id: 'tickets', chapter: t("Cơ chế", "Mechanism"),
      title: t("Cấp số tập trung", "Shared allocator"),
      body: [t("Hai máy xin số riêng trước khi ghi. Nếu dịch vụ cấp số ngừng, cả hai phải chờ.", "Both workers request distinct numbers before inserting. If the allocator stops, both must wait.")],
      changes: [t("~ Cấp 1004 cho A", "~ Allocate 1004 to A")],
      metrics: { collide: t("Không", "No"), idSize: 64, sortable: t("Có", "Yes"), idDep: t("Mỗi đơn", "Each order") },
      visible: ["s","a","x","b","y"], highlighted: ["x"],
      flows: [
        { route: ["s","a","x"], kind: "send", caption: t("Cấp 1004 cho A", "Allocate 1004 to A") },
        { route: ["s","b","y"], kind: "send", caption: t("Cấp 1005 cho B", "Allocate 1005 to B") },
      ],
    },
    {
      id: 'blocks', chapter: t("Cơ chế", "Mechanism"),
      title: t("Chia dải số", "Reserve ranges"),
      body: [t("A giữ 1001–2000, B giữ 2001–3000. B có thể dùng 2001 trước khi A dùng 1500.", "A holds 1001–2000 and B holds 2001–3000. B can use 2001 before A uses 1500.")],
      changes: [t("~ Giữ 1000 số cho A", "~ Reserve 1,000 for A")],
      metrics: { collide: t("Không", "No"), idSize: 64, sortable: t("Gần đúng", "Approximate"), idDep: t("Mỗi dải", "Per range") },
      visible: ["s","a","b","x","y"], highlighted: ["a"],
      flows: [
        { route: ["s","a"], kind: "send", caption: t("Giữ 1000 số cho A", "Reserve 1,000 for A") },
        { route: ["s","b"], kind: "send", caption: t("Giữ 1000 số cho B", "Reserve 1,000 for B") },
        { route: ["a","x"], kind: "send", caption: t("Ghi đơn A", "Insert order A") },
        { route: ["b","y"], kind: "send", caption: t("Ghi đơn B", "Insert order B") },
      ],
    },
    {
      id: 'random', chapter: t("Cơ chế", "Mechanism"),
      title: t("UUID phiên bản 4", "UUID version 4"),
      body: [t("Trong 128 bit có 122 bit ngẫu nhiên. Với nguồn ngẫu nhiên tốt, xác suất trùng rất nhỏ nhưng vẫn khác không.", "Of 128 bits, 122 are random. With good randomness a collision is very unlikely but remains possible.")],
      changes: [t("~ Ghi đơn A", "~ Insert order A")],
      metrics: { collide: t("Không", "No"), idSize: 128, sortable: t("Không", "No"), idDep: t("Cục bộ", "Local") },
      visible: ["a","x","b","y"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "send", caption: t("Ghi đơn A", "Insert order A") },
        { route: ["b","y"], kind: "send", caption: t("Ghi đơn B", "Insert order B") },
      ],
    },
    {
      id: 'index', chapter: t("Cơ chế", "Mechanism"),
      title: t("Khóa rải rác", "Scattered keys"),
      body: [t("Khóa ngẫu nhiên có thể đưa hai lần chèn liên tiếp đến các trang xa nhau trong chỉ mục cây B, làm giảm khả năng dùng lại trang vừa đọc.", "Random keys can send consecutive inserts to distant B-tree pages, reducing reuse of the last page.")],
      changes: [t("~ Chèn vào nhiều trang", "~ Insert across pages")],
      metrics: { collide: t("Không", "No"), idSize: 128, sortable: t("Không", "No"), idDep: t("Cục bộ", "Local") },
      visible: ["a","x"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "send", caption: t("Chèn vào nhiều trang", "Insert across pages") },
      ],
    },
    {
      id: 'v-seven', chapter: t("Cơ chế", "Mechanism"),
      title: t("Đưa thời gian lên đầu", "Time first"),
      body: [t("UUID v7 đặt 48 bit mili giây Unix ở đầu. Khóa gần nhau về thời gian thường nằm gần nhau trong chỉ mục sắp theo byte.", "UUIDv7 starts with 48 bits of Unix milliseconds. Nearby times tend to produce nearby keys in a byte-ordered index.")],
      changes: [t("~ Chèn theo tiền tố thời gian", "~ Insert by time prefix")],
      metrics: { collide: t("Không", "No"), idSize: 128, sortable: t("Gần đúng", "Approximate"), idDep: t("Đồng hồ", "Clock") },
      visible: ["a","x"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "send", caption: t("Chèn theo tiền tố thời gian", "Insert by time prefix") },
      ],
    },
    {
      id: 'snowflake', chapter: t("Cơ chế", "Mechanism"),
      title: t("Ghép ba trường", "Pack three fields"),
      body: [t("Snowflake ghép thời gian, mã máy và số thứ tự trong cùng một nhịp. Hai máy phải có mã khác nhau.", "Snowflake packs time, worker ID and a sequence within a tick. Workers need distinct IDs.")],
      changes: [t("~ Ghi đơn A", "~ Insert order A")],
      metrics: { collide: t("Không", "No"), idSize: 64, sortable: t("Gần đúng", "Approximate"), idDep: t("Mã máy và đồng hồ", "Worker ID and clock") },
      visible: ["a","x","b","y"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "send", caption: t("Ghi đơn A", "Insert order A") },
        { route: ["b","y"], kind: "send", caption: t("Ghi đơn B", "Insert order B") },
      ],
    },
    {
      id: 'rollback', chapter: t("Cơ chế", "Mechanism"),
      title: t("Đồng hồ lùi", "Clock rollback"),
      body: [t("Khi đồng hồ lùi hai giây, máy A tạm dừng cấp số cho đến khi vượt mốc cũ để tránh lặp cả ba trường.", "After a two-second rollback, A pauses until time passes its previous high point to avoid repeating all three fields.")],
      changes: [t("~ Nguy cơ lặp nếu tiếp tục", "~ Repeat risk if resumed early")],
      metrics: { collide: t("Không", "No"), idSize: 64, sortable: t("Gần đúng", "Approximate"), idDep: t("Mã máy và đồng hồ", "Worker ID and clock") },
      visible: ["a","x","b","y"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "risk", caption: t("Nguy cơ lặp nếu tiếp tục", "Repeat risk if resumed early") },
        { route: ["b","y"], kind: "send", caption: t("Ghi đơn B", "Insert order B") },
      ],
    },
    {
      id: 'privacy', chapter: t("Cơ chế", "Mechanism"),
      title: t("Dấu vết trong mã", "Information in IDs"),
      body: [t("Hai số 1004 và 1250 cách nhau 246 lượt tăng. Khoảng trống khiến phép trừ này không cho biết chính xác số đơn. Mã có thời gian còn tiết lộ lúc cấp.", "1004 and 1250 differ by 246 increments. Gaps make this an unreliable order count. Time-based IDs also expose issuance time.")],
      changes: [t("~ Đọc thời điểm cấp", "~ Read issuance time")],
      metrics: { collide: t("Không", "No"), idSize: 64, sortable: t("Gần đúng", "Approximate"), idDep: t("Mã máy và đồng hồ", "Worker ID and clock") },
      visible: ["x","a"], highlighted: ["a"],
      flows: [
        { route: ["x","a"], kind: "ack", caption: t("Đọc thời điểm cấp", "Read issuance time") },
      ],
    },
    {
      id: 'choice', chapter: t("Ứng dụng", "Application"),
      title: t("Chọn theo yêu cầu", "Choose by workload"),
      body: [t("Nếu cần số gọn và quản lý được mã máy, chọn Snowflake. Khi cần tự cấp mà không phân mã máy, cân nhắc UUID v7.", "Choose Snowflake for compact IDs when worker assignments are manageable. Consider UUIDv7 for local generation without worker assignments.")],
      changes: [t("~ Ghi đơn A", "~ Insert order A")],
      metrics: { collide: t("Không", "No"), idSize: 64, sortable: t("Gần đúng", "Approximate"), idDep: t("Mã máy và đồng hồ", "Worker ID and clock") },
      visible: ["a","x","b","y"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "send", caption: t("Ghi đơn A", "Insert order A") },
        { route: ["b","y"], kind: "send", caption: t("Ghi đơn B", "Insert order B") },
      ],
    },
    {
      id: 'recap', chapter: t("Ứng dụng", "Application"),
      title: t("Kiểm tra trước khi cấp", "Check before issuing"),
      body: [t("Máy A kiểm tra thời gian và giới hạn bộ đếm trước khi ghi. Khi hết số trong một nhịp, máy đợi nhịp mới.", "A checks time and sequence capacity before writing. Once the sequence is exhausted it waits for another tick.")],
      changes: [t("~ Ghi sau khi kiểm tra", "~ Insert after checks")],
      metrics: { collide: t("Không", "No"), idSize: 64, sortable: t("Gần đúng", "Approximate"), idDep: t("Mã máy và đồng hồ", "Worker ID and clock") },
      visible: ["a","x"], highlighted: ["x"],
      flows: [
        { route: ["a","x"], kind: "send", caption: t("Ghi sau khi kiểm tra", "Insert after checks") },
      ],
    },
  ],
};
