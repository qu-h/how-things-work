import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const get: SceneFlow = { route: ['web', 'app'], kind: 'ask', caption: t('Lấy sản phẩm', 'Get products') };
const query: SceneFlow = { route: ['app', 'db'], kind: 'pair', bounce: true, caption: t('Tra sản phẩm', 'Look up products') };
const reply: SceneFlow = { route: ['app', 'web'], kind: 'reply', caption: t('Trả HTML', 'Return HTML') };
const page = [get, query, reply];

export const scene: SceneLesson = {
  id: 'request-lifecycle',
  entities: [
    { id: 'web', kind: 'client', label: t("Trình duyệt", "Browser"), x: 90, y: 160 },
    { id: 'dns', kind: 'server', label: t("Phân giải tên", "DNS resolver"), x: 340, y: 55 },
    { id: 'app', kind: 'server', label: t("Máy chủ", "Server"), x: 340, y: 215 },
    { id: 'db', kind: 'database', label: t("Kho dữ liệu", "Database"), x: 610, y: 215 },
  ],
  links: [["web","dns"], ["web","app"], ["app","db"]],
  legend: { ask: t('Yêu cầu', 'Request'), reply: t('Phản hồi', 'Response'), pair: t('Trao đổi', 'Exchange') },
  metrics: [
    { id: 'dns', label: t("DNS", "DNS"), max: 20, unit: ' ms', direction: 'lower' },
    { id: 'connect', label: t("Kết nối", "Connection"), max: 400, unit: ' ms', direction: 'lower' },
    { id: 'request', label: t("Yêu cầu", "Request"), max: 440, unit: ' ms', direction: 'lower' },
    { id: 'download', label: t("Tải về", "Download"), max: 140, unit: ' ms', direction: 'lower' },
    { id: 'total', label: t("Tổng", "Total"), max: 705, unit: ' ms', direction: 'lower' },
  ],
  steps: [
    {
      id: 'start', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Bấm Enter", "Press Enter"),
      body: [t("Bạn mở shop.example lần đầu. Đồng hồ bắt đầu trước khi trình duyệt biết địa chỉ máy chủ.", "Open shop.example for the first time. Timing starts before the browser knows the server address.")],
      changes: [t("~ Chưa đo", "~ No timing yet")],
      metrics: { dns: null, connect: null, request: null, download: null, total: null },
      visible: ['web'], flows: [],
    },
    {
      id: 'resolve', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Tìm địa chỉ", "Find the address"),
      body: [t("Hệ thống tên miền DNS trả về 203.0.113.7 sau 20 ms. Trình duyệt có thể dùng lại kết quả còn hạn.", "The Domain Name System (DNS) returns 203.0.113.7 in 20 ms. The browser can reuse an unexpired answer.")],
      changes: [t("~ Đã biết địa chỉ", "~ Address known")],
      metrics: { dns: 20, connect: null, request: null, download: null, total: 20 },
      added: ['dns'], flows: [{ route: ['web', 'dns'], kind: 'pair', bounce: true, caption: t('Tra tên miền', 'Resolve name') }],
    },
    {
      id: 'connect', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Mở kết nối", "Open a connection"),
      body: [t("TCP thiết lập kết nối rồi TLS thiết lập mã hóa. Mỗi lần bắt tay mất một vòng 30 ms trong ví dụ này.", "TCP connects and TLS negotiates encryption. Each handshake takes one 30 ms round trip here.")],
      changes: [t("~ Hai vòng mạng", "~ Two round trips")],
      metrics: { dns: 20, connect: 60, request: null, download: null, total: 80 },
      added: ['app'], flows: [{ ...get, kind: 'pair', bounce: true, caption: t('Bắt tay TCP và TLS', 'TCP and TLS handshakes') }],
    },
    {
      id: 'get', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Hỏi danh sách sản phẩm", "Request products"),
      body: [t("GET /products tốn một vòng mạng và 10 ms để máy chủ kiểm tra phiên và xử lý yêu cầu.", "GET /products costs one round trip plus 10 ms for session checks and application work.")],
      changes: [t("~ Thêm xử lý", "~ Application work")],
      metrics: { dns: 20, connect: 60, request: 40, download: null, total: 120 },
      flows: [get],
    },
    {
      id: 'query', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Đọc dữ liệu", "Read the database"),
      body: [t("Máy chủ cần thêm 15 ms để lấy các dòng sản phẩm. Khoản này nằm trong thời gian yêu cầu.", "Fetching product rows takes another 15 ms. This cost belongs inside the request phase.")],
      changes: [t("~ Thêm 15 ms", "~ Add 15 ms")],
      metrics: { dns: 20, connect: 60, request: 55, download: null, total: 135 },
      added: ['db'], flows: [get, query],
    },
    {
      id: 'html', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Nhận trang HTML", "Receive HTML"),
      body: [t("Máy chủ ghép các dòng thành HTML. Tải phần thân mất 20 ms, đưa tổng lên 155 ms.", "The server builds HTML from the rows. Downloading the body takes 20 ms, bringing the total to 155 ms.")],
      changes: [t("~ Đã nhận HTML", "~ HTML received")],
      metrics: { dns: 20, connect: 60, request: 55, download: 20, total: 155 },
      flows: page,
    },
    {
      id: 'assets', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Tải thêm tệp", "Fetch linked files"),
      body: [t("Khoảng 40 tệp ảnh, mã và kiểu dáng dùng chung kết nối HTTP/2. Các luồng có thể xen kẽ nhưng vẫn chia sẻ băng thông.", "About 40 images, scripts and styles share the HTTP/2 connection. Streams can interleave but share bandwidth.")],
      changes: [t("~ Thêm tài nguyên", "~ Extra resources")],
      metrics: { dns: 20, connect: 60, request: 55, download: 140, total: 275 },
      flows: [get, { ...reply, rate: 3, caption: t('Ảnh và mã', 'Images and scripts') }],
    },
    {
      id: 'slow', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Truy vấn chậm", "Slow query"),
      body: [t("Chỉ xét HTML. Sắp xếp gợi ý mất 400 ms thay cho 15 ms. Mạng giữ nguyên nhưng tổng tăng lên 540 ms.", "Return to HTML alone. Sorting recommendations takes 400 ms instead of 15 ms. The same network now sees a 540 ms total.")],
      changes: [t("~ Chờ kho dữ liệu", "~ Database wait")],
      metrics: { dns: 20, connect: 60, request: 440, download: 20, total: 540 },
      highlighted: ['db'], flows: [get, { ...query, rate: 0.3 }, reply],
    },
    {
      id: 'far', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Người dùng ở xa", "A distant visitor"),
      body: [t("Truy vấn nhanh trở lại. Từ Sydney tới Virginia, mỗi vòng mất 200 ms. Ba vòng đã chiếm 600 ms và tải về mất 60 ms.", "The fast query returns. Each Sydney–Virginia round trip takes 200 ms. Three trips account for 600 ms and the download takes 60 ms.")],
      changes: [t("~ Đường truyền xa", "~ Longer path")],
      metrics: { dns: 20, connect: 400, request: 225, download: 60, total: 705 },
      flows: [{ ...get, rate: 0.4 }, query, { ...reply, rate: 0.4 }],
    },
    {
      id: 'recap', chapter: t("Hành trình của một yêu cầu", "How a Request Travels"),
      title: t("Đối chiếu ngân sách thời gian", "Audit the time budget"),
      body: [t("Ở mốc 155 ms, ứng dụng và truy vấn chỉ chiếm 25 ms. Phần còn lại gồm DNS, các vòng mạng và tải về.", "At the 155 ms baseline, application and query work account for just 25 ms. DNS, round trips and transfer account for the rest.")],
      changes: [t("~ Về mức ban đầu", "~ Baseline restored")],
      metrics: { dns: 20, connect: 60, request: 55, download: 20, total: 155 },
      flows: page,
    },
  ],
};
