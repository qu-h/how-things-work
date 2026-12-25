import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const run: SceneFlow = { route: ["plc","rotor"], kind: "normal", caption: t("Điều khiển ổn định", "Steady control") };
const show: SceneFlow = { route: ["plc","display"], kind: "normal", caption: t("Dữ liệu vận hành", "Process readings") };
const transfer: SceneFlow = { route: ["media","pc"], kind: "risk", caption: t("Dữ liệu từ bên ngoài", "External data") };
const trust: SceneFlow = { route: ["pc","plc"], kind: "risk", caption: t("Kênh kỹ thuật cần kiểm tra", "Engineering channel under review") };
const stress: SceneFlow = { route: ["plc","rotor"], kind: "risk", caption: t("Tải cơ học bất thường", "Abnormal mechanical load") };
const fake: SceneFlow = { route: ["plc","display"], kind: "risk", caption: t("Dữ liệu cũ", "Old readings") };
const verify: SceneFlow = { route: ["rotor","sensor"], kind: "guard", caption: t("Kiểm chứng riêng", "Independent measurement") };

export const scene: SceneLesson = {
  id: 'stuxnet',
  entities: [
    { id: 'media', kind: 'generic', label: t("Thiết bị USB", "USB drive"), x: 90, y: 70 },
    { id: 'pc', kind: 'generic', label: t("Máy kỹ thuật", "Workstation"), x: 350, y: 70 },
    { id: 'display', kind: 'generic', label: t("Màn hình", "Display"), x: 610, y: 70 },
    { id: 'plc', kind: 'generic', label: t("Bộ điều khiển", "Controller"), x: 350, y: 245 },
    { id: 'rotor', kind: 'generic', label: t("Máy ly tâm", "Centrifuge"), x: 610, y: 245 },
    { id: 'sensor', kind: 'generic', label: t("Đo riêng", "Separate meter"), x: 640, y: 160 },
  ],
  links: [["plc","rotor"],["plc","display"],["media","pc"],["pc","plc"],["rotor","sensor"]],
  legend: { normal: t('Hoạt động', 'Operation'), risk: t('Rủi ro', 'Risk'), guard: t('Bảo vệ', 'Protection') },
  metrics: [
    { id: 'rotorSpeed', label: t("Tốc độ rôto", "Rotor speed"), direction: 'neutral' },
    { id: 'screenShows', label: t("Màn hình", "Display"), direction: 'neutral' },
  ],
  steps: [
    {
      removed: ['sensor'],
      id: 'baseline', chapter: t("Bối cảnh", "Context"),
      title: t("Trạng thái chuẩn", "Baseline"),
      body: [t("Bộ điều khiển duy trì chuyển động của máy ly tâm. Khi hệ thống hoạt động đúng, màn hình phản ánh tốc độ thực.", "The controller maintains centrifuge rotation. In normal operation the display reflects actual speed.")],
      changes: [t("~ Trạng thái chuẩn", "~ Baseline")],
      metrics: { rotorSpeed: t("Bình thường", "Normal"), screenShows: t("Bình thường", "Normal") },
      highlighted: ["rotor","display"], flows: [run, show],
    },
    {
      id: 'gap', chapter: t("Bối cảnh", "Context"),
      title: t("Mạng cách ly", "Isolated network"),
      body: [t("Mạng điều khiển tại cơ sở Natanz không cần kết nối Internet trực tiếp. Công việc bảo trì vẫn đòi hỏi trao đổi dữ liệu.", "The control network at Natanz needed no direct internet connection. Maintenance still required data transfers.")],
      changes: [t("~ Mạng cách ly", "~ Isolated network")],
      metrics: { rotorSpeed: t("Bình thường", "Normal"), screenShows: t("Bình thường", "Normal") },
      highlighted: ["rotor","display"], flows: [run, show],
    },
    {
      id: 'media', chapter: t("Sự cố", "Incident"),
      title: t("Rủi ro từ USB", "Removable media risk"),
      body: [t("Stuxnet có thể lan qua thiết bị USB. Đây là một đường truyền khả dĩ, chưa xác định được chính xác lần xâm nhập đầu tiên.", "Stuxnet could spread via USB drives. This illustrates a possible route, while the initial entry remains uncertain.")],
      changes: [t("~ Rủi ro từ USB", "~ Removable media risk")],
      metrics: { rotorSpeed: t("Bình thường", "Normal"), screenShows: t("Bình thường", "Normal") },
      highlighted: ["pc","rotor"], flows: [transfer, run],
    },
    {
      id: 'signature', chapter: t("Sự cố", "Incident"),
      title: t("Chữ ký và lòng tin", "Signatures and trust"),
      body: [t("Một số thành phần mang chữ ký tạo bằng khóa bị đánh cắp. Chữ ký hợp lệ vẫn cần đi kèm kiểm tra nguồn và hành vi.", "Some components were signed with stolen keys. A valid signature still calls for provenance and behavior checks.")],
      changes: [t("~ Chữ ký và lòng tin", "~ Signatures and trust")],
      metrics: { rotorSpeed: t("Bình thường", "Normal"), screenShows: t("Bình thường", "Normal") },
      highlighted: ["pc","plc"], flows: [transfer, trust],
    },
    {
      id: 'scope', chapter: t("Sự cố", "Incident"),
      title: t("Tác động có chọn lọc", "Selective impact"),
      body: [t("Nhiều máy tính nhiễm Stuxnet nhưng tác động vật lý phụ thuộc vào cấu hình công nghiệp cụ thể.", "Many computers carried Stuxnet, but physical effects depended on a particular industrial configuration.")],
      changes: [t("~ Tác động có chọn lọc", "~ Selective impact")],
      metrics: { rotorSpeed: t("Bình thường", "Normal"), screenShows: t("Bình thường", "Normal") },
      highlighted: ["plc","rotor"], flows: [trust, run],
    },
    {
      id: 'observe', chapter: t("Sự cố", "Incident"),
      title: t("Khoảng lặng", "Quiet period"),
      body: [t("Dữ liệu khi vận hành bình thường có thể trở thành bản ghi gây hiểu nhầm nếu được hiển thị lại về sau.", "Readings from routine operation can become misleading if presented again later.")],
      changes: [t("~ Khoảng lặng", "~ Quiet period")],
      metrics: { rotorSpeed: t("Bình thường", "Normal"), screenShows: t("Bình thường", "Normal") },
      highlighted: ["rotor","display"], flows: [run, show],
    },
    {
      id: 'high', chapter: t("Sự cố", "Incident"),
      title: t("Tốc độ tăng", "Speed rises"),
      body: [t("Trong cảnh minh họa, tốc độ thực tăng ngoài mức bình thường trong khi màn hình vẫn báo ổn định. Tải cơ học thay đổi.", "In the illustration, actual speed rises above normal while the display remains steady. Mechanical load changes.")],
      changes: [t("~ Tốc độ tăng", "~ Speed rises")],
      metrics: { rotorSpeed: t("Cao bất thường", "Unusually high"), screenShows: t("Bình thường", "Normal") },
      highlighted: ["rotor","display"], flows: [stress, fake],
    },
    {
      id: 'drop', chapter: t("Sự cố", "Incident"),
      title: t("Tốc độ giảm", "Speed drops"),
      body: [t("Tốc độ giảm rồi trở lại mức cũ. Việc chỉ xem giá trị cuối có thể che khuất một giai đoạn chịu tải bất thường.", "Speed falls and then recovers. Looking only at the final reading can hide a period of unusual stress.")],
      changes: [t("~ Tốc độ giảm", "~ Speed drops")],
      metrics: { rotorSpeed: t("Giảm rồi phục hồi", "Drops then recovers"), screenShows: t("Bình thường", "Normal") },
      highlighted: ["rotor","display"], flows: [stress, fake],
    },
    {
      id: 'replay', chapter: t("Sự cố", "Incident"),
      title: t("Bản ghi thay cho số đo mới", "Recorded readings"),
      body: [t("Màn hình nhận giá trị cũ qua kênh đã mất độ tin cậy. Con số hợp lý vẫn có thể mô tả sai thời điểm.", "The display receives old values through an untrusted channel. A plausible reading can describe the wrong moment.")],
      changes: [t("~ Bản ghi thay cho số đo mới", "~ Recorded readings")],
      metrics: { rotorSpeed: t("Cao bất thường", "Unusually high"), screenShows: t("Bản ghi bình thường", "Normal recording") },
      highlighted: ["display","rotor"], flows: [fake, stress],
    },
    {
      id: 'wear', chapter: t("Phòng vệ", "Defense"),
      title: t("Hao mòn tích lũy", "Cumulative wear"),
      body: [t("Biến động lặp lại có thể làm hỏng thiết bị. Việc tốc độ trở về mức bình thường không xóa được hao mòn đã xảy ra.", "Repeated fluctuations can damage machinery. Returning to normal speed cannot reverse accumulated wear.")],
      changes: [t("~ Hao mòn tích lũy", "~ Cumulative wear")],
      metrics: { rotorSpeed: t("Giảm rồi phục hồi", "Drops then recovers"), screenShows: t("Bản ghi bình thường", "Normal recording") },
      highlighted: ["rotor","display"], flows: [stress, fake],
    },
    {
      id: 'independent', chapter: t("Phòng vệ", "Defense"),
      added: ['sensor'],
      title: t("Phép đo độc lập", "Independent measurement"),
      body: [t("Trong phương án phòng vệ, một thiết bị đo riêng quan sát máy mà không dựa vào bộ điều khiển đang được kiểm tra.", "In the defensive scenario, a separate meter observes the machine independently of the controller under review.")],
      changes: [t("~ Phép đo độc lập", "~ Independent measurement")],
      metrics: { rotorSpeed: t("Bình thường", "Normal"), screenShows: t("Đã đối chiếu", "Cross-checked") },
      highlighted: ["rotor","display","sensor"], flows: [run, show, verify],
    },
    {
      id: 'recap', chapter: t("Phòng vệ", "Defense"),
      title: t("Kiểm tra chéo", "Cross-checks"),
      body: [t("Kiểm soát thiết bị mang vào, rà soát thay đổi và đối chiếu phép đo giúp phát hiện sai lệch ở các lớp khác nhau.", "Media controls, change reviews and independent readings help detect problems at different layers.")],
      changes: [t("~ Kiểm tra chéo", "~ Cross-checks")],
      metrics: { rotorSpeed: t("Bình thường", "Normal"), screenShows: t("Đã đối chiếu", "Cross-checked") },
      highlighted: ["sensor","display"], flows: [verify, show],
    },
  ],
};
