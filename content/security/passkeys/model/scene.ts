import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: 'passkeys',
  entities: [
    { id: 'browser', kind: 'client', label: t("Trình duyệt", "Browser"), x: 90, y: 70 },
    { id: 'bank', kind: 'bank', label: t("Ngân hàng", "Bank"), x: 350, y: 70 },
    { id: 'db', kind: 'database', label: t("Kho dữ liệu", "Records"), x: 610, y: 70 },
    { id: 'device', kind: 'device', label: t("Điện thoại", "Phone"), x: 350, y: 250 },
    { id: 'fake', kind: 'attacker', label: t("Trang giả", "Fake site"), x: 90, y: 250 },
    { id: 'sync', kind: 'generic', label: t("Đồng bộ", "Sync"), x: 610, y: 250 },
  ],
  links: [["bank","browser"],["bank","db"],["browser","device"],["browser","fake"],["device","sync"]],
  legend: { exchange: t('Trao đổi', 'Exchange'), risk: t('Rủi ro', 'Risk') },
  metrics: [
    { id: 'stored', label: t("Ngân hàng lưu", "Bank stores"), direction: 'neutral' },
    { id: 'phishable', label: t("Lộ qua trang giả", "Phishable"), direction: 'neutral' },
    { id: 'actsAsAlice', label: t("Mạo danh trong ví dụ", "Impersonation here"), direction: 'neutral' },
  ],
  steps: [
    {
      id: "password", chapter: t("Bối cảnh", "Setup"), title: t("Bí mật nhập bằng tay", "Typed secret"),
      body: [t("Alice nhập mật khẩu vào trang đăng nhập. Ngân hàng so khớp bằng giá trị băm đã lưu, nhưng trang giả cũng có thể nhận chuỗi Alice gõ.", "Alice types a password into a login page. The bank checks a stored hash, but a fake page can also receive what Alice types.")],
      changes: [t("~ Giá trị băm · Nếu biết mật khẩu", "~ Password hash · With password")],
      metrics: { stored: t("Giá trị băm", "Password hash"), phishable: t("Có", "Yes"), actsAsAlice: t("Nếu biết mật khẩu", "With password") },
      flows: [{ route: ["browser","bank","db"], kind: "exchange", caption: t("Bí mật nhập bằng tay", "Typed secret") }],
    },
    {
      id: "register", chapter: t("Cơ chế", "Mechanism"), title: t("Đăng ký cặp khóa", "Register a key pair"),
      body: [t("Bộ xác thực tạo cặp khóa cho ngân hàng. Trình duyệt chuyển khóa công khai đến ngân hàng, còn khóa riêng do bộ xác thực quản lý.", "The authenticator creates a pair for the bank. The browser delivers the public key to the bank while the authenticator manages the private key.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["device","browser","bank","db"], kind: "exchange", caption: t("Đăng ký cặp khóa", "Register a key pair") }],
    },
    {
      id: "challenge", chapter: t("Cơ chế", "Mechanism"), title: t("Thử thách mới", "Fresh challenge"),
      body: [t("Ngân hàng gửi một giá trị ngẫu nhiên mới. Bộ xác thực ký dữ liệu gắn với thử thách và trang yêu cầu. Ngân hàng kiểm tra chữ ký cùng ngữ cảnh.", "The bank sends a fresh random value. The authenticator signs data bound to the challenge and requesting site. The bank verifies the signature and context.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [
        { route: ['bank', 'browser', 'device'], kind: 'exchange', caption: t('Thử thách mới', 'Fresh challenge') },
        { route: ['device', 'browser', 'bank'], kind: 'exchange', caption: t('Phản hồi có chữ ký', 'Signed response') },
      ],
    },
    {
      id: "records", chapter: t("Rủi ro", "Risk"), title: t("Bản sao kho dữ liệu", "Copied records"),
      body: [t("Người có bản sao khóa công khai có thể kiểm tra chữ ký nhưng thiếu khóa riêng để ký thử thách mới. Dữ liệu cá nhân khác vẫn có thể bị lộ.", "A copied public key lets someone verify signatures but cannot sign a fresh challenge. Other personal data may still leak.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["db","bank"], kind: "risk", caption: t("Bản sao kho dữ liệu", "Copied records") }],
    },
    {
      id: "origin", chapter: t("Rủi ro", "Risk"), title: t("Trang giả khác miền", "Unrelated fake site"),
      body: [t("Trình duyệt kiểm tra miền của dịch vụ được yêu cầu. Trang giả không đủ điều kiện dùng khóa đã đăng ký cho ngân hàng.", "The browser checks the requested service domain. An unrelated site cannot use the credential registered for the bank.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["fake","browser"], kind: "risk", caption: t("Trang giả khác miền", "Unrelated fake site") }],
    },
    {
      id: "local", chapter: t("Cơ chế", "Mechanism"), title: t("Xác minh tại máy", "Local verification"),
      body: [t("Vân tay hoặc mã mở máy cho phép dùng khóa trên điện thoại. Dịch vụ nhận bằng chứng xác minh, còn mẫu vân tay ở lại thiết bị.", "A fingerprint or device PIN authorizes key use on the phone. The service receives evidence of verification while the fingerprint template stays local.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["browser","device"], kind: "exchange", caption: t("Xác minh tại máy", "Local verification") }],
    },
    {
      id: "standard", chapter: t("Cơ chế", "Mechanism"), title: t("Một giao diện chung", "A common interface"),
      body: [t("WebAuthn cho trang web cách yêu cầu trình duyệt đăng ký và dùng khóa. Các thiết bị có thể hiển thị hộp thoại khác nhau cho cùng yêu cầu.", "WebAuthn lets sites ask browsers to register and use credentials. Devices may show different dialogs for the same request.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["browser","bank"], kind: "exchange", caption: t("Một giao diện chung", "A common interface") }],
    },
    {
      id: "sync", chapter: t("Cơ chế", "Mechanism"), title: t("Đồng bộ hay giữ tại máy", "Synced or device-bound"),
      body: [t("Khóa đồng bộ có thể dùng trên thiết bị khác qua kho được mã hóa. Khóa gắn thiết bị ở lại máy gốc, nên cần chuẩn bị cách đăng nhập dự phòng.", "A synced credential can reach other devices through encrypted storage. A device-bound credential stays on its original device, so plan a backup.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["device","sync"], kind: "exchange", caption: t("Đồng bộ hay giữ tại máy", "Synced or device-bound") }],
    },
    {
      id: "nearby", chapter: t("Cơ chế", "Mechanism"), title: t("Dùng máy tính khác", "Use another computer"),
      body: [t("Trên máy tính đáng tin cậy, Alice chọn dùng điện thoại ở gần và xác nhận trên điện thoại. Máy tính nhận phản hồi cho lần này mà không cần lưu khóa riêng.", "On a trusted computer Alice chooses her nearby phone and confirms there. The computer receives this response without needing to store the private key.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [
        { route: ['browser', 'device'], kind: 'exchange', caption: t('Yêu cầu trên máy gần đó', 'Nearby request') },
        { route: ['device', 'browser', 'bank'], kind: 'exchange', caption: t('Chữ ký từ điện thoại', 'Signature from phone') },
      ],
    },
    {
      id: "recovery", chapter: t("Rủi ro", "Risk"), title: t("Mất quyền truy cập", "Lost access"),
      body: [t("Nếu quy trình khôi phục cho phép đăng ký khóa mới sau một lần kiểm tra yếu, người khác có thể chiếm tài khoản dù khóa cũ an toàn.", "If recovery permits a new credential after a weak check, someone else could take over even while the original key stays secure.")],
      changes: [t("~ Khóa công khai · Qua khôi phục", "~ Public key · Via recovery")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Qua khôi phục", "Via recovery") },
      flows: [{ route: ["browser","bank"], kind: "risk", caption: t("Mất quyền truy cập", "Lost access") }],
    },
    {
      id: "recap", chapter: t("Tổng kết", "Recap"), title: t("Kiểm tra trước khi đổi máy", "Before replacing a device"),
      body: [t("Alice thử khóa dự phòng đã đăng ký trước khi bỏ máy cũ. Ngân hàng vẫn chỉ cần khóa công khai tương ứng để kiểm tra chữ ký.", "Alice checks an enrolled backup before retiring her old phone. The bank still needs only the matching public key to verify the signature.")],
      changes: [t("~ Khóa công khai · Không", "~ Public key · No")],
      metrics: { stored: t("Khóa công khai", "Public key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["device","browser","bank"], kind: "exchange", caption: t("Kiểm tra trước khi đổi máy", "Before replacing a device") }],
    },
  ],
};
