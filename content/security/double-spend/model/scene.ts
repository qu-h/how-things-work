import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: "double-spend",
  entities: [
    { id: "alice", kind: "client", label: t("Alice", "Alice"), x: 85, y: 160 },
    { id: "bank", kind: "bank", label: t("Ngân hàng", "Bank"), x: 350, y: 160 },
    { id: "bob", kind: "client", label: t("Bob", "Bob"), x: 625, y: 60 },
    { id: "carol", kind: "client", label: t("Carol", "Carol"), x: 625, y: 260 },
    { id: "west", kind: "database", label: t("Nút Tây", "West node"), x: 350, y: 60 },
    { id: "east", kind: "database", label: t("Nút Đông", "East node"), x: 350, y: 260 },
    { id: "ids", kind: "generic", label: t("Nhiều bí danh", "Many aliases"), x: 85, y: 160 },
    { id: "block", kind: "generic", label: t("Khối mới", "New block"), x: 85, y: 160 },
  ],
  links: [["alice","bank"], ["bank","bob"], ["alice","bob"], ["alice","carol"], ["bob","west"], ["east","west"], ["carol","east"], ["ids","west"], ["east","ids"], ["block","west"]],
  legend: { trace: t("Truyền tin", "Message"), risk: t("Xung đột", "Conflict") },
  metrics: [
    { id: "ledgers", label: t("Sổ cái", "Ledger"), direction: "neutral" },
    { id: "doubleSpend", label: t("Xử lý chi tiêu hai lần", "Double-spend handling"), direction: "neutral" },
  ],
  steps: [
    {
      id: "bank", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Hai dòng trong sổ", "Two ledger entries"),
      body: [t("Alice có 50 bảng. Ngân hàng ghi giảm 20 bảng của Alice và tăng 20 bảng cho Bob trong cùng một lần chuyển.", "Alice has £50. The bank debits her £20 and credits Bob £20 in one transfer.")],
      changes: [t("~ Ngân hàng kiểm tra", "~ Bank checks")],
      metrics: { ledgers: t("Một sổ tại ngân hàng", "One bank ledger"), doubleSpend: t("Ngân hàng kiểm tra", "Bank checks") },
      visible: ["alice","bank","bob"], highlighted: ["bank"],
      flows: [
        { route: ["alice","bank","bob"], kind: "trace", caption: t("Chuyển 20 bảng", "Transfer £20") },
      ],
    },
    {
      id: "trust", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Ai có quyền dừng lệnh?", "Who can halt a transfer?"),
      body: [t("Nếu ngân hàng tạm ngừng dịch vụ, lệnh mới phải chờ dù Alice có đủ tiền.", "During a bank outage a new order must wait even if Alice has sufficient funds.")],
      changes: [t("~ Ngân hàng kiểm tra", "~ Bank checks")],
      metrics: { ledgers: t("Một sổ tại ngân hàng", "One bank ledger"), doubleSpend: t("Ngân hàng kiểm tra", "Bank checks") },
      visible: ["alice","bank","bob"], highlighted: ["bank"],
      flows: [
        { route: ["alice","bank"], kind: "risk", caption: t("Lệnh chờ xử lý", "Order pending") },
      ],
    },
    {
      id: "file", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Đồng tiền dạng tệp", "A coin as a file"),
      body: [t("Trong ví dụ mới, bên phát hành ký tệp số 1. Bob kiểm tra được nguồn gốc tệp nhưng chưa biết ai khác đã nhận nó.", "In a new example the issuer signs file 1. Bob can check its origin but cannot tell who else received it.")],
      changes: [t("~ Chưa kiểm tra", "~ Unchecked")],
      metrics: { ledgers: t("Không có sổ", "No ledger"), doubleSpend: t("Chưa kiểm tra", "Unchecked") },
      visible: ["alice","bob"], highlighted: ["bob"],
      flows: [
        { route: ["alice","bob"], kind: "trace", caption: t("Đồng số 1", "Coin 1") },
      ],
    },
    {
      id: "copy", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Hai bản cùng hợp lệ", "Two authentic copies"),
      body: [t("Carol nhận bản sao y hệt. Cả hai lần kiểm tra chữ ký đều đạt dù chỉ có một đồng được phát hành.", "Carol gets an identical copy. Both signature checks pass even though only one coin was issued.")],
      changes: [t("~ Có thể chi trùng", "~ Duplicate possible")],
      metrics: { ledgers: t("Không có sổ", "No ledger"), doubleSpend: t("Có thể chi trùng", "Duplicate possible") },
      visible: ["alice","bob","carol"], highlighted: ["bob","carol"],
      flows: [
        { route: ["alice","bob"], kind: "trace", caption: t("Đồng số 1", "Coin 1") },
        { route: ["alice","carol"], kind: "risk", caption: t("Cũng là đồng số 1", "Same coin 1") },
      ],
    },
    {
      id: "nodes", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Mỗi nút tự kiểm tra", "Independent checks"),
      body: [t("Một nút đầy đủ kiểm tra từng đầu ra được chi. Nếu lịch sử đã ghi nhận khoản trả Bob, nút bác giao dịch dùng lại đầu ra ấy.", "A full node checks each spent output. If its history already records Bob’s payment, it rejects another spend of that output.")],
      changes: [t("~ Chặn theo sổ cục bộ", "~ Local check")],
      metrics: { ledgers: t("Mỗi nút một bản", "One copy per node"), doubleSpend: t("Chặn theo sổ cục bộ", "Local check") },
      visible: ["bob","west","east","carol"], highlighted: ["west","east"],
      flows: [
        { route: ["bob","west","east"], kind: "trace", caption: t("Thông tin trả Bob", "Bob payment data") },
      ],
    },
    {
      id: "delay", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Tin đến lệch nhau", "Different arrival orders"),
      body: [t("Nút Tây nghe về Bob trước, nút Đông nghe về Carol trước. Hai giao dịch đang chờ có thể khác nhau giữa các nút.", "West hears about Bob first and East hears about Carol first. Their pending transactions can differ.")],
      changes: [t("~ Chưa thống nhất", "~ Unresolved")],
      metrics: { ledgers: t("Mỗi nút một bản", "One copy per node"), doubleSpend: t("Chưa thống nhất", "Unresolved") },
      visible: ["bob","west","east","carol"], highlighted: ["west","east"],
      flows: [
        { route: ["bob","west"], kind: "trace", caption: t("Bob đến trước", "Bob first") },
        { route: ["carol","east"], kind: "risk", caption: t("Carol đến trước", "Carol first") },
      ],
    },
    {
      id: "sybil", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Đếm danh tính", "Counting identities"),
      body: [t("Nếu mỗi danh tính có một phiếu, một người điều khiển nhiều bí danh có thể lấn át người khác. Đây là rủi ro Sybil.", "With one vote per identity, one operator with many aliases could dominate the vote. This is the Sybil problem.")],
      changes: [t("~ Dễ bị thao túng phiếu", "~ Vote vulnerable")],
      metrics: { ledgers: t("Mỗi nút một bản", "One copy per node"), doubleSpend: t("Dễ bị thao túng phiếu", "Vote vulnerable") },
      visible: ["bob","west","east","carol","ids"], highlighted: ["ids"],
      flows: [
        { route: ["ids","west"], kind: "risk", caption: t("Phiếu theo danh tính", "Identity votes") },
        { route: ["ids","east"], kind: "risk", caption: t("Cùng người điều khiển", "Same operator") },
      ],
    },
    {
      id: "work", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("So sánh công tích lũy", "Compare cumulative work"),
      body: [t("Các nút kiểm tra quy tắc trước. Trong hai nhánh hợp lệ, nhánh trả Bob ở đây có tổng công lớn hơn nên cả hai nút chọn nó.", "Nodes validate rules first. Here the valid branch paying Bob has more cumulative work, so both nodes select it.")],
      changes: [t("~ Ưu tiên tổng công lớn hơn", "~ Prefer greater cumulative work")],
      metrics: { ledgers: t("Mỗi nút một bản", "One copy per node"), doubleSpend: t("Ưu tiên tổng công lớn hơn", "Prefer greater cumulative work") },
      visible: ["bob","west","east","carol","block"], highlighted: ["west","east"],
      flows: [
        { route: ["block","west","east"], kind: "trace", caption: t("Nhánh trả Bob", "Branch paying Bob") },
      ],
    },
    {
      id: "origin", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Điểm xuất phát chung", "A common starting point"),
      body: [t("Satoshi Nakamoto công bố đề xuất Bitcoin năm 2008. Khối đầu tiên vào tháng 1 năm 2009 là mốc chung để các nút lần ngược lịch sử.", "Satoshi Nakamoto published the Bitcoin proposal in 2008. The first block in January 2009 gives nodes a common point to trace history back to.")],
      changes: [t("~ Ưu tiên tổng công lớn hơn", "~ Prefer greater cumulative work")],
      metrics: { ledgers: t("Mỗi nút một bản", "One copy per node"), doubleSpend: t("Ưu tiên tổng công lớn hơn", "Prefer greater cumulative work") },
      visible: ["west","east"], highlighted: ["west","east"],
      flows: [
        { route: ["west","east"], kind: "trace", caption: t("So sánh lịch sử", "Compare histories") },
      ],
    },
    {
      id: "recap", chapter: t("Tiền không qua ngân hàng", "Money Without a Bank"), title: t("Bob nên kiểm tra gì?", "What should Bob check?"),
      body: [t("Bob kiểm tra khoản nhận trong chuỗi hợp lệ và theo dõi xác nhận. Chỉ nhìn thấy thông báo ban đầu vẫn còn rủi ro đổi nhánh.", "Bob checks inclusion in the valid chain and monitors confirmations. An initial notification alone leaves a risk of a branch change.")],
      changes: [t("~ Ưu tiên tổng công lớn hơn", "~ Prefer greater cumulative work")],
      metrics: { ledgers: t("Mỗi nút một bản", "One copy per node"), doubleSpend: t("Ưu tiên tổng công lớn hơn", "Prefer greater cumulative work") },
      visible: ["bob","west","east","carol"], highlighted: ["bob"],
      flows: [
        { route: ["east","west","bob"], kind: "trace", caption: t("Khoản trả đã vào chuỗi", "Payment included") },
      ],
    },
  ],
};
