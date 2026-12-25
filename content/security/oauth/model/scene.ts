import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: 'oauth',
  entities: [
    { id: 'browser', kind: 'client', label: t("Trình duyệt", "Browser"), x: 90, y: 155 },
    { id: 'google', kind: 'server', label: t("Google", "Google"), x: 350, y: 65 },
    { id: 'app', kind: 'generic', label: t("Ứng dụng in", "Print app"), x: 350, y: 255 },
    { id: 'api', kind: 'database', label: t("Kho ảnh", "Photos"), x: 610, y: 155 },
    { id: 'other', kind: 'attacker', label: t("Ứng dụng lạ", "Unknown app"), x: 90, y: 280 },
  ],
  links: [["app","browser"],["browser","google"],["app","google"],["api","app"],["browser","other"],["google","other"]],
  legend: { exchange: t('Trao đổi', 'Exchange'), risk: t('Rủi ro', 'Risk') },
  metrics: [
    { id: 'appGets', label: t("Ứng dụng nhận", "App receives"), direction: 'neutral' },
    { id: 'phishable', label: t("Rủi ro lừa đảo", "Deception risk"), direction: 'neutral' },
    { id: 'actsAsAlice', label: t("Quyền bị lạm dụng", "Misuse in example"), direction: 'neutral' },
  ],
  steps: [
    {
      id: "password", chapter: t("Bối cảnh", "Setup"), title: t("Ứng dụng hỏi mật khẩu", "An app asks for a password"),
      body: [t("Alice muốn in ảnh. Nếu đưa mật khẩu tài khoản cho ứng dụng in, cô khó giới hạn ứng dụng chỉ đọc ảnh đã chọn.", "Alice wants prints. Sharing her account password makes it hard to restrict the printer to selected photos.")],
      changes: [t("~ Mật khẩu · Cả tài khoản", "~ Password · Whole account")],
      metrics: { appGets: t("Mật khẩu", "Password"), phishable: t("Lộ mật khẩu", "Password exposure"), actsAsAlice: t("Cả tài khoản", "Whole account") },
      flows: [{ route: ["browser","app"], kind: "risk", caption: t("Ứng dụng hỏi mật khẩu", "An app asks for a password") }],
    },
    {
      id: "consent", chapter: t("Cơ chế", "Mechanism"), title: t("Google hỏi người dùng", "Google asks the user"),
      body: [t("Ứng dụng chuyển Alice tới Google. Cô đăng nhập tại đó và xem yêu cầu cấp quyền trước khi quyết định.", "The app directs Alice to Google. She signs in there and reviews the permission request before deciding.")],
      changes: [t("~ Chưa có quyền · Không", "~ No grant yet · None")],
      metrics: { appGets: t("Chưa có quyền", "No grant yet"), phishable: t("Nhầm ứng dụng", "Wrong app"), actsAsAlice: t("Không", "None") },
      flows: [{ route: ["app","browser","google"], kind: "exchange", caption: t("Google hỏi người dùng", "Google asks the user") }],
    },
    {
      id: "code", chapter: t("Cơ chế", "Mechanism"), title: t("Mã rồi đến thẻ", "Code then token"),
      body: [t("Sau khi Alice đồng ý, trình duyệt mang mã cấp quyền về ứng dụng. Máy chủ ứng dụng đổi mã một lần tại Google để lấy thẻ truy cập.", "After approval the browser carries an authorization code back to the app. Its server exchanges that single-use code at Google for an access token.")],
      changes: [t("~ Thẻ truy cập · Không", "~ Access token · None")],
      metrics: { appGets: t("Thẻ truy cập", "Access token"), phishable: t("Lộ mã", "Code exposure"), actsAsAlice: t("Không", "None") },
      flows: [
        { route: ['google', 'browser', 'app'], kind: 'exchange', caption: t('Trả mã cấp quyền', 'Return authorization code') },
        { route: ['app', 'google'], kind: 'exchange', caption: t('Yêu cầu đổi mã', 'Redeem code') },
        { route: ['google', 'app'], kind: 'exchange', caption: t('Cấp thẻ truy cập', 'Issue access token') },
      ],
    },
    {
      id: "scope", chapter: t("Cơ chế", "Mechanism"), title: t("Chỉ đọc ảnh", "Photo read access only"),
      body: [t("Kho ảnh kiểm tra thẻ và phạm vi được cấp. Trong ví dụ này ứng dụng đọc được ảnh đã chọn và không có quyền gửi thư.", "The photo service checks the token and grant. Here the app may read selected photos and has no permission to send mail.")],
      changes: [t("~ Đọc ảnh · Không", "~ Read photos · None")],
      metrics: { appGets: t("Đọc ảnh", "Read photos"), phishable: t("Cấp dư quyền", "Excess consent"), actsAsAlice: t("Không", "None") },
      flows: [{ route: ["app","api"], kind: "exchange", caption: t("Chỉ đọc ảnh", "Photo read access only") }],
    },
    {
      id: "redirect", chapter: t("Rủi ro", "Risk"), title: t("Sai địa chỉ trả về", "Wrong return address"),
      body: [t("Nếu dịch vụ chấp nhận địa chỉ trả về quá rộng, mã có thể tới nhầm nơi. Với ứng dụng công khai thiếu ràng buộc, người nhận có thể đổi mã.", "An overly broad redirect policy may deliver a code to the wrong place. For a public client without binding, the recipient could redeem it.")],
      changes: [t("~ Mã đi lạc · Có thể đọc ảnh", "~ Misdirected code · Possible photo access")],
      metrics: { appGets: t("Mã đi lạc", "Misdirected code"), phishable: t("Nhầm đích", "Wrong destination"), actsAsAlice: t("Có thể đọc ảnh", "Possible photo access") },
      flows: [{ route: ["google","browser","other"], kind: "risk", caption: t("Sai địa chỉ trả về", "Wrong return address") }],
    },
    {
      id: "pkce", chapter: t("Rủi ro", "Risk"), title: t("Ràng buộc bằng PKCE", "Binding with PKCE"),
      body: [t("Ứng dụng tạo giá trị kiểm chứng riêng cho mỗi lượt và gửi bản băm khi bắt đầu. Google kiểm tra giá trị gốc khi đổi mã. Người chỉ có mã bị từ chối.", "The app generates a verifier per attempt and sends its hash at the start. Google checks the original at exchange. A code alone falls short.")],
      changes: [t("~ Thiếu giá trị kiểm chứng · Không", "~ Missing verifier · None")],
      metrics: { appGets: t("Thiếu giá trị kiểm chứng", "Missing verifier"), phishable: t("Mã vẫn có thể lộ", "Code may leak"), actsAsAlice: t("Không", "None") },
      flows: [{ route: ["other","google"], kind: "risk", caption: t("Ràng buộc bằng PKCE", "Binding with PKCE") }],
    },
    {
      id: "exact", chapter: t("Cơ chế", "Mechanism"), title: t("Đúng địa chỉ đăng ký", "Exact registered address"),
      body: [t("Google đối chiếu chính xác địa chỉ trả về của ứng dụng web với địa chỉ đăng ký trước khi chuyển mã. Kiểm tra này bổ sung cho PKCE.", "Google exactly matches the web app’s redirect URI against registration before returning a code. This complements PKCE.")],
      changes: [t("~ Mã đúng đích · Không", "~ Code delivered · None")],
      metrics: { appGets: t("Mã đúng đích", "Code delivered"), phishable: t("Giảm nhầm đích", "Reduced misdelivery"), actsAsAlice: t("Không", "None") },
      flows: [{ route: ["google","browser","app"], kind: "exchange", caption: t("Đúng địa chỉ đăng ký", "Exact registered address") }],
    },
    {
      id: "identity", chapter: t("Cơ chế", "Mechanism"), title: t("Xác nhận danh tính", "Confirm identity"),
      body: [t("OpenID Connect bổ sung thẻ định danh. Ứng dụng kiểm tra chữ ký, bên phát hành, đối tượng nhận và hạn dùng trước khi mở phiên cho Alice.", "OpenID Connect adds an ID token. The app verifies signature, issuer, audience and expiration before starting Alice’s session.")],
      changes: [t("~ Danh tính và quyền đọc ảnh · Không", "~ Identity and photo access · None")],
      metrics: { appGets: t("Danh tính và quyền đọc ảnh", "Identity and photo access"), phishable: t("Nhầm ứng dụng", "Wrong app"), actsAsAlice: t("Không", "None") },
      flows: [{ route: ["google","app"], kind: "exchange", caption: t("Xác nhận danh tính", "Confirm identity") }],
    },
    {
      id: "deception", chapter: t("Rủi ro", "Risk"), title: t("Màn hình thật, yêu cầu đáng ngờ", "Real screen, suspicious request"),
      body: [t("Một ứng dụng lạ xin đọc và gửi thư để in ảnh. Dù Google hiển thị màn hình thật, đồng ý vẫn trao quyền cho ứng dụng đó.", "An unfamiliar printer requests mail read and send access. Even on a genuine Google screen, approval grants those powers to that app.")],
      changes: [t("~ Đọc và gửi thư · Quyền thư", "~ Read and send mail · Mail access")],
      metrics: { appGets: t("Đọc và gửi thư", "Read and send mail"), phishable: t("Đồng ý nhầm", "Misleading consent"), actsAsAlice: t("Quyền thư", "Mail access") },
      flows: [{ route: ["browser","other"], kind: "risk", caption: t("Màn hình thật, yêu cầu đáng ngờ", "Real screen, suspicious request") }],
    },
    {
      id: "bearer", chapter: t("Rủi ro", "Risk"), title: t("Bảo vệ thẻ truy cập", "Protect access tokens"),
      body: [t("Ai giữ thẻ dạng bearer còn hiệu lực có thể dùng quyền đi kèm. Ứng dụng cần lưu thẻ an toàn và tránh ghi thẻ vào nhật ký.", "Anyone holding a valid bearer token can exercise its grant. Apps should protect tokens in storage and keep them out of logs.")],
      changes: [t("~ Đọc ảnh · Đọc ảnh", "~ Read photos · Read photos")],
      metrics: { appGets: t("Đọc ảnh", "Read photos"), phishable: t("Lộ thẻ", "Token exposure"), actsAsAlice: t("Đọc ảnh", "Read photos") },
      flows: [{ route: ["app","api"], kind: "risk", caption: t("Bảo vệ thẻ truy cập", "Protect access tokens") }],
    },
    {
      id: "review", chapter: t("Cơ chế", "Mechanism"), title: t("Rà soát kết nối", "Review connected apps"),
      body: [t("Alice gỡ quyền ứng dụng lạ trong tài khoản và chỉ giữ quyền đọc ảnh cần thiết. Thu hồi không xóa bản sao đã tải về.", "Alice removes the unfamiliar grant in account settings and keeps only necessary photo access. Revocation cannot erase downloaded copies.")],
      changes: [t("~ Đọc ảnh · Không", "~ Read photos · None")],
      metrics: { appGets: t("Đọc ảnh", "Read photos"), phishable: t("Đã rà soát", "Reviewed"), actsAsAlice: t("Không", "None") },
      flows: [{ route: ["browser","google"], kind: "exchange", caption: t("Rà soát kết nối", "Review connected apps") }],
    },
    {
      id: "recap", chapter: t("Tổng kết", "Recap"), title: t("Đủ quyền để in", "Enough access to print"),
      body: [t("Ứng dụng đã được kiểm tra dùng thẻ giới hạn để đọc ảnh. Alice giữ mật khẩu tại Google và có thể rà soát quyền đã cấp.", "The reviewed app reads photos with a limited token. Alice keeps her password with Google and can review the grant.")],
      changes: [t("~ Đọc ảnh · Không", "~ Read photos · None")],
      metrics: { appGets: t("Đọc ảnh", "Read photos"), phishable: t("Cần xem quyền", "Review required"), actsAsAlice: t("Không", "None") },
      flows: [{ route: ["app","api"], kind: "exchange", caption: t("Đủ quyền để in", "Enough access to print") }],
    },
  ],
};
