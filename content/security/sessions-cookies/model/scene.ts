import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const issue = [{ route: ['bank', 'browser'], kind: 'reply', caption: t('Cấp mã mới', 'Issue new ID') }];
const send = [{ route: ['browser', 'bank'], kind: 'request', caption: t('Gửi thông tin phiên', 'Send session credential') }];
const copy = [{ route: ['other', 'bank'], kind: 'risk', caption: t('Bản sao được chấp nhận', 'Copy accepted') }];
const reject = [{ route: ['other', 'bank'], kind: 'risk', caption: t('Bị từ chối', 'Rejected'), bounce: true }];
const visit: SceneFlow = { route: ['site', 'browser'], kind: 'risk', caption: t('Yêu cầu khác trang', 'Cross-site trigger') };
const cross = [visit, ...send];
const block = [visit, { route: ['browser', 'bank'], kind: 'request', caption: t('Thiếu cookie', 'Cookie withheld') }];
const no = t('Không', 'No'), yes = t('Có', 'Yes');
const days = t('30 ngày', '30 days'), short = t('Vài phút, có gia hạn', 'Minutes, renewable');
const secure = t('Secure', 'Secure');
const http = t('Secure, HttpOnly', 'Secure, HttpOnly');
const strict = t('Secure, HttpOnly, SameSite', 'Secure, HttpOnly, SameSite');

export const scene: SceneLesson = {
  id: 'sessions-cookies',
  entities: [
    { id: 'site', kind: 'generic', label: t('Trang khác', 'Other site'), x: 90, y: 75 },
    { id: 'browser', kind: 'client', label: t('Trình duyệt', 'Browser'), x: 335, y: 75 },
    { id: 'bank', kind: 'bank', label: t('Ngân hàng', 'Bank'), x: 610, y: 160 },
    { id: 'other', kind: 'attacker', label: t('Người lạ', 'Outsider'), x: 335, y: 245 },
  ],
  links: [['browser', 'bank'], ['other', 'bank'], ['site', 'browser']],
  legend: { reply: t('Phản hồi', 'Response'), request: t('Yêu cầu', 'Request'), risk: t('Rủi ro', 'Risk') },
  metrics: [
    { id: 'actsAsAlice', label: t('Có thể mạo danh Alice?', 'Can someone act as Alice?'), direction: 'neutral' },
    { id: 'cookieFlags', label: t('Thuộc tính cookie', 'Cookie attributes'), direction: 'neutral' },
    { id: 'sessionLife', label: t('Thời hạn', 'Lifetime'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'login', chapter: t('Bối cảnh', 'Setup'),
      title: t('Ngân hàng nhận ra Alice', 'The bank recognizes Alice'),
      body: [t('Sau đăng nhập, ngân hàng lưu phiên trên máy chủ và gửi mã phiên trong cookie. Trình duyệt gửi lại cookie với yêu cầu phù hợp.',
        'After login the bank stores a server session and sends its ID in a cookie. The browser returns the cookie on matching requests.')],
      callout: { kind: 'tip', text: t('Cookie ở trình duyệt, bản ghi phiên ở ngân hàng.', 'The browser holds the cookie, the bank holds the session record.') },
      changes: [t('+ Phiên mới', '+ New session')],
      metrics: { actsAsAlice: no, cookieFlags: t('Không có', 'None'), sessionLife: days },
      visible: ['browser', 'bank'], highlighted: ['browser'], flows: issue,
    },
    {
      id: 'bearer', chapter: t('Nhận xét', 'Insight'),
      title: t('Người giữ mã phiên', 'Possession matters'),
      body: [t('Nếu chỉ kiểm tra mã phiên còn hiệu lực, ngân hàng có thể nhầm người giữ bản sao với Alice.',
        'If the bank checks only a valid session ID, it may mistake a copy holder for Alice.')],
      callout: { kind: 'insight', text: t('Bảo vệ mã phiên như thông tin đăng nhập.', 'Protect the session ID like a credential.') },
      changes: [t('~ Có bản sao', '~ A copy exists')],
      metrics: { actsAsAlice: yes, cookieFlags: t('Không có', 'None'), sessionLife: days },
      visible: ['browser', 'bank', 'other'], highlighted: ['bank'], flows: copy,
    },
    {
      id: 'random', chapter: t('Kỹ thuật', 'Technique'),
      title: t('Mã khó đoán', 'Unpredictable IDs'),
      body: [t('Máy chủ tạo mã ngẫu nhiên bằng bộ sinh an toàn. Một mã không khớp phiên hợp lệ sẽ bị từ chối.',
        'The server generates IDs with a secure random generator. An ID without a valid session is rejected.')],
      callout: { kind: 'tip', text: t('Tính ngẫu nhiên không bảo vệ bản sao đã lộ.', 'Randomness cannot protect a leaked copy.') },
      changes: [t('− Mã dễ đoán', '− Predictable IDs')],
      metrics: { actsAsAlice: no, cookieFlags: t('Không có', 'None'), sessionLife: days },
      visible: ['browser', 'bank', 'other'], highlighted: ['bank'], flows: reject,
    },
    {
      id: 'secure', chapter: t('Giải pháp', 'Solution'),
      title: t('Chỉ gửi qua HTTPS', 'HTTPS only'),
      body: [t('Thuộc tính <b>Secure</b> giới hạn việc gửi cookie của ngân hàng qua kết nối HTTPS. TLS bảo vệ dữ liệu trên đường truyền.',
        'The <b>Secure</b> attribute restricts the bank cookie to HTTPS. TLS protects data in transit.')],
      callout: { kind: 'tip', text: t('Thuộc tính này không mã hóa bộ nhớ trên máy.', 'This flag does not encrypt local storage.') },
      changes: [t('+ Secure', '+ Secure')],
      metrics: { actsAsAlice: no, cookieFlags: secure, sessionLife: days },
      visible: ['browser', 'bank'], highlighted: ['bank'], flows: send,
    },
    {
      id: 'http-only', chapter: t('Giải pháp', 'Solution'),
      title: t('Giới hạn quyền đọc', 'Restrict script access'),
      body: [t('Với HttpOnly, mã JavaScript trong trang không thể đọc trực tiếp cookie đó. Trình duyệt vẫn có thể gửi nó.',
        'HttpOnly prevents page JavaScript from reading that cookie directly. The browser can still send it.')],
      callout: { kind: 'tip', text: t('Yêu cầu do mã trong trang tạo vẫn có thể mang cookie.', 'Requests initiated by page scripts can still carry cookies.') },
      changes: [t('+ HttpOnly', '+ HttpOnly')],
      metrics: { actsAsAlice: no, cookieFlags: http, sessionLife: days },
      visible: ['browser', 'bank'], highlighted: ['bank'], flows: send,
    },
    {
      id: 'device', chapter: t('Vấn đề', 'Problem'),
      title: t('Thiết bị bị xâm phạm', 'Compromised device'),
      body: [t('Khi thiết bị bị xâm phạm, bản sao cookie còn hạn có thể bị dùng ngoài trình duyệt ban đầu.',
        'A compromised device can expose a valid cookie that may work outside the original browser.')],
      callout: { kind: 'warn', text: t('Thu hồi phiên ở máy chủ khi nghi ngờ lộ mã.', 'Revoke the server session if exposure is suspected.') },
      changes: [t('~ Rủi ro tại thiết bị', '~ Endpoint risk')],
      metrics: { actsAsAlice: yes, cookieFlags: http, sessionLife: days },
      visible: ['browser', 'bank', 'other'], highlighted: ['bank'], flows: copy,
    },
    {
      id: 'rotate', chapter: t('Vấn đề', 'Problem'),
      title: t('Đổi mã khi đăng nhập', 'Rotate at login'),
      body: [t('Nếu giữ nguyên mã có trước đăng nhập, người đã biết mã có thể hưởng quyền mới. Máy chủ cần cấp mã mới và hủy mã cũ.',
        'Keeping a pre-login ID may give someone who already knows it the new privileges. Issue a new ID and invalidate the old one.')],
      callout: { kind: 'warn', text: t('Cũng đổi mã khi tăng quyền.', 'Rotate on privilege elevation too.') },
      changes: [t('− Mã trước đăng nhập', '− Pre-login ID')],
      metrics: { actsAsAlice: t('Nếu giữ mã cũ', 'If unchanged'), cookieFlags: http, sessionLife: days },
      visible: ['browser', 'bank'], highlighted: ['browser'], flows: issue,
    },
    {
      id: 'cross-site', chapter: t('Vấn đề', 'Problem'),
      title: t('Yêu cầu khác trang', 'Cross-site request'),
      body: [t('Một trang khác có thể khiến trình duyệt gửi yêu cầu đến ngân hàng. Nếu cookie đi kèm và thiếu kiểm tra ý định, ngân hàng có thể chấp nhận.',
        'Another site can cause a browser request to the bank. With cookies attached and no intent checks, the bank may accept it.')],
      callout: { kind: 'warn', text: t('Đây là giả mạo yêu cầu liên trang (CSRF).', 'This is cross-site request forgery (CSRF).') },
      changes: [t('+ Yêu cầu ngoài ý muốn', '+ Unintended request')],
      metrics: { actsAsAlice: t('Qua trình duyệt Alice', 'Via Alice’s browser'), cookieFlags: http, sessionLife: days },
      visible: ['browser', 'bank', 'site'], highlighted: ['bank'], flows: cross,
    },
    {
      id: 'same-site', chapter: t('Giải pháp', 'Solution'),
      title: t('Giới hạn theo trang', 'Restrict cross-site use'),
      body: [t('Trong ví dụ này, SameSite=Strict giữ cookie lại khi yêu cầu đến từ trang khác. Ngân hàng không nhận được mã phiên.',
        'Here SameSite=Strict withholds the cookie on a cross-site request. The bank gets no session ID.')],
      callout: { kind: 'tip', text: t('Vẫn kiểm tra mã chống CSRF cho thao tác thay đổi dữ liệu.', 'Still verify CSRF tokens for state changes.') },
      changes: [t('+ SameSite=Strict', '+ SameSite=Strict')],
      metrics: { actsAsAlice: no, cookieFlags: strict, sessionLife: days },
      visible: ['browser', 'bank', 'site'], highlighted: ['bank'], flows: block,
    },
    {
      id: 'token', chapter: t('Đánh đổi', 'Tradeoff'),
      title: t('Vé có chữ ký', 'Signed tokens'),
      body: [t('Máy chủ có thể kiểm tra chữ ký và hạn của vé thay cho tra phiên mỗi lần. Việc thu hồi trước hạn cần cơ chế riêng.',
        'A server can check a token signature and expiry instead of looking up each session. Early revocation needs a separate mechanism.')],
      callout: { kind: 'insight', text: t('Chữ ký không giữ bí mật nội dung.', 'A signature does not hide the contents.') },
      changes: [t('~ Vé có hạn 15 phút', '~ Token valid for 15 minutes')],
      metrics: { actsAsAlice: no, cookieFlags: strict, sessionLife: t('15 phút', '15 minutes') },
      visible: ['browser', 'bank'], highlighted: ['bank'], flows: send,
    },
    {
      id: 'bound', chapter: t('Giải pháp', 'Solution'),
      title: t('Gắn với thiết bị', 'Device binding'),
      body: [t('Trong mô hình nâng cao, gia hạn cần bằng chứng từ thiết bị ban đầu. Chỉ có bản sao cookie thì không gia hạn được.',
        'In this advanced model renewal requires proof from the original device. A cookie copy alone cannot renew the session.')],
      callout: { kind: 'tip', text: t('Đây là cơ chế bổ sung, không phải thuộc tính cookie thông thường.', 'This extra mechanism is not a standard cookie flag.') },
      changes: [t('+ Xác nhận thiết bị', '+ Device proof')],
      metrics: { actsAsAlice: no, cookieFlags: strict, sessionLife: short },
      visible: ['browser', 'bank', 'other'], highlighted: ['bank'], flows: reject,
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'),
      title: t('Kết thúc phiên an toàn', 'End sessions safely'),
      body: [t('Kết hợp mã khó đoán, thuộc tính cookie và thời hạn ngắn. Khi đăng xuất, hủy phiên trên máy chủ và xóa cookie.',
        'Combine unpredictable IDs, cookie attributes and short lifetimes. On logout invalidate the server session and clear the cookie.')],
      callout: { kind: 'next', text: t('Xóa một bản sao không xóa các bản sao khác.', 'Deleting one copy leaves other copies intact.') },
      changes: [t('~ Kiểm tra khi gia hạn', '~ Check on renewal')],
      metrics: { actsAsAlice: no, cookieFlags: strict, sessionLife: short },
      visible: ['browser', 'bank'], highlighted: ['bank'], flows: send,
    },
  ],
};
