import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: 'phishing-2fa',
  entities: [
    { id: 'alice', kind: 'client', label: t("Alice", "Alice"), x: 90, y: 70 },
    { id: 'bank', kind: 'bank', label: t("Ngân hàng", "Bank"), x: 350, y: 70 },
    { id: 'phone', kind: 'device', label: t("Điện thoại", "Phone"), x: 610, y: 250 },
    { id: 'fake', kind: 'attacker', label: t("Trang giả", "Fake site"), x: 90, y: 250 },
    { id: 'support', kind: 'generic', label: t("Hỗ trợ", "Support"), x: 350, y: 250 },
  ],
  links: [["alice","bank"],["bank","phone"],["alice","fake"],["bank","fake"],["alice","phone"],["bank","support"],["alice","support"]],
  legend: { exchange: t('Trao đổi', 'Exchange'), risk: t('Rủi ro', 'Risk') },
  metrics: [
    { id: 'secondFactor', label: t("Yếu tố bổ sung", "Extra factor"), direction: 'neutral' },
    { id: 'phishable', label: t("Lừa qua trang giả", "Page phishing"), direction: 'neutral' },
    { id: 'actsAsAlice', label: t("Mạo danh trong ví dụ", "Impersonation here"), direction: 'neutral' },
  ],
  steps: [
    {
      id: "password", chapter: t("Bối cảnh", "Setup"), title: t("Chỉ có mật khẩu", "Password alone"),
      body: [t("Ngân hàng chấp nhận bất kỳ ai biết mật khẩu của Alice. Hai yếu tố độc lập buộc người đăng nhập đưa thêm bằng chứng.", "The bank accepts anyone who knows Alice’s password. Two independent factors require another proof.")],
      changes: [t("~ Không có · Có nếu biết mật khẩu", "~ None · With password")],
      metrics: { secondFactor: t("Không có", "None"), phishable: t("Có", "Yes"), actsAsAlice: t("Có nếu biết mật khẩu", "With password") },
      flows: [{ route: ["alice","bank"], kind: "exchange", caption: t("Chỉ có mật khẩu", "Password alone") }],
    },
    {
      id: "sms", chapter: t("Cơ chế", "Mechanism"), title: t("Mã qua tin nhắn", "Text message code"),
      body: [t("Ngân hàng gửi mã dùng một lần tới số đã đăng ký. Người chỉ biết mật khẩu còn thiếu mã.", "The bank texts a one-time code to the registered number. A password alone now falls short.")],
      changes: [t("~ Tin nhắn · Không", "~ SMS · No")],
      metrics: { secondFactor: t("Tin nhắn", "SMS"), phishable: t("Có", "Yes"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["bank","phone"], kind: "exchange", caption: t("Mã qua tin nhắn", "Text message code") }],
    },
    {
      id: "number", chapter: t("Rủi ro", "Risk"), title: t("Số điện thoại đổi chủ", "Number reassigned"),
      body: [t("Nếu nhà mạng chuyển nhầm số sang SIM khác, mã đến người giữ SIM mới. Đặt mã bảo vệ tài khoản nhà mạng.", "If a carrier wrongly transfers the number, the new SIM holder receives the code. Set a carrier account PIN.")],
      changes: [t("~ Tin nhắn · Có nếu mất số", "~ SMS · If number is lost")],
      metrics: { secondFactor: t("Tin nhắn", "SMS"), phishable: t("Có", "Yes"), actsAsAlice: t("Có nếu mất số", "If number is lost") },
      flows: [{ route: ["bank","phone"], kind: "risk", caption: t("Số điện thoại đổi chủ", "Number reassigned") }],
    },
    {
      id: "app", chapter: t("Cơ chế", "Mechanism"), title: t("Mã tạo trên máy", "Locally generated code"),
      body: [t("Ứng dụng dùng bí mật đã đăng ký và thời gian để tạo mã. Chuyển số điện thoại không chuyển bí mật đó.", "An app uses an enrolled secret and time to generate codes. Moving the number does not transfer that secret.")],
      changes: [t("~ Ứng dụng · Không", "~ App code · No")],
      metrics: { secondFactor: t("Ứng dụng", "App code"), phishable: t("Có", "Yes"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["phone","bank"], kind: "exchange", caption: t("Mã tạo trên máy", "Locally generated code") }],
    },
    {
      id: "relay", chapter: t("Rủi ro", "Risk"), title: t("Trang giả hỏi mã", "Fake page requests a code"),
      body: [t("Mã còn hạn có thể bị chuyển tiếp ngay. Khi gặp yêu cầu bất ngờ, đóng trang và tự mở ứng dụng chính thức.", "A valid code can be relayed immediately. Close unexpected prompts and open the official app yourself.")],
      changes: [t("~ Ứng dụng · Có khi lộ mã kịp thời", "~ App code · With a live code")],
      metrics: { secondFactor: t("Ứng dụng", "App code"), phishable: t("Có", "Yes"), actsAsAlice: t("Có khi lộ mã kịp thời", "With a live code") },
      flows: [{ route: ["alice","fake","bank"], kind: "risk", caption: t("Trang giả hỏi mã", "Fake page requests a code") }],
    },
    {
      id: "push", chapter: t("Cơ chế", "Mechanism"), title: t("Thông báo xác nhận", "Approval prompt"),
      body: [t("Điện thoại hỏi Alice có vừa đăng nhập không. Từ chối yêu cầu lạ giữ cho phiên mới chưa được cấp.", "The phone asks whether Alice started a login. Rejecting an unexpected request prevents a new session.")],
      changes: [t("~ Thông báo · Không", "~ Push · No")],
      metrics: { secondFactor: t("Thông báo", "Push"), phishable: t("Có", "Yes"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["bank","phone"], kind: "exchange", caption: t("Thông báo xác nhận", "Approval prompt") }],
    },
    {
      id: "fatigue", chapter: t("Rủi ro", "Risk"), title: t("Bấm nhầm khi mệt", "Approval fatigue"),
      body: [t("Trong tình huống này Alice chấp nhận nhầm thông báo lạ. Hãy báo sự cố qua kênh chính thức và kiểm tra phiên đang mở.", "Alice accidentally accepts an unexpected prompt. Report it through an official channel and review active sessions.")],
      changes: [t("~ Thông báo · Có", "~ Push · Yes")],
      metrics: { secondFactor: t("Thông báo", "Push"), phishable: t("Có", "Yes"), actsAsAlice: t("Có", "Yes") },
      flows: [{ route: ["phone","bank"], kind: "risk", caption: t("Bấm nhầm khi mệt", "Approval fatigue") }],
    },
    {
      id: "match", chapter: t("Cơ chế", "Mechanism"), title: t("Đối chiếu số", "Number matching"),
      body: [t("Alice phải nhập số từ màn hình đăng nhập của chính mình. Điều này giảm bấm nhầm nhưng người dùng vẫn có thể bị dụ nhập số.", "Alice must enter a number from her own login screen. This reduces accidental approvals but deception remains possible.")],
      changes: [t("~ Đối chiếu số · Không", "~ Number match · No")],
      metrics: { secondFactor: t("Đối chiếu số", "Number match"), phishable: t("Có", "Yes"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["alice","phone"], kind: "exchange", caption: t("Đối chiếu số", "Number matching") }],
    },
    {
      id: "key", chapter: t("Rủi ro", "Risk"), title: t("Khóa kiểm tra tên miền", "Domain-bound key"),
      body: [t("Trình duyệt chặn trang giả khác miền yêu cầu khóa của ngân hàng. Không có mã ngân hàng để Alice gõ nhầm.", "The browser blocks an unrelated domain from requesting the bank’s key. Alice has no bank code to mistype.")],
      changes: [t("~ Khóa bảo mật · Không", "~ Security key · No")],
      metrics: { secondFactor: t("Khóa bảo mật", "Security key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["fake","alice"], kind: "risk", caption: t("Khóa kiểm tra tên miền", "Domain-bound key") }],
    },
    {
      id: "compare", chapter: t("Cơ chế", "Mechanism"), title: t("Cùng một lời mời giả", "Same deceptive invitation"),
      body: [t("So sánh hai nhóm nhận cùng lời mời. Một nhóm có thể tiết lộ mã, nhóm dùng khóa chỉ xác thực được trên trang hợp lệ.", "Compare two groups receiving the same lure. One can disclose a code, while the key group authenticates only on the legitimate site.")],
      changes: [t("~ Khóa bảo mật · Không", "~ Security key · No")],
      metrics: { secondFactor: t("Khóa bảo mật", "Security key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["alice","bank"], kind: "exchange", caption: t("Cùng một lời mời giả", "Same deceptive invitation") }],
    },
    {
      id: "reset", chapter: t("Rủi ro", "Risk"), title: t("Đặt lại qua hỗ trợ", "Help desk reset"),
      body: [t("Nếu hỗ trợ bỏ khóa chỉ dựa vào một cuộc gọi, quy trình khôi phục yếu có thể trao quyền cho nhầm người.", "If support removes a key based on a call alone, weak recovery can grant access to the wrong person.")],
      changes: [t("~ Đặt lại qua điện thoại · Có", "~ Phone reset · Yes")],
      metrics: { secondFactor: t("Đặt lại qua điện thoại", "Phone reset"), phishable: t("Ngoài luồng", "Separate path"), actsAsAlice: t("Có", "Yes") },
      flows: [{ route: ["support","bank"], kind: "risk", caption: t("Đặt lại qua hỗ trợ", "Help desk reset") }],
    },
    {
      id: "backup", chapter: t("Cơ chế", "Mechanism"), title: t("Bảo vệ đường dự phòng", "Protect the fallback"),
      body: [t("Đăng ký khóa dự phòng và yêu cầu xác minh chặt khi thay yếu tố. Một cuộc gọi đơn lẻ không còn đủ.", "Enroll a spare key and require strong checks for factor changes. A phone call alone no longer suffices.")],
      changes: [t("~ Khóa dự phòng · Không", "~ Spare key · No")],
      metrics: { secondFactor: t("Khóa dự phòng", "Spare key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["alice","support"], kind: "exchange", caption: t("Bảo vệ đường dự phòng", "Protect the fallback") }],
    },
    {
      id: "recap", chapter: t("Tổng kết", "Recap"), title: t("Chọn theo rủi ro", "Choose by risk"),
      body: [t("Mã ứng dụng giảm phụ thuộc nhà mạng. Khóa gắn với tên miền còn ngăn lộ bằng chứng đăng nhập qua trang giả khác miền.", "App codes reduce dependence on carriers. Domain-bound keys also prevent disclosure of login proofs to unrelated fake sites.")],
      changes: [t("~ Khóa bảo mật · Không", "~ Security key · No")],
      metrics: { secondFactor: t("Khóa bảo mật", "Security key"), phishable: t("Không", "No"), actsAsAlice: t("Không", "No") },
      flows: [{ route: ["alice","bank"], kind: "exchange", caption: t("Chọn theo rủi ro", "Choose by risk") }],
    },
  ],
};
