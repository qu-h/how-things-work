import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const supply: SceneFlow = { route: ["station","town"], kind: "normal", caption: t("Điện tới khách hàng", "Power reaches customers") };
const control: SceneFlow = { route: ["ops","station"], kind: "normal", caption: t("Lệnh vận hành", "Operating command") };
const risk: SceneFlow = { route: ["office","ops"], kind: "risk", caption: t("Ranh giới mạng yếu", "Weak network boundary") };
const loss: SceneFlow = { route: ["ops","station"], kind: "risk", caption: t("Lệnh trái phép", "Unauthorized command") };
const manual: SceneFlow = { route: ["crew","station"], kind: "guard", caption: t("Khôi phục tại chỗ", "Local recovery") };
const report: SceneFlow = { route: ["ops","office"], kind: "guard", caption: t("Chỉ xuất báo cáo", "Outbound reports only") };
const check: SceneFlow = { route: ["station","ops"], kind: "guard", caption: t("Cảnh báo bất thường", "Anomaly alert") };

export const scene: SceneLesson = {
  id: 'power-grid',
  entities: [
    { id: 'office', kind: 'generic', label: t("Văn phòng", "Office"), x: 95, y: 70 },
    { id: 'ops', kind: 'generic', label: t("Điều độ", "Control room"), x: 345, y: 70 },
    { id: 'crew', kind: 'generic', label: t("Đội tại chỗ", "Field crew"), x: 95, y: 245 },
    { id: 'station', kind: 'generic', label: t("Trạm điện", "Substation"), x: 345, y: 245 },
    { id: 'town', kind: 'generic', label: t("Khu dân cư", "Community"), x: 610, y: 245 },
  ],
  links: [["station","town"],["station","ops"],["ops","office"],["crew","station"]],
  legend: { normal: t('Hoạt động', 'Operation'), risk: t('Rủi ro', 'Risk'), guard: t('Bảo vệ', 'Protection') },
  metrics: [
    { id: 'homesDark', label: t("Cấp điện", "Electric service"), direction: 'neutral' },
    { id: 'breakersBy', label: t("Quyền điều khiển", "Control authority"), direction: 'neutral' },
  ],
  steps: [
    {
      removed: ['crew'],
      id: 'supply', chapter: t("Bối cảnh", "Context"),
      title: t("Hai đường truyền", "Two paths"),
      body: [t("Phòng điều độ gửi lệnh tới trạm. Máy cắt ở trạm quyết định đường dây có cấp điện cho khu dân cư hay không.", "The control room sends commands to the substation. A breaker there determines whether the line supplies the community.")],
      changes: [t("~ Hai đường truyền", "~ Two paths")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Điều độ viên", "Operators") },
      highlighted: ["station","town"], flows: [control, supply],
    },
    {
      id: 'trust', chapter: t("Bối cảnh", "Context"),
      title: t("Thiết bị đời cũ", "Legacy equipment"),
      body: [t("Một số giao thức cũ giả định mọi bên trên mạng riêng đều đáng tin. Thiết bị có thể nhận lệnh mà chưa xác minh người gửi.", "Some older protocols assume everyone on a private network is trusted. Equipment may accept commands without verifying the sender.")],
      changes: [t("~ Thiết bị đời cũ", "~ Legacy equipment")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Chưa xác minh", "Unverified") },
      highlighted: ["station","town"], flows: [loss, supply],
    },
    {
      id: 'presence', chapter: t("Sự cố", "Incident"),
      title: t("Sáu tháng âm thầm", "Six quiet months"),
      body: [t("Trước sự cố năm 2015 ở Ukraine, kẻ xâm nhập đã có nhiều tháng hiện diện trong mạng. Khách hàng vẫn có điện trong thời gian này.", "Intruders were present for months before the 2015 incident in Ukraine. Customers still had power during that period.")],
      changes: [t("~ Sáu tháng âm thầm", "~ Six quiet months")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Điều độ viên", "Operators") },
      highlighted: ["ops","town"], flows: [risk, supply],
    },
    {
      id: 'outage', chapter: t("Sự cố", "Incident"),
      title: t("Ngày 23 tháng 12 năm 2015", "23 December 2015"),
      body: [t("Lệnh trái phép khiến máy cắt mở tại nhiều trạm ở Ukraine. Khoảng 225.000 khách hàng bị mất điện.", "Unauthorized commands opened breakers at multiple Ukrainian substations. About 225,000 customers lost power.")],
      changes: [t("~ Ngày 23 tháng 12 năm 2015", "~ 23 December 2015")],
      metrics: { homesDark: t("Khoảng 225.000 khách hàng mất điện", "About 225,000 customers without power"), breakersBy: t("Bị chiếm quyền", "Compromised") },
      highlighted: ["station"], flows: [loss],
    },
    {
      id: 'remote', chapter: t("Sự cố", "Incident"),
      title: t("Kênh điều khiển bị gián đoạn", "Remote control lost"),
      body: [t("Hệ thống liên lạc và điều khiển bị hư hại khiến điều độ viên khó phục hồi từ xa dù đã biết khu vực mất điện.", "Damage to communication and control systems hindered remote recovery even after operators identified affected areas.")],
      changes: [t("~ Kênh điều khiển bị gián đoạn", "~ Remote control lost")],
      metrics: { homesDark: t("Khoảng 225.000 khách hàng mất điện", "About 225,000 customers without power"), breakersBy: t("Mất điều khiển từ xa", "Remote access lost") },
      highlighted: ["ops"], flows: [risk],
    },
    {
      id: 'fallback', chapter: t("Sự cố", "Incident"),
      added: ['crew'],
      title: t("Đội vận hành tại chỗ", "Field crews"),
      body: [t("Nhân viên được đào tạo đã khôi phục cấp điện tại trạm trong vài giờ. Hệ thống điều khiển từ xa vẫn cần sửa chữa.", "Trained crews restored service locally within hours. Remote control systems still needed repairs.")],
      changes: [t("~ Đội vận hành tại chỗ", "~ Field crews")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Đội tại chỗ", "Field crew") },
      highlighted: ["station","town"], flows: [manual, supply],
    },
    {
      id: 'kyiv', chapter: t("Sự cố", "Incident"),
      title: t("Kyiv năm 2016", "Kyiv in 2016"),
      body: [t("Trong một sự cố khác, phần mềm độc hại tự động phát lệnh. Một phần Kyiv mất điện khoảng 75 phút.", "In a separate incident, malware issued commands automatically. Part of Kyiv lost power for about 75 minutes.")],
      changes: [t("~ Kyiv năm 2016", "~ Kyiv in 2016")],
      metrics: { homesDark: t("Mất điện cục bộ", "Local outage"), breakersBy: t("Phần mềm độc hại", "Malware") },
      highlighted: ["station"], flows: [loss],
    },
    {
      id: 'detected', chapter: t("Sự cố", "Incident"),
      title: t("Phát hiện năm 2022", "Detection in 2022"),
      body: [t("Đội ứng cứu phát hiện và ngăn một nỗ lực gây mất điện trước khi xảy ra hậu quả dự kiến.", "Responders detected and interrupted an attempt to cause an outage before its intended impact.")],
      changes: [t("~ Phát hiện năm 2022", "~ Detection in 2022")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Điều độ viên", "Operators") },
      highlighted: ["ops","town"], flows: [check, supply],
    },
    {
      id: 'latent', chapter: t("Sự cố", "Incident"),
      title: t("Rủi ro tiềm ẩn", "Latent risk"),
      body: [t("Trong tình huống giả định, quyền truy cập bất thường vẫn tồn tại dù điện ổn định. Nhật ký truy cập giúp phát hiện sớm.", "In this scenario, unusual access persists despite stable service. Access logs can provide early warning.")],
      changes: [t("~ Rủi ro tiềm ẩn", "~ Latent risk")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Điều độ viên", "Operators") },
      highlighted: ["ops","town"], flows: [risk, supply],
    },
    {
      id: 'boundary', chapter: t("Phòng vệ", "Defense"),
      title: t("Báo cáo một chiều", "One-way reports"),
      body: [t("Kênh một chiều cho phép xuất báo cáo sang văn phòng. Kênh này không nhận lệnh điều khiển theo chiều ngược lại.", "A one-way channel exports reports to the office. It cannot carry control commands in reverse.")],
      changes: [t("~ Báo cáo một chiều", "~ One-way reports")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Điều độ viên", "Operators") },
      highlighted: ["office","station","town"], flows: [report, control, supply],
    },
    {
      id: 'lifetime', chapter: t("Phòng vệ", "Defense"),
      title: t("Tuổi thọ hàng chục năm", "Decades in service"),
      body: [t("Thiết bị khó thay ngay cần được bảo vệ bằng giới hạn truy cập, giám sát và kế hoạch thay thế an toàn.", "Equipment that cannot be replaced immediately needs access restrictions, monitoring and a safe replacement plan.")],
      changes: [t("~ Tuổi thọ hàng chục năm", "~ Decades in service")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Điều độ viên", "Operators") },
      highlighted: ["ops","office","town"], flows: [check, report, supply],
    },
    {
      id: 'recap', chapter: t("Phòng vệ", "Defense"),
      title: t("Giữ khả năng phục hồi", "Preserving recovery"),
      body: [t("Phân vùng hạn chế đường truy cập. Diễn tập với đội tại chỗ giúp duy trì khả năng phục hồi khi mất liên lạc.", "Segmentation limits access paths. Rehearsals with field crews preserve recovery options when communications fail.")],
      changes: [t("~ Giữ khả năng phục hồi", "~ Preserving recovery")],
      metrics: { homesDark: t("Có điện", "Powered"), breakersBy: t("Điều độ viên", "Operators") },
      highlighted: ["office","station","town"], flows: [report, manual, supply],
    },
  ],
};
