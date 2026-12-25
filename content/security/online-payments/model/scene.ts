import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const order = { kind: 'send', route: ['buyer', 'shop'], caption: t('Đặt áo khoác', 'Order jacket') };
const direct = { kind: 'risk', route: ['buyer', 'shop'], caption: t('Gửi số thẻ cho cửa hàng', 'Share card number with shop') };
const card = { kind: 'send', route: ['buyer', 'provider'], caption: t('Nhập thẻ tại cổng', 'Enter card with provider') };
const token = { kind: 'send', route: ['provider', 'shop'], caption: t('Trả mã đại diện', 'Return token') };
const widget = { kind: 'risk', route: ['script', 'buyer'], caption: t('Giao diện có thể bị sửa', 'Page may be altered') };
const audit = { kind: 'check', route: ['shop', 'script'], caption: t('Đối chiếu mã đã duyệt', 'Check approved code') };
const signals = { kind: 'check', route: ['provider', 'bank'], caption: t('Tổng hợp dấu hiệu bất thường', 'Aggregate anomalies') };
const challenge = { kind: 'check', route: ['bank', 'app'], caption: t('Yêu cầu xác nhận', 'Request confirmation') };
const approve = { kind: 'send', route: ['app', 'bank'], caption: t('Xác nhận giao dịch đã kiểm tra', 'Confirm reviewed payment') };

export const scene: SceneLesson = {
  id: 'online-payments',
  entities: [
    { id: 'buyer', kind: 'client', x: 90, y: 160, label: t('Alice', 'Alice') },
    { id: 'shop', kind: 'generic', x: 345, y: 55, label: t('Cửa hàng', 'Shop') },
    { id: 'provider', kind: 'generic', x: 345, y: 250, label: t('Cổng trả tiền', 'Provider') },
    { id: 'bank', kind: 'bank', x: 610, y: 160, label: t('Ngân hàng', 'Issuer') },
    { id: 'script', kind: 'generic', x: 90, y: 55, label: t('Mã bên ngoài', 'Third party') },
    { id: 'app', kind: 'client', x: 610, y: 55, label: t('Ứng dụng', 'Bank app') },
  ],
  links: [['buyer', 'shop'], ['buyer', 'provider'], ['provider', 'shop'], ['buyer', 'script'], ['script', 'shop'], ['bank', 'provider'], ['app', 'bank']],
  legend: { send: t('Trao đổi', 'Exchange'), risk: t('Rủi ro', 'Risk'), check: t('Kiểm soát', 'Control') },
  metrics: [
    { id: 'shopHolds', label: t('Cửa hàng lưu gì?', 'What does the shop keep?'), direction: 'neutral' },
    { id: 'checkedBy', label: t('Ai xác minh người mua?', 'Who checks the buyer?'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'order', chapter: t('Dữ liệu thẻ', 'Card data'),
      title: t('Chiếc áo giá 60 bảng', 'The £60 jacket'),
      body: [t('Alice mua áo từ xa. Cô nhập số thẻ, ngày hết hạn và mã bảo mật. Cửa hàng không tiếp xúc với chip trên thẻ.', 'Alice orders remotely using a card number, expiry and security code. The shop cannot interact with the physical chip.')],
      changes: [t('~ Xem ai đã xác minh Alice khi cô đặt áo.', '~ Check who has authenticated Alice at order time.')],
      metrics: { shopHolds: t('Chưa lưu gì', 'Nothing yet'), checkedBy: t('Chưa có', 'Nobody yet') },
      highlighted: ['shop'], flows: [order],
    },
    {
      id: 'storage', chapter: t('Dữ liệu thẻ', 'Card data'),
      title: t('Kho số thẻ', 'A vault of numbers'),
      body: [t('Nếu cửa hàng giữ số thẻ để dùng lại, một lần lộ kho dữ liệu có thể ảnh hưởng nhiều khách. PCI DSS cấm giữ mã bảo mật sau khi cấp phép giao dịch.', 'Saving card numbers for repeat orders exposes many buyers in a single breach. PCI DSS prohibits retaining the security code after authorization.')],
      changes: [t('~ Tìm dữ liệu mới trong kho của cửa hàng.', '~ Identify what entered the shop’s records.')],
      metrics: { shopHolds: t('Số thẻ', 'Card numbers'), checkedBy: t('Chưa có', 'Nobody yet') },
      highlighted: ['shop'], flows: [direct],
    },
    {
      id: 'token', chapter: t('Dữ liệu thẻ', 'Card data'),
      title: t('Đổi số thẻ lấy mã', 'A token in return'),
      body: [t('Ô nhập do cổng thanh toán cung cấp gửi dữ liệu thẳng tới cổng. Cửa hàng nhận một token, tức mã đại diện chỉ có hiệu lực trong tài khoản cửa hàng ở ví dụ này.', 'Provider-hosted fields send details directly to the provider. The shop receives a token scoped to its merchant account in this example.')],
      changes: [t('~ Theo hai mũi tên để tìm nơi nhận số thẻ.', '~ Follow both arrows to locate the card number.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Chưa có', 'Nobody yet') },
      highlighted: ['shop'], flows: [card, token],
    },
    {
      id: 'skimming', chapter: t('Trang thanh toán', 'Checkout page'),
      title: t('Trang bị sửa', 'A changed page'),
      body: [t('Mã độc trên trang có thể đánh tráo ô nhập để thu dữ liệu trước khi tạo token. Mã của trang mẹ thường không thể đọc trực tiếp ô trong khung khác nguồn.', 'A compromised page can substitute a deceptive field before tokenization. Parent scripts generally cannot read inside a cross-origin frame directly.')],
      changes: [t('~ So sánh thời điểm nhập thẻ với lúc nhận mã.', '~ Compare entry time with token issuance.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Chưa có', 'Nobody yet') },
      highlighted: ['buyer'], flows: [card, token, widget],
    },
    {
      id: 'ticketmaster', chapter: t('Trang thanh toán', 'Checkout page'),
      title: t('Tiện ích trò chuyện', 'The chat widget'),
      body: [t('Vụ Ticketmaster năm 2018 cho thấy tiện ích trò chuyện của bên thứ ba cũng có thể làm lộ dữ liệu thanh toán. Giao dịch thành công không chứng minh trang còn nguyên vẹn.', 'The 2018 Ticketmaster incident showed how a third-party chat widget could expose payment details. A successful sale does not establish page integrity.')],
      changes: [t('~ Xác định thành phần ngoài luồng thu tiền.', '~ Find the component outside payment processing.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Chưa có', 'Nobody yet') },
      highlighted: ['buyer'], flows: [order, widget],
    },
    {
      id: 'integrity', chapter: t('Trang thanh toán', 'Checkout page'),
      title: t('Kiểm tra mã trên trang', 'Checking page scripts'),
      body: [t('Chính sách CSP giới hạn nơi tải mã và gửi dữ liệu. Với tệp tĩnh, SRI cho trình duyệt đối chiếu nội dung với dấu vân tay đã duyệt. Cửa hàng còn cần theo dõi thay đổi.', 'CSP restricts script sources and data destinations. SRI lets browsers compare static files with approved digests. The shop also needs change monitoring.')],
      changes: [t('~ Tìm bên chịu trách nhiệm duyệt tiện ích.', '~ Find who reviews the widget.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Chưa có', 'Nobody yet') },
      highlighted: ['script'], flows: [audit],
    },
    {
      id: 'signals', chapter: t('Phát hiện gian lận', 'Fraud detection'),
      title: t('Nhiều lỗi nhỏ', 'Scattered failures'),
      body: [t('Các lần thử sai rải rác có thể lọt qua giới hạn của từng cửa hàng. Tổng hợp tín hiệu theo thẻ giúp ngân hàng nhận ra mẫu bất thường mà một nơi bán không thấy.', 'Scattered failures may stay below individual merchant limits. Combining signals per card can reveal patterns invisible to one shop.')],
      changes: [t('~ Dự đoán ai thấy lỗi ở nhiều cửa hàng.', '~ Predict who can see failures across shops.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Chưa có', 'Nobody yet') },
      highlighted: ['bank'], flows: [signals],
    },
    {
      id: 'tesco', chapter: t('Phát hiện gian lận', 'Fraud detection'),
      title: t('Bài học từ Tesco Bank', 'The Tesco Bank case'),
      body: [t('Sự cố năm 2016 cho thấy ngân hàng cần kiểm tra cả phương thức thanh toán. Một giao dịch dùng chế độ ngoài dự kiến của thẻ đáng được xem xét riêng.', 'The 2016 incident illustrates why issuers check the payment mode too. A transaction outside the card’s intended capabilities deserves separate review.')],
      changes: [t('~ Tìm điểm có thể đối chiếu loại giao dịch với hồ sơ thẻ.', '~ Locate where transaction mode can be checked against the card profile.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Chưa có', 'Nobody yet') },
      highlighted: ['bank'], flows: [card, signals],
    },
    {
      id: 'challenge', chapter: t('Phát hiện gian lận', 'Fraud detection'),
      title: t('Ngân hàng hỏi Alice', 'The bank asks Alice'),
      body: [t('Với 3-D Secure, ngân hàng phát hành đánh giá rủi ro và có thể yêu cầu xác nhận trong ứng dụng. Ở đây Alice thấy tên cửa hàng và số tiền 60 bảng.', 'With 3-D Secure the issuer assesses risk and may request confirmation in its app. Here Alice sees the merchant and £60 amount.')],
      changes: [t('~ So sánh cả hai chỉ số với bước trước.', '~ Compare both indicators with the previous step.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Ngân hàng qua ứng dụng', 'Issuer via app') },
      highlighted: ['app'], flows: [signals, challenge],
    },
    {
      id: 'factors', chapter: t('Xác thực', 'Authentication'),
      title: t('Hai yếu tố', 'Two factors'),
      body: [t('Trong ví dụ xác thực mạnh, thiết bị đã đăng ký chứng minh quyền sở hữu và vân tay xác minh đặc điểm cá nhân. Hai thông tin in trên thẻ không tạo ra sự độc lập này.', 'In this strong authentication example a registered device proves possession and a fingerprint supplies an inherence factor. Two printed card details lack this independence.')],
      changes: [t('~ Chỉ ra yếu tố nào gắn với thiết bị.', '~ Identify the factor tied to the device.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Ngân hàng qua ứng dụng', 'Issuer via app') },
      highlighted: ['bank'], flows: [challenge, approve],
    },
    {
      id: 'friction', chapter: t('Xác thực', 'Authentication'),
      title: t('Một lần chạm đáng giá', 'A pause worth taking'),
      body: [t('Yêu cầu thêm có thể khiến khách bỏ đơn. Việc phân bổ trách nhiệm khi có gian lận tùy quy tắc áp dụng. Nếu ai đó gọi giục duyệt khoản lạ, hãy từ chối và liên hệ ngân hàng qua kênh chính thức.', 'Extra prompts can cost sales. Fraud liability depends on applicable rules. If a caller pressures you to approve an unfamiliar charge, decline and contact your bank independently.')],
      changes: [t('~ Dừng trước khi duyệt và đối chiếu người nhận.', '~ Pause before approval and compare the payee.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Ngân hàng qua ứng dụng', 'Issuer via app') },
      highlighted: ['app'], flows: [challenge],
    },
    {
      id: 'recap', chapter: t('Xác thực', 'Authentication'),
      title: t('Ba lớp bảo vệ', 'Three layers of protection'),
      body: [t('Mã đại diện giảm dữ liệu lưu tại cửa hàng. Kiểm soát mã trang bảo vệ lúc nhập. Ứng dụng giúp Alice xác nhận đúng giao dịch đã chọn.', 'Tokens reduce stored exposure. Script controls protect entry. The app helps Alice confirm the specific purchase she intended.')],
      changes: [t('~ Ghép mỗi lớp bảo vệ với một thời điểm mua hàng.', '~ Match each control to a moment in checkout.')],
      metrics: { shopHolds: t('Mã đại diện', 'Token'), checkedBy: t('Ngân hàng qua ứng dụng', 'Issuer via app') },
      highlighted: ['bank'], flows: [card, token, audit, challenge, approve],
    },
  ],
};
