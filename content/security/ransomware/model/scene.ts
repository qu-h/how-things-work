import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const use: SceneFlow = { route: ["user","files","service"], kind: "normal", caption: t("Hồ sơ sẵn sàng", "Records available") };
const save: SceneFlow = { route: ["files","copy"], kind: "normal", caption: t("Sao lưu định kỳ", "Scheduled backup") };
const impact: SceneFlow = { route: ["files","service"], kind: "risk", caption: t("Thiếu dữ liệu nghiệp vụ", "Business data unavailable") };
const account: SceneFlow = { route: ["user","files"], kind: "risk", caption: t("Truy cập đáng ngờ", "Suspect access") };
const exposure: SceneFlow = { route: ["files","leak"], kind: "risk", caption: t("Dữ liệu bị lộ", "Disclosure") };
const shared: SceneFlow = { route: ["files","copy"], kind: "risk", caption: t("Bản sao cùng bị khóa", "Backup also locked") };
const restore: SceneFlow = { route: ["vault","service"], kind: "guard", caption: t("Khôi phục có kiểm tra", "Verified recovery") };
const auth: SceneFlow = { route: ["user","files"], kind: "guard", caption: t("Xác thực nhiều yếu tố", "Multi-factor authentication") };

export const scene: SceneLesson = {
  id: 'ransomware',
  entities: [
    { id: 'user', kind: 'generic', label: t("Tài khoản", "Account"), x: 95, y: 75 },
    { id: 'files', kind: 'generic', label: t("Hồ sơ", "Records"), x: 345, y: 75 },
    { id: 'service', kind: 'generic', label: t("Dịch vụ", "Service"), x: 610, y: 75 },
    { id: 'leak', kind: 'generic', label: t("Bên ngoài", "Outside"), x: 95, y: 245 },
    { id: 'copy', kind: 'generic', label: t("Bản trên mạng", "Online copy"), x: 345, y: 245 },
    { id: 'vault', kind: 'generic', label: t("Bản tách rời", "Offline copy"), x: 610, y: 245 },
  ],
  links: [["user","files"],["files","service"],["files","copy"],["files","leak"],["vault","service"]],
  legend: { normal: t('Hoạt động', 'Operation'), risk: t('Rủi ro', 'Risk'), guard: t('Bảo vệ', 'Protection') },
  metrics: [
    { id: 'filesLocked', label: t("Tình trạng hệ thống", "System status"), direction: 'neutral' },
    { id: 'backups', label: t("Sao lưu", "Backups"), direction: 'neutral' },
  ],
  steps: [
    {
      removed: ['vault'],
      id: 'availability', chapter: t("Bối cảnh", "Context"),
      title: t("Quyền đọc hồ sơ", "Access to records"),
      body: [t("Mã độc tống tiền có thể mã hóa tệp khiến người dùng mất quyền đọc. Hãy bắt đầu khi dịch vụ còn lấy được hồ sơ.", "Ransomware can encrypt files so users lose access. Start while the service can still read its records.")],
      changes: [t("~ Quyền đọc hồ sơ", "~ Access to records")],
      metrics: { filesLocked: t("Truy cập được", "Accessible"), backups: t("Trên mạng mỗi đêm", "Nightly online") },
      highlighted: ["service","copy"], flows: [use, save],
    },
    {
      id: 'worm', chapter: t("Bối cảnh", "Context"),
      title: t("WannaCry năm 2017", "WannaCry in 2017"),
      body: [t("WannaCry tự lan giữa các máy dễ bị ảnh hưởng. Việc chậm áp dụng bản vá làm tăng phạm vi gián đoạn.", "WannaCry spread automatically among vulnerable computers. Delayed patching widened the disruption.")],
      changes: [t("~ WannaCry năm 2017", "~ WannaCry in 2017")],
      metrics: { filesLocked: t("Nhiều máy bị khóa", "Multiple machines locked"), backups: t("Trên mạng mỗi đêm", "Nightly online") },
      highlighted: ["service"], flows: [impact],
    },
    {
      id: 'nhs', chapter: t("Sự cố", "Incident"),
      title: t("Lịch khám bị hủy", "Cancelled appointments"),
      body: [t("Tại Anh, nhiều đơn vị thuộc hệ thống y tế NHS bị gián đoạn. Thiếu hồ sơ và lịch hẹn khiến một số buổi khám phải hoãn.", "In England, disruption affected many NHS organizations. Missing records and schedules forced some appointments to be postponed.")],
      changes: [t("~ Lịch khám bị hủy", "~ Cancelled appointments")],
      metrics: { filesLocked: t("Hệ thống y tế bị gián đoạn", "Health systems disrupted"), backups: t("Trên mạng mỗi đêm", "Nightly online") },
      highlighted: ["service"], flows: [impact],
    },
    {
      id: 'contain', chapter: t("Sự cố", "Incident"),
      title: t("Hạn chế lây lan", "Containing spread"),
      body: [t("Một cơ chế dừng tình cờ được phát hiện đã hạn chế đợt lây lan. Những tệp đã bị khóa vẫn cần phục hồi.", "An unexpectedly discovered stop mechanism limited the outbreak. Previously locked files still needed recovery.")],
      changes: [t("~ Hạn chế lây lan", "~ Containing spread")],
      metrics: { filesLocked: t("Ngừng lan, còn tệp bị khóa", "Spread halted, files still locked"), backups: t("Trên mạng mỗi đêm", "Nightly online") },
      highlighted: ["service"], flows: [impact],
    },
    {
      id: 'pipeline', chapter: t("Sự cố", "Incident"),
      title: t("Đường ống tạm dừng", "Pipeline shutdown"),
      body: [t("Năm 2021, Colonial Pipeline tạm ngừng vận hành sau sự cố mạng nghiệp vụ. Việc dừng này không chứng minh thiết bị đường ống bị mã hóa.", "In 2021 Colonial Pipeline paused operations after a business network incident. The shutdown does not establish that pipeline equipment was encrypted.")],
      changes: [t("~ Đường ống tạm dừng", "~ Pipeline shutdown")],
      metrics: { filesLocked: t("Mạng nghiệp vụ bị ảnh hưởng", "Business network affected"), backups: t("Chưa xét", "Unspecified") },
      highlighted: ["service"], flows: [impact],
    },
    {
      id: 'vpn', chapter: t("Sự cố", "Incident"),
      title: t("Tài khoản cũ", "Dormant account"),
      body: [t("Một tài khoản truy cập từ xa qua mạng riêng ảo (VPN) thiếu xác thực nhiều yếu tố. Rà soát tài khoản không còn sử dụng giúp giảm rủi ro.", "A remote virtual private network (VPN) account lacked multi-factor authentication. Reviewing unused accounts reduces exposure.")],
      changes: [t("~ Tài khoản cũ", "~ Dormant account")],
      metrics: { filesLocked: t("Mạng nghiệp vụ bị ảnh hưởng", "Business network affected"), backups: t("Chưa xét", "Unspecified") },
      highlighted: ["files","service"], flows: [account, impact],
    },
    {
      id: 'claims', chapter: t("Sự cố", "Incident"),
      title: t("Thanh toán y tế năm 2024", "Healthcare payments in 2024"),
      body: [t("Sự cố Change Healthcare làm gián đoạn xử lý yêu cầu thanh toán. Truy cập từ xa thiếu yếu tố xác thực thứ hai lại là một điểm yếu.", "The Change Healthcare incident disrupted claims processing. Remote access without a second authentication factor was again a weakness.")],
      changes: [t("~ Thanh toán y tế năm 2024", "~ Healthcare payments in 2024")],
      metrics: { filesLocked: t("Hệ thống y tế bị gián đoạn", "Health systems disrupted"), backups: t("Chưa xét", "Unspecified") },
      highlighted: ["files","service"], flows: [account, impact],
    },
    {
      id: 'double', chapter: t("Sự cố", "Incident"),
      title: t("Hai sức ép", "Double extortion"),
      body: [t("Khi dữ liệu đã bị lấy đi, nguy cơ công bố vẫn còn ngay cả khi tổ chức khôi phục được tệp.", "When data has been stolen, the threat of disclosure persists even if the organization restores its files.")],
      changes: [t("~ Hai sức ép", "~ Double extortion")],
      metrics: { filesLocked: t("Hệ thống y tế bị gián đoạn", "Health systems disrupted"), backups: t("Chưa xét", "Unspecified") },
      highlighted: ["leak","service"], flows: [exposure, impact],
    },
    {
      id: 'online', chapter: t("Sự cố", "Incident"),
      title: t("Thử nghiệm với bản trên mạng", "Online backup experiment"),
      body: [t("Trong ví dụ giả định, bản sao trên mạng chịu cùng quyền ghi với dữ liệu chính nên cũng bị khóa.", "In this hypothetical case the online copy shares write permissions with primary data and is locked too.")],
      changes: [t("~ Thử nghiệm với bản trên mạng", "~ Online backup experiment")],
      metrics: { filesLocked: t("Máy trạm và máy chủ bị khóa", "PCs and servers locked"), backups: t("Cũng bị khóa", "Also locked") },
      highlighted: ["copy","service"], flows: [shared, impact],
    },
    {
      id: 'offline', chapter: t("Phòng vệ", "Defense"),
      added: ['vault'],
      title: t("Bản sao nằm ngoài mạng", "A disconnected copy"),
      body: [t("Giữ nguyên sự cố nhưng thêm bản sao tách rời trước đó. Bản này còn nguyên và cần được kiểm tra trước khi phục hồi.", "Keep the incident unchanged and add a previously disconnected copy. It survives and must be checked before restoration.")],
      changes: [t("~ Bản sao nằm ngoài mạng", "~ A disconnected copy")],
      metrics: { filesLocked: t("Máy trạm và máy chủ bị khóa", "PCs and servers locked"), backups: t("Bản ngoại tuyến còn nguyên", "Offline copy intact") },
      highlighted: ["service"], flows: [impact],
    },
    {
      id: 'recover', chapter: t("Phòng vệ", "Defense"),
      title: t("Khôi phục có kiểm tra", "Verified recovery"),
      body: [t("Trong ví dụ, đội ứng cứu đã cô lập sự cố, kiểm tra môi trường sạch và phục hồi thử thành công. Xác thực nhiều yếu tố giúp giảm rủi ro tái diễn.", "In this example responders contained the incident, verified a clean environment and tested restoration successfully. Multi-factor authentication reduces recurrence risk.")],
      changes: [t("~ Khôi phục có kiểm tra", "~ Verified recovery")],
      metrics: { filesLocked: t("Truy cập được", "Accessible"), backups: t("Bản ngoại tuyến còn nguyên", "Offline copy intact") },
      highlighted: ["service","files"], flows: [restore, auth],
    },
    {
      id: 'recap', chapter: t("Phòng vệ", "Defense"),
      title: t("Ba lớp phòng vệ", "Three safeguards"),
      body: [t("Vá lỗi giảm nguy cơ lây lan, xác thực nhiều yếu tố bảo vệ tài khoản và diễn tập phục hồi kiểm tra khả năng sử dụng bản sao.", "Patching limits spread, multi-factor authentication protects accounts and recovery drills check whether backups are usable.")],
      changes: [t("~ Ba lớp phòng vệ", "~ Three safeguards")],
      metrics: { filesLocked: t("Truy cập được", "Accessible"), backups: t("Bản ngoại tuyến còn nguyên", "Offline copy intact") },
      highlighted: ["files","service"], flows: [auth, use],
    },
  ],
};
