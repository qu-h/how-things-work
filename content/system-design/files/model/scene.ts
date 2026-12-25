import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const flow = (kind: string, route: string[], vi: string, en: string, bounce = false, rate = 1): SceneFlow =>
  ({ kind, route, caption: t(vi, en), bounce, rate });
const metadata = flow('control', ['phone','app','db'], 'Ghi thông tin tệp', 'Record metadata', true);
const direct = flow('bytes', ['phone','store'], 'Gửi bản gốc', 'Send original');
const event = flow('event', ['store','app','db'], 'Đã tải lên', 'Uploaded');
const edge = flow('bytes', ['phone','cdn'], 'Đọc bản gần nhất', 'Fetch at edge', true);
const fill = flow('bytes', ['cdn','store'], 'Lấy khi thiếu', 'Fetch on miss', true, 0.4);
const photos = t('Cả hai chiều', 'Both directions');
const small = t('Chỉ yêu cầu nhỏ', 'Small requests only');
const stats = (imgLoad: number, storeCost: number | null = 16800, appTraffic = small, dbGrowth = 1) =>
  ({ imgLoad, storeCost, appTraffic, dbGrowth });

export const scene: SceneLesson = {
  id: 'files',
  entities: [
    { id: 'phone', kind: 'device', label: t('Điện thoại', 'Phone'), x: 85, y: 160 },
    { id: 'app', kind: 'server', label: t('Ứng dụng', 'App'), x: 340, y: 50 },
    { id: 'db', kind: 'database', label: t('CSDL', 'Database'), x: 625, y: 50 },
    { id: 'store', kind: 'generic', label: t('Kho tệp', 'Objects'), x: 625, y: 160 },
    { id: 'queue', kind: 'queue', label: t('Hàng đợi', 'Queue'), x: 625, y: 270 },
    { id: 'worker', kind: 'server', label: t('Máy xử lý', 'Worker'), x: 340, y: 270 },
    { id: 'cdn', kind: 'cache', label: t('Biên CDN', 'CDN edge'), x: 340, y: 270 },
    { id: 'archive', kind: 'generic', label: t('Lưu trữ lạnh', 'Archive'), x: 625, y: 270 },
  ],
  links: [
    ['phone','app'], ['app','db'], ['app','store'], ['phone','store'], ['store','queue'],
    ['queue','worker'], ['worker','store'], ['worker','app'], ['phone','cdn'], ['cdn','store'], ['store','archive'],
  ],
  legend: {
    bytes: t('Nội dung', 'Bytes'), control: t('Điều khiển', 'Control'),
    event: t('Thông báo', 'Event'), clean: t('Dọn dẹp', 'Cleanup'),
  },
  metrics: [
    { id: 'dbGrowth', label: t('CSDL tăng mỗi ngày', 'Daily DB growth'), direction: 'lower', unit: ' GB', max: 2000 },
    { id: 'appTraffic', label: t('Qua ứng dụng', 'App traffic'), direction: 'neutral' },
    { id: 'imgLoad', label: t('Thời gian tải ảnh', 'Image load'), direction: 'lower', unit: ' ms', max: 450 },
    { id: 'storeCost', label: t('Phí tháng sau một năm', 'Monthly cost after a year'), direction: 'lower', unit: ' USD', max: 16800 },
  ],
  steps: [
    {
      id: "blob", chapter: t("Lưu ảnh", "Storage"),
      title: t("Ảnh nằm cạnh chú thích", "Photos beside captions"),
      body: [t("Ứng dụng lưu ảnh trong cột nhị phân BLOB của cơ sở dữ liệu (CSDL). Mỗi lần xem đều lấy cả ảnh qua máy chủ ứng dụng.", "The app saves each image in a binary database column called a BLOB. Every view sends the photo through the app server.")],
      changes: [t("+ Một nơi sao lưu", "+ One backup location")],
      visible: ['phone','app','db'], metrics: stats(180,null,photos,2), flows: [flow('bytes',['phone','app','db'],'Gửi và xem ảnh','Upload and view',true)],
    },
    {
      id: "growth", chapter: t("Lưu ảnh", "Storage"),
      title: t("Một triệu ảnh mỗi ngày", "A million photos a day"),
      body: [t("Mỗi ảnh 2 MB khiến CSDL tăng 2 TB mỗi ngày trước khi sao chép. Dữ liệu ảnh cạnh tranh bộ nhớ với chú thích và lượt thích.", "At 2 MB per photo the database grows by 2 TB daily before replication. Images compete with captions and likes for memory.")],
      changes: [t("~ Tải ảnh mất 450 ms", "~ Image load reaches 450 ms")],
      metrics: stats(450,null,photos,2000), flows: [flow('bytes',['phone','app','db'],'Ảnh dồn dập','Photo burst',true,3.4)],
    },
    {
      id: "objects", chapter: t("Lưu ảnh", "Storage"),
      title: t("Một khóa nối hai nơi", "One key connects two stores"),
      body: [t("Kho đối tượng giữ tệp theo khóa. CSDL giữ khóa, chủ sở hữu, loại và kích thước trong khoảng 1 kB mỗi hàng. Máy chủ vẫn chuyển tiếp ảnh.", "Object storage holds bytes under a key. The database keeps the key, owner, type and size in about 1 kB per row. The app still relays photos.")],
      changes: [t("+ CSDL chỉ tăng 1 GB mỗi ngày", "+ Database grows by just 1 GB daily")],
      added: ['store'], metrics: stats(260,16800,photos), flows: [metadata, flow('bytes',['phone','app','store'],'Chuyển ảnh','Relay photo',true,1.6)],
    },
    {
      id: "relay", chapter: t("Tải lên", "Uploads"),
      title: t("Video chiếm đường truyền", "Video occupies the relay"),
      body: [t("Một video 2 GB có thể giữ kết nối nhiều phút. Dù chỉ chuyển tiếp, máy chủ vẫn phải nhận và gửi từng phần dữ liệu.", "A 2 GB video can occupy a connection for minutes. Even a simple relay must receive and forward every byte.")],
      changes: [t("− Ứng dụng chuyển tiếp 2 TB mỗi ngày", "− App relays 2 TB daily")],
      metrics: stats(320,16800,t('2 TB mỗi ngày','2 TB per day')), flows: [flow('bytes',['phone','app','store'],'Video 2 GB','2 GB video',false,3)],
    },
    {
      id: "signed", chapter: t("Tải lên", "Uploads"),
      title: t("Cấp quyền trong 15 phút", "Grant access for 15 minutes"),
      body: [t("Ứng dụng kiểm tra người dùng, ghi trạng thái chờ và cấp URL ký sẵn cho một khóa. Điện thoại gửi thẳng tới kho. Thông báo hoàn tất giúp ứng dụng cập nhật hàng dữ liệu.", "The app checks the user, records a pending upload and signs a URL for one key. The phone sends bytes directly to storage. A completion event lets the app update the row.")],
      changes: [t("− Bỏ chặng chuyển tiếp", "− Remove the relay hop")],
      metrics: stats(260), flows: [metadata, direct, event],
      callout: { kind: 'warn', text: t('URL ký sẵn của S3 có thể dùng lại trước khi hết hạn. Hãy giữ kín liên kết.', 'An S3 presigned URL can be reused before expiry. Keep it private.') },
    },
    {
      id: "parts", chapter: t("Tải lên", "Uploads"),
      title: t("Chỉ gửi lại phần lỗi", "Retry just the failed part"),
      body: [t("Chia 2 GB thành 200 phần, mỗi phần 10 MB. Lưu mã phiên và kết quả từng phần để tiếp tục sau khi mất mạng. Khi đủ phần, yêu cầu kho ghép tệp.", "Split 2 GB into 200 parts of 10 MB. Keep the upload ID and part receipts to resume after a disconnect. Ask storage to assemble the complete set.")],
      changes: [t("+ Thử lại độc lập", "+ Independent retries")],
      metrics: stats(260), flows: [metadata, { ...direct, caption: t('Các phần 10 MB','10 MB parts'), rate: 3.6 }],
    },
    {
      id: "process", chapter: t("Xử lý", "Processing"),
      title: t("Tải xong chưa thể công bố", "Uploaded is not ready"),
      body: [t("Thông báo qua hàng đợi đánh thức máy xử lý. Máy kiểm tra loại, kích thước và mã độc, bỏ tọa độ GPS, tạo ảnh nhỏ rồi mới báo sẵn sàng.", "A queued event triggers a worker. It verifies type and size, scans for malware, strips GPS coordinates and creates thumbnails before reporting readiness.")],
      changes: [t("+ Có bản xem trước", "+ Preview available")],
      added: ['queue','worker'], metrics: stats(120), flows: [direct,
        flow('event',['store','queue','worker'],'Việc mới','New job'),
        flow('bytes',['worker','store'],'Lưu ảnh nhỏ','Save thumbnail'),
        flow('event',['worker','app','db'],'Sẵn sàng','Ready')],
    },
    {
      id: "edge", chapter: t("Phân phối", "Delivery"),
      title: t("Ảnh ở gần người xem", "Photos near viewers"),
      body: [t("Mạng phân phối nội dung (CDN) lấy ảnh từ kho khi nút biên chưa có bản sao. Lần xem sau có thể dùng bản tại biên. Đổi khóa khi nội dung đổi.", "A content delivery network (CDN) fetches an image from storage on an edge miss. Later views can use the edge copy. Change the key when content changes.")],
      changes: [t("~ Từ 120 xuống 35 ms", "~ From 120 to 35 ms")],
      visible: ['phone','cdn','store'], metrics: stats(35), flows: [edge, fill],
    },
    {
      id: "video", chapter: t("Phân phối", "Delivery"),
      title: t("Chọn chất lượng cho đoạn kế", "Choose the next segment quality"),
      body: [t("Danh sách phát có năm mức chất lượng từ 240p đến 1080p. Sau mỗi đoạn 4 giây, trình phát ước lượng băng thông và có thể hạ xuống 360p để tránh gián đoạn.", "The playlist offers five qualities from 240p to 1080p. After each four-second segment the player estimates bandwidth and can drop to 360p to avoid stalling.")],
      changes: [t("+ Đổi chất lượng từng đoạn", "+ Switch per segment")],
      metrics: stats(35), flows: [{ ...edge, caption: t('Đoạn 4 giây','Four-second segment'), rate: 2.6 }, fill],
    },
    {
      id: "cleanup", chapter: t("Vận hành", "Operations"),
      title: t("Khi hàng và tệp lệch nhau", "When rows and files disagree"),
      body: [t("Mỗi đêm, đối chiếu các hàng chờ quá một ngày với kho. Xác minh trước khi xóa tệp mất liên kết. Khi người dùng xóa ảnh, chặn truy cập rồi xếp việc xóa mọi phiên bản và bản tại biên.", "Each night reconcile rows pending for over a day against storage. Verify orphan candidates before removal. On deletion, revoke access and queue removal of variants and edge copies.")],
      changes: [t("+ Đối chiếu hằng đêm", "+ Nightly reconciliation")],
      visible: ['app','db','worker','store'], metrics: stats(35), flows: [flow('control',['worker','app','db'],'Tra trạng thái','Check status',true), flow('clean',['worker','store'],'Xóa tệp thừa','Remove orphan')],
    },
    {
      id: "archive", chapter: t("Vận hành", "Operations"),
      title: t("Bản gốc sau 90 ngày", "Originals after 90 days"),
      body: [t("Quy tắc vòng đời đưa bản gốc ít đọc sang lưu trữ lạnh sau 90 ngày. Ảnh nhỏ vẫn truy cập nhanh. Lấy bản gốc có thể lâu hơn và tốn thêm phí.", "A lifecycle rule archives rarely read originals after 90 days. Thumbnails remain hot. Retrieving an original may take longer and cost extra.")],
      changes: [t("~ Khoảng 6.300 USD mỗi tháng", "~ About 6,300 USD monthly")],
      visible: ['phone','cdn','store','archive'], metrics: stats(35,6300), flows: [edge, fill, flow('bytes',['store','archive'],'Bản gốc cũ','Old originals')],
    },
    {
      id: "private", chapter: t("Vận hành", "Operations"),
      title: t("Ai được xem bản gốc?", "Who may see the original?"),
      body: [t("Cho phép công khai cả liệt kê lẫn đọc có thể lộ ảnh riêng tư. Chặn truy cập công khai, giới hạn từng dịch vụ theo phạm vi cần thiết và chỉ cấp liên kết CDN ngắn hạn sau khi kiểm tra quyền.", "Public listing and reading can expose private photos. Block public access, restrict each service to its required scope and issue short-lived CDN links only after authorization.")],
      changes: [t("+ Kho riêng tư", "+ Private storage")],
      visible: ['phone','app','cdn','store'], metrics: stats(35,6300), flows: [flow('control',['phone','app'],'Xin quyền xem','Request access',true), edge, fill],
    },
    {
      id: "recap", chapter: t("Tổng kết", "Recap"),
      title: t("Theo một ảnh từ đầu đến cuối", "Follow one photo end to end"),
      body: [t("Ứng dụng quyết định quyền, kho nhận bản gốc và máy xử lý tạo bản an toàn. CDN phục vụ bản đã duyệt. Khóa phiên bản giúp tìm đúng bản khi cần xóa.", "The app authorizes, storage accepts the original and a worker creates a safe variant. The CDN serves the approved copy. Version keys identify what to delete.")],
      changes: [t("~ Tách quyền và dữ liệu", "~ Separate authorization and bytes")],
      added: ['db'], metrics: stats(35,6300), flows: [metadata, direct, edge, fill],
    },
  ],
};
