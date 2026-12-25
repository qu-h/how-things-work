import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: "blockchain",
  entities: [
    { id: "one", kind: "generic", label: t("Khối 1", "Block 1"), x: 90, y: 65 },
    { id: "two", kind: "generic", label: t("Khối 2", "Block 2"), x: 350, y: 65 },
    { id: "three", kind: "generic", label: t("Khối 3", "Block 3"), x: 615, y: 65 },
    { id: "four", kind: "generic", label: t("Khối 4", "Block 4"), x: 615, y: 245 },
    { id: "five", kind: "generic", label: t("Khối 5", "Block 5"), x: 350, y: 245 },
    { id: "alt", kind: "generic", label: t("Khối 4B", "Block 4B"), x: 350, y: 155 },
    { id: "miner", kind: "device", label: t("Thợ đào", "Miner"), x: 90, y: 245 },
    { id: "left", kind: "generic", label: t("Cặp A, B", "Pair A, B"), x: 90, y: 85 },
    { id: "right", kind: "generic", label: t("Cặp C, D", "Pair C, D"), x: 90, y: 235 },
    { id: "root", kind: "generic", label: t("Gốc Merkle", "Merkle root"), x: 350, y: 160 },
    { id: "header", kind: "generic", label: t("Đầu khối", "Header"), x: 615, y: 160 },
  ],
  links: [["four","three"], ["three","two"], ["one","two"], ["left","root"], ["header","root"], ["right","root"], ["five","miner"], ["five","four"], ["alt","three"]],
  legend: { trace: t("Liên kết", "Reference"), risk: t("Xung đột", "Conflict") },
  metrics: [
    { id: "blocks", label: t("Số khối trên nhánh", "Branch length"), direction: "neutral" },
    { id: "target", label: t("Ngưỡng băm", "Hash target"), direction: "neutral" },
    { id: "rewrite", label: t("Trạng thái lịch sử", "History status"), direction: "neutral" },
  ],
  steps: [
    {
      id: "page", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Một trang sổ cái", "One ledger page"),
      body: [t("Khối 4 gom một nhóm giao dịch. Phần đầu khối Bitcoin dài 80 byte, chứa cả mã băm khối cha và gốc Merkle đại diện cho các giao dịch.", "Block 4 groups transactions. An 80-byte Bitcoin header includes the parent hash and a Merkle root committing to the transactions.")],
      changes: [t("~ Không sửa đổi", "~ Unchanged")],
      metrics: { blocks: 4, target: null, rewrite: t("Không sửa đổi", "Unchanged") },
      visible: ["one","two","three","four"], highlighted: ["four"],
      flows: [
        { route: ["four","three"], kind: "trace", caption: t("Tham chiếu trong đầu khối", "Header reference") },
      ],
    },
    {
      id: "parents", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Dấu vết của từng khối", "A trail of hashes"),
      body: [t("Đầu khối 4 chứa mã băm của đầu khối 3. Lặp lại phép tra cứu này để đi ngược lịch sử.", "Block 4’s header contains the hash of block 3’s header. Repeating this lookup takes you back through history.")],
      changes: [t("~ Không sửa đổi", "~ Unchanged")],
      metrics: { blocks: 4, target: null, rewrite: t("Không sửa đổi", "Unchanged") },
      visible: ["one","two","three","four"], highlighted: ["three","four"],
      flows: [
        { route: ["four","three","two","one"], kind: "trace", caption: t("Lần về khối cha", "Trace parents") },
      ],
    },
    {
      id: "edit", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Liên kết không khớp", "A mismatched reference"),
      body: [t("Nếu thay giao dịch và cập nhật gốc ở khối 2, mã băm mới không còn khớp với tham chiếu trong khối 3. Khối 4 vẫn trỏ đến khối 3 cũ.", "Changing a transaction and updating the root in block 2 leaves block 3 pointing at the old hash. Block 4 still references the original block 3.")],
      changes: [t("~ Ảnh hưởng khối 2–4", "~ Blocks 2–4 affected")],
      metrics: { blocks: 4, target: null, rewrite: t("Ảnh hưởng khối 2–4", "Blocks 2–4 affected") },
      visible: ["one","two","three","four"], highlighted: ["two","three"],
      flows: [
        { route: ["three","two"], kind: "risk", caption: t("Sai mã băm cha", "Parent mismatch") },
      ],
    },
    {
      id: "merkle", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Bốn giao dịch, một gốc", "Four transactions, one root"),
      body: [t("Các mã giao dịch A và B tạo một cặp, C và D tạo cặp kia. Kết hợp hai mã băm của các cặp cho ra một gốc Merkle dài 32 byte.", "Transaction IDs A and B form one pair, C and D the other. Combining the two pair hashes yields a 32-byte Merkle root.")],
      changes: [t("~ Không sửa đổi", "~ Unchanged")],
      metrics: { blocks: 4, target: null, rewrite: t("Không sửa đổi", "Unchanged") },
      visible: ["left","right","root","header"], highlighted: ["root"],
      flows: [
        { route: ["left","root","header"], kind: "trace", caption: t("Nhánh chứa A", "Path containing A") },
        { route: ["right","root"], kind: "trace", caption: t("Nhánh còn lại", "Other path") },
      ],
    },
    {
      id: "candidate", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Khối 5 đang chờ", "Block 5 is pending"),
      body: [t("Thợ đào thay đổi dữ liệu đầu khối như trường nonce. Ví dụ chỉ chấp nhận mã băm bắt đầu bằng bốn chữ số 0 hệ thập lục phân.", "A miner varies header data such as the nonce. The example accepts only hashes starting with four hexadecimal zeros.")],
      changes: [t("~ Khối 5 là ứng viên", "~ Block 5 pending")],
      metrics: { blocks: 4, target: t("0000… (ví dụ)", "0000… (example)"), rewrite: t("Khối 5 là ứng viên", "Block 5 pending") },
      visible: ["one","two","three","four","five","miner"], highlighted: ["miner","five"],
      flows: [
        { route: ["miner","five","four"], kind: "trace", caption: t("Ứng viên nối với khối 4", "Candidate extends block 4") },
      ],
    },
    {
      id: "verify", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Nút kiểm tra độc lập", "Independent verification"),
      body: [t("Nút tính lại mã băm đầu khối và so với ngưỡng. Sau khi kiểm tra cả giao dịch và các quy tắc khác, nút chấp nhận khối 5.", "A node recomputes the header hash and compares it with the target. It also checks transactions and other rules before accepting block 5.")],
      changes: [t("~ Khối 5 đã hợp lệ", "~ Block 5 validated")],
      metrics: { blocks: 5, target: t("0000… (ví dụ)", "0000… (example)"), rewrite: t("Khối 5 đã hợp lệ", "Block 5 validated") },
      visible: ["one","two","three","four","five"], highlighted: ["five"],
      flows: [
        { route: ["five","four","three","two","one"], kind: "trace", caption: t("Chuỗi đang chọn", "Selected chain") },
      ],
    },
    {
      id: "difficulty", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Mười phút là trung bình", "Ten minutes on average"),
      body: [t("Cứ 2.016 khối, Bitcoin điều chỉnh độ khó dựa trên thời gian đã qua. Nếu khối đến quá nhanh, ngưỡng giảm để điều kiện khó đạt hơn.", "Every 2,016 blocks Bitcoin adjusts difficulty based on elapsed time. If blocks arrived too quickly the target falls, making qualification harder.")],
      changes: [t("~ Giữ nguyên chuỗi", "~ Chain retained")],
      metrics: { blocks: 5, target: t("Điều chỉnh định kỳ", "Periodic adjustment"), rewrite: t("Giữ nguyên chuỗi", "Chain retained") },
      visible: ["one","two","three","four","five"], highlighted: ["four","five"],
      flows: [
        { route: ["five","four","three","two","one"], kind: "trace", caption: t("Chuỗi đang chọn", "Selected chain") },
      ],
    },
    {
      id: "fork", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Hai khối cùng cha", "Two siblings"),
      body: [t("Khối 4 và 4B cùng nối với khối 3. Với độ khó bằng nhau, khối 5 đưa nhánh qua khối 4 lên trước về tổng công.", "Blocks 4 and 4B share parent 3. At equal difficulty block 5 gives the branch through block 4 more cumulative work.")],
      changes: [t("~ Chọn nhánh qua khối 4", "~ Branch through 4 wins")],
      metrics: { blocks: 5, target: t("Điều chỉnh định kỳ", "Periodic adjustment"), rewrite: t("Chọn nhánh qua khối 4", "Branch through 4 wins") },
      visible: ["one","two","three","four","five","alt"], highlighted: ["four","alt"],
      flows: [
        { route: ["five","four","three"], kind: "trace", caption: t("Nhiều công hơn", "More work") },
        { route: ["alt","three"], kind: "risk", caption: t("Nhánh phụ", "Side branch") },
      ],
    },
    {
      id: "history", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Chi phí đổi lịch sử", "Cost of changing history"),
      body: [t("Một lịch sử khác từ khối 2 phải hợp lệ và vượt tổng công của chuỗi đang tiếp tục phát triển. Nhiều công cũng không hợp thức hóa chữ ký sai.", "An alternative history from block 2 must be valid and exceed the work of a growing chain. Extra work cannot make an invalid signature valid.")],
      changes: [t("~ Ảnh hưởng khối 2–5", "~ Blocks 2–5 affected")],
      metrics: { blocks: 5, target: t("Điều chỉnh định kỳ", "Periodic adjustment"), rewrite: t("Ảnh hưởng khối 2–5", "Blocks 2–5 affected") },
      visible: ["one","two","three","four","five"], highlighted: ["two","three","four","five"],
      flows: [
        { route: ["five","four","three","two"], kind: "trace", caption: t("Phần lịch sử liên quan", "Affected history") },
      ],
    },
    {
      id: "depth", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Đếm cả khối chứa giao dịch", "Count the containing block"),
      body: [t("Khoản trả ở khối 2 có bốn xác nhận khi đỉnh là khối 5. Hai khối nối tiếp nữa sẽ đưa con số lên sáu. Rủi ro đổi nhánh vẫn còn.", "A payment in block 2 has four confirmations at tip 5. Two further blocks would bring it to six. A branch change remains possible.")],
      changes: [t("~ Bốn xác nhận", "~ Four confirmations")],
      metrics: { blocks: 5, target: t("Điều chỉnh định kỳ", "Periodic adjustment"), rewrite: t("Bốn xác nhận", "Four confirmations") },
      visible: ["one","two","three","four","five"], highlighted: ["two"],
      flows: [
        { route: ["five","four","three","two"], kind: "trace", caption: t("Đếm xác nhận", "Count confirmations") },
      ],
    },
    {
      id: "energy", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Chi phí điện năng", "Energy cost"),
      body: [t("Thợ đào tiêu thụ điện khi tìm khối ngay cả khi mạng vận hành bình thường. Một nút kiểm tra chỉ cần đánh giá bằng chứng đã nhận và tính hợp lệ của khối.", "Miners consume electricity while searching even in normal operation. A validating node checks the submitted proof and block validity.")],
      changes: [t("~ Giữ nguyên chuỗi", "~ Chain retained")],
      metrics: { blocks: 5, target: t("Điều chỉnh định kỳ", "Periodic adjustment"), rewrite: t("Giữ nguyên chuỗi", "Chain retained") },
      visible: ["one","two","three","four","five","miner"], highlighted: ["miner"],
      flows: [
        { route: ["miner","five"], kind: "trace", caption: t("Công tạo khối", "Work to produce a block") },
      ],
    },
    {
      id: "recap", chapter: t("Khối và bằng chứng công việc", "Blocks & Proof of Work"), title: t("Từ giao dịch tới lịch sử", "From payment to history"),
      body: [t("Gốc Merkle gắn giao dịch với đầu khối. Mã băm cha nối các khối. Tổng công giúp nút chọn giữa các nhánh hợp lệ.", "The Merkle root binds transactions to a header. Parent hashes connect blocks. Cumulative work guides selection among valid branches.")],
      changes: [t("~ Giữ nguyên chuỗi", "~ Chain retained")],
      metrics: { blocks: 5, target: t("Điều chỉnh định kỳ", "Periodic adjustment"), rewrite: t("Giữ nguyên chuỗi", "Chain retained") },
      visible: ["one","two","three","four","five"], highlighted: ["one","five"],
      flows: [
        { route: ["five","four","three","two","one"], kind: "trace", caption: t("Chuỗi đang chọn", "Selected chain") },
      ],
    },
  ],
};
