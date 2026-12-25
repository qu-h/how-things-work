import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const message = { kind: 'send', route: ['staff', 'bank', 'peer'], caption: t('Chuyển chỉ thị thanh toán', 'Relay payment instruction') };
const suspect = { kind: 'risk', route: ['bank', 'peer'], caption: t('Lệnh chưa được phê duyệt', 'Unauthorized order') };
const exposure = { kind: 'risk', route: ['staff', 'bank'], caption: t('Rủi ro từ máy trạm', 'Workstation exposure') };
const cash = { kind: 'risk', route: ['bank', 'atm'], caption: t('Chi tiền trái phép', 'Unauthorized payouts') };
const copy = { kind: 'check', route: ['bank', 'logs'], caption: t('Lưu bản sao độc lập', 'Keep separate copy') };
const evidence = { kind: 'check', route: ['logs', 'review'], caption: t('Đối chiếu bằng chứng', 'Compare evidence') };
const hold = { kind: 'check', route: ['review', 'bank'], caption: t('Yêu cầu tạm dừng', 'Request a hold') };
const recall = { kind: 'check', route: ['peer', 'bank'], caption: t('Hoàn lại phần còn giữ được', 'Return available funds') };
const pin = { kind: 'check', route: ['atm', 'bank'], caption: t('Kiểm tra mã PIN được bảo vệ', 'Verify protected PIN') };
const screen = { kind: 'check', route: ['bank', 'review'], caption: t('Chuyển lệnh bất thường để xét duyệt', 'Refer anomaly for review') };

export const scene: SceneLesson = {
  id: 'bank-heists',
  entities: [
    { id: 'staff', kind: 'client', x: 90, y: 65, label: t('Nhân viên', 'Staff') },
    { id: 'bank', kind: 'bank', x: 345, y: 65, label: t('Ngân hàng', 'Bank') },
    { id: 'peer', kind: 'bank', x: 610, y: 65, label: t('Bên nhận', 'Recipient bank') },
    { id: 'logs', kind: 'generic', x: 90, y: 250, label: t('Kho nhật ký', 'Log archive') },
    { id: 'review', kind: 'generic', x: 345, y: 250, label: t('Đối soát', 'Review') },
    { id: 'atm', kind: 'generic', x: 610, y: 250, label: t('Máy ATM', 'ATM') },
  ],
  links: [['bank', 'staff'], ['bank', 'peer'], ['atm', 'bank'], ['bank', 'logs'], ['logs', 'review'], ['bank', 'review']],
  legend: { send: t('Trao đổi', 'Exchange'), risk: t('Rủi ro', 'Risk'), check: t('Kiểm soát', 'Control') },
  metrics: [
    { id: 'ordered', label: t('Lệnh trong vụ việc', 'Incident instructions'), direction: 'neutral' },
    { id: 'lostFor', label: t('Thiệt hại hoặc thu hồi', 'Loss or recovery'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'message', chapter: t('Nguồn lệnh', 'Message origin'),
      title: t('Tiền đi theo lệnh nào?', 'What moves the money?'),
      body: [t('Ngân hàng gửi chỉ thị thanh toán qua mạng nhắn tin SWIFT. Bên nhận xử lý chỉ thị theo thỏa thuận giữa các ngân hàng. Thông điệp và việc ghi sổ là hai sự kiện riêng.', 'A bank sends a payment instruction over the SWIFT messaging network. The recipient acts under banking arrangements. Messaging and posting ledger entries are separate events.')],
      changes: [t('~ Lần theo chỉ thị từ nhân viên đến bên nhận.', '~ Trace the instruction from staff to the recipient.')],
      metrics: { ordered: t('—', '—'), lostFor: t('—', '—') },
      highlighted: ['peer'], flows: [message],
    },
    {
      id: 'origin', chapter: t('Nguồn lệnh', 'Message origin'),
      title: t('Đúng nơi gửi, sai ý định', 'Right sender, wrong intent'),
      body: [t('Một thông điệp xuất phát từ hệ thống thật vẫn có thể thiếu phê duyệt hợp lệ. Cần đối chiếu người nhận và số tiền với yêu cầu gốc.', 'A message from a genuine system can still lack proper approval. Compare the payee and amount with the original request.')],
      changes: [t('~ Tìm đoạn đường giống bước đầu dù lệnh sai.', '~ Spot the path shared with a legitimate order.')],
      metrics: { ordered: t('—', '—'), lostFor: t('—', '—') },
      highlighted: ['peer'], flows: [suspect],
    },
    {
      id: 'mail', chapter: t('Nguồn lệnh', 'Message origin'),
      title: t('Thư đến máy trạm', 'Mail at the workstation'),
      body: [t('Trong chiến dịch Carbanak, thư có tệp đính kèm độc hại gây rủi ro cho máy nhân viên. Tách mạng văn phòng khỏi hệ thống thanh toán giúp hạn chế ảnh hưởng.', 'In the Carbanak campaign malicious attachments put staff workstations at risk. Separating office networks from payment systems limits exposure.')],
      changes: [t('~ Chọn ranh giới cần tách khỏi mạng văn phòng.', '~ Identify the boundary to isolate from office traffic.')],
      metrics: { ordered: t('—', '—'), lostFor: t('—', '—') },
      highlighted: ['bank'], flows: [exposure],
    },
    {
      id: 'carbanak', chapter: t('Phạm vi sự cố', 'Incident scope'),
      title: t('Hai đường thất thoát', 'Two loss channels'),
      body: [t('Carbanak liên quan đến cả chuyển khoản và ATM chi tiền theo lịch trái phép. Con số hơn 1 tỷ euro trong nguồn là ước tính cho cả chiến dịch.', 'Carbanak involved transfers and unauthorized scheduled ATM payouts. The source estimates over €1 billion in losses across the campaign.')],
      changes: [t('~ Đếm các đích nhận lệnh và đọc phạm vi thiệt hại.', '~ Count destinations and check the scope of losses.')],
      metrics: { ordered: t('ATM và chuyển khoản', 'ATMs and transfers'), lostFor: t('Mất hơn 1 tỷ euro', 'Over €1bn lost') },
      highlighted: ['peer'], flows: [cash, suspect],
    },
    {
      id: 'spain', chapter: t('Phạm vi sự cố', 'Incident scope'),
      title: t('Điều tra xuyên biên giới', 'Across borders'),
      body: [t('Vụ bắt giữ tại Tây Ban Nha diễn ra sau nhiều năm phối hợp quốc tế. Nhật ký có mốc thời gian giúp các bên ghép sự kiện từ nhiều nơi.', 'An arrest in Spain followed years of international cooperation. Timestamped records help investigators connect events across locations.')],
      changes: [t('~ Tìm bản ghi có thể chia sẻ khi điều tra.', '~ Locate evidence for investigators.')],
      metrics: { ordered: t('ATM và chuyển khoản', 'ATMs and transfers'), lostFor: t('Mất hơn 1 tỷ euro', 'Over €1bn lost') },
      highlighted: ['review'], flows: [copy, evidence],
    },
    {
      id: 'valletta', chapter: t('Phạm vi sự cố', 'Incident scope'),
      title: t('Mười một lệnh lạ', 'Eleven unusual orders'),
      body: [t('Ngày 13 tháng 2 năm 2019, Bank of Valletta ở Malta phát hiện 11 lệnh quốc tế bất hợp lệ trị giá khoảng 13 triệu euro. Tổng giá trị lệnh chưa cho biết số mất cuối cùng.', 'On 13 February 2019 Malta’s Bank of Valletta identified eleven unauthorized international orders worth about €13 million. Their face value did not establish the final loss.')],
      changes: [t('~ Ghi riêng giá trị lệnh và số tiền đã mất.', '~ Record order value and known loss separately.')],
      metrics: { ordered: t('Lệnh giả 13 triệu euro', '€13m in false orders'), lostFor: t('Chưa rõ', 'Unknown') },
      highlighted: ['review'], flows: [suspect, screen],
    },
    {
      id: 'contain', chapter: t('Phản ứng', 'Response'),
      title: t('Dừng để đối soát', 'A pause to reconcile'),
      body: [t('Ngân hàng tạm ngừng dịch vụ sau khi đối soát phát hiện chênh lệch. Theo tường thuật sau đó, khoảng 10 triệu euro đã được thu hồi. Việc dừng cũng ảnh hưởng khách hàng hợp lệ.', 'The bank suspended services after reconciliation exposed a mismatch. Later reports put recovery near €10 million. The suspension affected legitimate customers too.')],
      changes: [t('~ So sánh số thu hồi với giá trị 11 lệnh.', '~ Compare recovery with the eleven orders.')],
      metrics: { ordered: t('Lệnh giả 13 triệu euro', '€13m in false orders'), lostFor: t('Thu hồi khoảng 10 triệu euro', 'About €10m recovered') },
      highlighted: ['bank'], flows: [hold, recall],
    },
    {
      id: 'worldpay', chapter: t('Phản ứng', 'Response'),
      title: t('Chưa đầy mười hai giờ', 'Under twelve hours'),
      body: [t('Vụ RBS WorldPay năm 2008 liên quan tới hạn mức bị thay đổi trái phép. Hơn 9 triệu USD được rút tại hơn 2.100 ATM trong chưa đầy 12 giờ. Giám sát từng máy riêng lẻ dễ bỏ sót quy mô này.', 'The 2008 RBS WorldPay incident involved unauthorized limit changes. Over $9 million was withdrawn across more than 2,100 ATMs in under twelve hours. Local monitoring alone can miss that scale.')],
      changes: [t('~ Kiểm tra đơn vị tiền trước khi so với Malta.', '~ Check the currency before comparing with Malta.')],
      metrics: { ordered: t('Hơn 2.100 ATM', 'Over 2,100 ATMs'), lostFor: t('Mất hơn 9 triệu USD', 'Over $9m lost') },
      highlighted: ['atm'], flows: [cash],
    },
    {
      id: 'archive', chapter: t('Phản ứng', 'Response'),
      title: t('Bản ghi còn lại', 'Surviving records'),
      body: [t('Nếu nhật ký cục bộ bị xóa, bản sao đã chuyển sang kho chỉ cho ghi thêm vẫn còn. Kho cần quyền quản trị riêng để cùng một tài khoản không thể sửa cả hai nơi.', 'If local logs disappear, previously forwarded entries survive in an append-only archive. Separate administration prevents one account from altering both stores.')],
      changes: [t('~ Lần theo bản sao từ ngân hàng tới người đối soát.', '~ Trace the copy from the bank to review.')],
      metrics: { ordered: t('Hơn 2.100 ATM', 'Over 2,100 ATMs'), lostFor: t('Mất hơn 9 triệu USD', 'Over $9m lost') },
      highlighted: ['review'], flows: [copy, evidence],
    },
    {
      id: 'controls', chapter: t('Phòng vệ', 'Safeguards'),
      title: t('Chặn trước khi gửi', 'Review before release'),
      body: [t('Chương trình bảo mật khách hàng của SWIFT nhấn mạnh tách vùng, xác thực nhiều yếu tố và giới hạn đặc quyền. Ngân hàng có thể giữ lệnh đến người nhận mới để người thứ hai kiểm tra.', 'SWIFT’s Customer Security Programme emphasizes isolation, multifactor authentication and restricted privileges. A bank can hold a new-payee order for a second reviewer.')],
      changes: [t('~ Tìm điểm có thể giữ lệnh trước khi rời ngân hàng.', '~ Find where an order can be held before dispatch.')],
      metrics: { ordered: t('—', '—'), lostFor: t('—', '—') },
      highlighted: ['bank'], flows: [screen, hold],
    },
    {
      id: 'pin', chapter: t('Phòng vệ', 'Safeguards'),
      title: t('Phạm vi của mã PIN', 'What a PIN protects'),
      body: [t('Trong nhánh này, bàn phím bảo vệ mã PIN ngay khi nhập và mô-đun bảo mật phần cứng tại ngân hàng kiểm tra mã. Thay đổi hạn mức vẫn cần quyền và kiểm tra riêng.', 'In this branch the keypad protects the PIN at entry and a bank hardware security module verifies it. Changing withdrawal limits still requires separate permissions and checks.')],
      changes: [t('~ Phân biệt kiểm tra người rút với duyệt hạn mức.', '~ Separate cardholder verification from limit approval.')],
      metrics: { ordered: t('—', '—'), lostFor: t('—', '—') },
      highlighted: ['review'], flows: [pin, screen],
    },
    {
      id: 'recap', chapter: t('Phòng vệ', 'Safeguards'),
      title: t('Ba câu hỏi khi duyệt', 'Three review questions'),
      body: [t('Ai có quyền ra lệnh? Lệnh có phù hợp với hồ sơ không? Nếu phát hiện sai, còn bằng chứng nào? Phân quyền, đối soát và nhật ký độc lập lần lượt giúp trả lời.', 'Who may issue the order? Does it match the records? What evidence survives a discrepancy? Access controls, reconciliation and independent logs address these questions in turn.')],
      changes: [t('~ Ghép ba câu hỏi với ba biện pháp kiểm soát.', '~ Pair each question with a control.')],
      metrics: { ordered: t('—', '—'), lostFor: t('—', '—') },
      highlighted: ['bank'], flows: [screen, copy, evidence, hold],
    },
  ],
};
