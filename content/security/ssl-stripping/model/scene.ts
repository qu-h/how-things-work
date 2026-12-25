import type { SceneLesson } from "@htw/simulation-engine/core/scene";

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: "ssl-stripping",
  entities: [
    { id: "browser", kind: "client", label: t("Trình duyệt", "Browser"), x: 90, y: 180 },
    { id: "middle", kind: "attacker", label: t("Trung gian", "Intermediary"), x: 350, y: 65 },
    { id: "bank", kind: "bank", label: t("Ngân hàng", "Bank"), x: 610, y: 180 },
    { id: "policy", kind: "generic", label: t("Chính sách", "Policy"), x: 90, y: 55 },
  ],
  links: [["browser","bank"],["browser","middle"],["middle","bank"],["policy","browser"]],
  legend: { plain: t("Bản rõ", "Cleartext"), safe: t("Có bảo vệ", "Protected"), risk: t("Rủi ro", "Risk") },
  metrics: [
    { id: "firstRequest", label: t("Yêu cầu đầu", "First request"), direction: "neutral" },
    { id: "malloryChanges", label: t("Sửa nội dung trên đường truyền", "On-path editing"), direction: "neutral" },
    { id: "addressBar", label: t("Thanh địa chỉ", "Address bar"), direction: "neutral" },
  ],
  steps: [
    {
      id: "visit", chapter: t("Bối cảnh", "Setup"),
      title: t("Gõ tên ngân hàng", "Entering a bank name"),
      body: [t("Trong ví dụ này, trình duyệt bắt đầu bằng HTTP khi Alice gõ bank.example. Ngân hàng trả về chỉ dẫn mở lại trang qua HTTPS.", "In this example the browser starts with HTTP when Alice types bank.example. The bank responds with instructions to reopen the page over HTTPS.")],
      changes: [t("~ HTTP", "~ HTTP")],
      metrics: { firstRequest: t("HTTP", "HTTP"), malloryChanges: t("Có thể", "Possible"), addressBar: t("HTTP → HTTPS", "HTTP → HTTPS") },
      visible: ["browser","bank"], highlighted: ["bank"],
      flows: [
        { route: ["browser","bank"], kind: "plain", caption: t("Yêu cầu HTTP", "HTTP request") },
        { route: ["bank","browser"], kind: "plain", caption: t("Chuyển hướng sang HTTPS", "Redirect to HTTPS") },
      ],
    },
    {
      id: "gap", chapter: t("Bối cảnh", "Setup"),
      title: t("Chuyển hướng chưa được bảo vệ", "An exposed redirect"),
      body: [t("Phản hồi chuyển hướng đi qua chính kết nối HTTP ban đầu. Trình duyệt chưa có cách xác thực chỉ dẫn này bằng TLS.", "The redirect travels back over the initial HTTP connection. The browser has no TLS authentication for those instructions yet.")],
      changes: [t("~ HTTP", "~ HTTP")],
      metrics: { firstRequest: t("HTTP", "HTTP"), malloryChanges: t("Có thể", "Possible"), addressBar: t("Không an toàn", "Insecure") },
      visible: ["browser","bank"], highlighted: ["bank"],
      flows: [
        { route: ["browser","bank"], kind: "plain", caption: t("Yêu cầu HTTP", "HTTP request") },
        { route: ["bank","browser"], kind: "risk", caption: t("Chỉ dẫn chưa xác thực", "Unauthenticated redirect") },
      ],
    },
    {
      id: "strip", chapter: t("Rủi ro", "Risk"),
      title: t("Hai chặng khác nhau", "Two different hops"),
      body: [t("Khi chuyển hướng bị can thiệp, trình duyệt vẫn dùng HTTP. Bên trung gian có kết nối HTTPS riêng đến ngân hàng, nên hai đầu thấy hai giao thức khác nhau.", "When the redirect is disrupted, the browser stays on HTTP. An intermediary has a separate HTTPS connection to the bank, so the endpoints see different protocols.")],
      changes: [t("~ HTTP", "~ HTTP")],
      metrics: { firstRequest: t("HTTP", "HTTP"), malloryChanges: t("Có thể", "Possible"), addressBar: t("Không an toàn", "Insecure") },
      visible: ["browser","middle","bank"], highlighted: ["bank"],
      flows: [
        { route: ["browser","middle"], kind: "risk", caption: t("Chặng HTTP", "HTTP hop") },
        { route: ["middle","bank"], kind: "safe", caption: t("Chặng HTTPS", "HTTPS hop") },
      ],
    },
    {
      id: "impact", chapter: t("Rủi ro", "Risk"),
      title: t("Giới hạn của chặng an toàn", "Where protection ends"),
      body: [t("Trong tình huống hạ cấp được công bố năm 2009, nội dung trên chặng đầu có thể bị đọc hoặc sửa. Kết nối TLS của ngân hàng vẫn hoạt động bình thường.", "In the downgrade scenario presented in 2009, content on the first hop can be read or modified. The bank’s TLS connection still works normally.")],
      changes: [t("~ HTTP", "~ HTTP")],
      metrics: { firstRequest: t("HTTP", "HTTP"), malloryChanges: t("Có thể", "Possible"), addressBar: t("Không an toàn", "Insecure") },
      visible: ["bank","middle","browser"], highlighted: ["browser"],
      flows: [
        { route: ["bank","middle"], kind: "safe", caption: t("Trang qua HTTPS", "Page over HTTPS") },
        { route: ["middle","browser"], kind: "risk", caption: t("Trang qua HTTP", "Page over HTTP") },
      ],
    },
    {
      id: "absence", chapter: t("Rủi ro", "Risk"),
      title: t("Trang trông quen thuộc", "A familiar page"),
      body: [t("Giao diện có thể giống hệt trang thật. Nếu trình duyệt chưa thử TLS, sẽ không có chứng chỉ sai để báo lỗi.", "The page may look familiar. If the browser never attempts TLS, there is no invalid certificate to trigger an error.")],
      changes: [t("~ HTTP", "~ HTTP")],
      callout: { kind: "tip", text: t("Không nhập thông tin đăng nhập trên trang HTTP.", "Keep credentials off HTTP pages.") },
      metrics: { firstRequest: t("HTTP", "HTTP"), malloryChanges: t("Có thể", "Possible"), addressBar: t("Không an toàn", "Insecure") },
      visible: ["browser","middle","bank"], highlighted: ["bank"],
      flows: [
        { route: ["browser","middle"], kind: "risk", caption: t("Chặng HTTP", "HTTP hop") },
        { route: ["middle","bank"], kind: "safe", caption: t("Chặng HTTPS", "HTTPS hop") },
      ],
    },
    {
      id: "hsts", chapter: t("Phòng vệ", "Defense"),
      title: t("Ghi nhớ yêu cầu HTTPS", "Remembering HTTPS"),
      body: [t("Sau một phản hồi HTTPS hợp lệ có HSTS, trình duyệt nhớ quy tắc trong thời hạn được chỉ định. Ở lần quay lại, nó đổi địa chỉ sang HTTPS trước khi gửi yêu cầu.", "After a valid HTTPS response carrying HSTS, the browser remembers the rule for the specified lifetime. On return it upgrades the URL before sending a request.")],
      changes: [t("~ HTTPS", "~ HTTPS")],
      callout: { kind: "tip", text: t("Với HSTS còn hiệu lực, lỗi chứng chỉ buộc kết nối dừng lại.", "Active HSTS makes certificate errors fatal.") },
      metrics: { firstRequest: t("HTTPS", "HTTPS"), malloryChanges: t("Bị chặn", "Blocked"), addressBar: t("HTTPS", "HTTPS") },
      visible: ["policy","browser","bank"], highlighted: ["bank"],
      flows: [
        { route: ["policy","browser"], kind: "safe", caption: t("Nâng cấp tại máy", "Local upgrade") },
        { route: ["browser","bank"], kind: "safe", caption: t("HTTPS ngay từ đầu", "HTTPS from the start") },
      ],
    },
    {
      id: "first", chapter: t("Phòng vệ", "Defense"),
      title: t("Thiết bị mới", "A fresh device"),
      body: [t("Thiết bị khác chưa học quy tắc. Nếu không có cơ chế nâng cấp nào khác, một lần truy cập bắt đầu bằng HTTP vẫn có thể gặp rủi ro.", "A different device has yet to learn the rule. Without another upgrade mechanism, a visit starting over HTTP can still be exposed.")],
      changes: [t("~ HTTP", "~ HTTP")],
      metrics: { firstRequest: t("HTTP", "HTTP"), malloryChanges: t("Có thể", "Possible"), addressBar: t("Không an toàn", "Insecure") },
      visible: ["browser","middle","bank"], highlighted: ["bank"],
      flows: [
        { route: ["browser","middle"], kind: "risk", caption: t("Chặng HTTP", "HTTP hop") },
        { route: ["middle","bank"], kind: "safe", caption: t("Chặng HTTPS", "HTTPS hop") },
      ],
    },
    {
      id: "preload", chapter: t("Phòng vệ", "Defense"),
      title: t("Danh sách nạp sẵn", "The preload list"),
      body: [t("Trình duyệt đã có tên miền trong danh sách HSTS nạp sẵn. Ngay cả lần đầu truy cập, nó áp dụng quy tắc trước khi kết nối.", "The browser already has this domain on its HSTS preload list. It applies the rule before connecting even on the first visit.")],
      changes: [t("~ HTTPS", "~ HTTPS")],
      metrics: { firstRequest: t("HTTPS", "HTTPS"), malloryChanges: t("Bị chặn", "Blocked"), addressBar: t("HTTPS", "HTTPS") },
      visible: ["policy","browser","bank"], highlighted: ["bank"],
      flows: [
        { route: ["policy","browser"], kind: "safe", caption: t("Tên miền có trong danh sách", "Listed domain") },
        { route: ["browser","bank"], kind: "safe", caption: t("HTTPS ngay từ đầu", "HTTPS from the start") },
      ],
    },
    {
      id: "priority", chapter: t("Phòng vệ", "Defense"),
      title: t("Ưu tiên HTTPS", "HTTPS first"),
      body: [t("Trong chế độ ưu tiên HTTPS, trình duyệt thử kết nối an toàn trước. Ở đây kết nối thành công. Cách xử lý khi thất bại phụ thuộc chế độ và chính sách của trình duyệt.", "In HTTPS-first mode the browser attempts a secure connection first. It succeeds here. Failure handling depends on browser mode and policy.")],
      changes: [t("~ HTTPS", "~ HTTPS")],
      metrics: { firstRequest: t("HTTPS", "HTTPS"), malloryChanges: t("Bị chặn", "Blocked"), addressBar: t("HTTPS", "HTTPS") },
      visible: ["policy","browser","bank"], highlighted: ["bank"],
      flows: [
        { route: ["policy","browser"], kind: "safe", caption: t("Ưu tiên HTTPS", "Prefer HTTPS") },
        { route: ["browser","bank"], kind: "safe", caption: t("HTTPS ngay từ đầu", "HTTPS from the start") },
      ],
    },
    {
      id: "recap", chapter: t("Tổng kết", "Recap"),
      title: t("Trước khi gửi", "Before sending"),
      body: [t("Trong cảnh cuối, trình duyệt đã biết quy tắc HSTS. Không có yêu cầu HTTP ban đầu để bên trung gian sửa hướng truy cập.", "In the final scene the browser already knows the HSTS rule. There is no opening HTTP exchange for an intermediary to alter.")],
      changes: [t("~ HTTPS", "~ HTTPS")],
      metrics: { firstRequest: t("HTTPS", "HTTPS"), malloryChanges: t("Bị chặn", "Blocked"), addressBar: t("HTTPS", "HTTPS") },
      visible: ["policy","browser","bank"], highlighted: ["bank"],
      flows: [
        { route: ["policy","browser"], kind: "safe", caption: t("Nâng cấp tại máy", "Local upgrade") },
        { route: ["browser","bank"], kind: "safe", caption: t("HTTPS ngay từ đầu", "HTTPS from the start") },
      ],
    },
  ],
};
