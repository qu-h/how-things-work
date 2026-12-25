import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: 'smart-contracts',
  entities: [
    { id: 'user', kind: 'generic', label: t('Người dùng', 'User'), x: 90, y: 65 },
    { id: 'loan', kind: 'generic', label: t('Bên cho vay', 'Lender'), x: 90, y: 245 },
    { id: 'fund', kind: 'generic', label: t('Hợp đồng', 'Contract'), x: 330, y: 150 },
    { id: 'book', kind: 'generic', label: t('Sổ nội bộ', 'Ledger'), x: 610, y: 55 },
    { id: 'price', kind: 'generic', label: t('Nguồn giá', 'Oracle'), x: 610, y: 155 },
    { id: 'bridge', kind: 'generic', label: t('Cầu nối', 'Bridge'), x: 330, y: 275 },
    { id: 'remote', kind: 'generic', label: t('Chuỗi đích', 'Target chain'), x: 610, y: 275 },
  ],
  links: [['user', 'fund'], ['loan', 'fund'], ['fund', 'book'], ['fund', 'price'], ['fund', 'bridge'], ['bridge', 'remote']],
  legend: { trace: t('Luồng xử lý', 'Processing'), risk: t('Rủi ro', 'Risk'), check: t('Kiểm tra', 'Check') },
  metrics: [
    { id: 'contractHolds', label: t('Tài sản trong ví dụ', 'Example assets'), direction: 'neutral' },
    { id: 'stolen', label: t('Thiệt hại hoặc rủi ro', 'Loss or exposure'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'code', chapter: t('Quỹ và sổ cái', 'Fund accounting'),
      title: t('Quỹ do mã quản lý', 'A fund governed by code'),
      body: [t('Một người gửi ETH vào quỹ. Hợp đồng thông minh là chương trình lưu trên chuỗi. Các nút thực thi cùng quy tắc để xác định trạng thái mới.', 'A user deposits ETH. A smart contract is a program stored on the chain. Execution nodes apply the same rules to compute its new state.')],
      changes: [t('~ Ghi nhận khoản gửi', '~ Record a deposit')],
      metrics: { contractHolds: t('100 ETH', '100 ETH'), stolen: null },
      visible: ['user', 'fund', 'book'], highlighted: ['book'],
      flows: [
        { route: ['user', 'fund', 'book'], kind: 'trace', caption: t('Ghi nhận khoản gửi', 'Record a deposit') },
      ],
    },
    {
      id: 'dao', chapter: t('Quỹ và sổ cái', 'Fund accounting'),
      title: t('Quỹ The DAO', 'The DAO fund'),
      body: [t('Năm 2016, nhà đầu tư góp khoảng 12 triệu ETH và biểu quyết cách sử dụng quỹ. Hãy phân biệt tài sản chung với quyền rút của từng thành viên.', 'In 2016 investors contributed about 12 million ETH and voted on spending. Distinguish pooled assets from each member’s withdrawal rights.')],
      changes: [t('~ Góp vốn chung', '~ Pool contributions')],
      metrics: { contractHolds: t('≈ 12 triệu ETH', '≈ 12 million ETH'), stolen: null },
      visible: ['user', 'fund'], highlighted: ['fund'],
      flows: [
        { route: ['user', 'fund'], kind: 'trace', caption: t('Góp vốn chung', 'Pool contributions') },
      ],
    },
    {
      id: 'stale', chapter: t('Quỹ và sổ cái', 'Fund accounting'),
      title: t('Sổ cập nhật muộn', 'A stale ledger'),
      body: [t('Trở lại quỹ mẫu 100 ETH. Nếu chuyển quyền điều khiển ra ngoài trước khi ghi sổ, một lần gọi lồng có thể đọc quyền rút cũ. Quỹ trả tổng cộng 10 ETH cho quyền rút 1 ETH.', 'Return to the 100 ETH example. Passing control outside before updating the ledger lets a nested call see an old entitlement. The fund pays 10 ETH against a claim of 1 ETH.')],
      changes: [t('~ Quyền rút chưa được xóa', '~ Claim still recorded')],
      metrics: { contractHolds: t('90 ETH', '90 ETH'), stolen: t('9 ETH', '9 ETH') },
      visible: ['fund', 'user', 'book'], highlighted: ['user'],
      flows: [
        { route: ['fund', 'user'], kind: 'risk', caption: t('Quyền rút chưa được xóa', 'Claim still recorded') },
        { route: ['fund', 'book'], kind: 'risk', caption: t('Quyền rút chưa được xóa', 'Claim still recorded') },
      ],
    },
    {
      id: 'incident', chapter: t('Quỹ và sổ cái', 'Fund accounting'),
      title: t('Sự cố ngày 17 tháng 6', 'The June 17 incident'),
      body: [t('Năm 2016, lỗi gọi lại trong cơ chế tách quỹ của The DAO khiến khoảng 3,6 triệu ETH chuyển sang quỹ con. Con số còn lại là ước tính từ tổng ban đầu.', 'In 2016 reentrancy in The DAO’s split mechanism diverted about 3.6 million ETH to a child fund. The remainder is estimated from the initial total.')],
      changes: [t('~ Tài sản chuyển khỏi quỹ', '~ Assets diverted')],
      metrics: { contractHolds: t('≈ 8,4 triệu ETH', '≈ 8.4 million ETH'), stolen: t('≈ 3,6 triệu ETH', '≈ 3.6 million ETH') },
      visible: ['fund', 'user'], highlighted: ['user'],
      flows: [
        { route: ['fund', 'user'], kind: 'risk', caption: t('Tài sản chuyển khỏi quỹ', 'Assets diverted') },
      ],
    },
    {
      id: 'effects', chapter: t('Quỹ và sổ cái', 'Fund accounting'),
      title: t('Ghi sổ trước khi trả', 'Update before paying'),
      body: [t('Đặt lại quỹ mẫu. Kiểm tra quyền rút, ghi số dư mới bằng 0 rồi mới chuyển 1 ETH. Lần gọi lồng thấy quyền rút đã hết. Nếu chuyển thất bại, cần hoàn tác thay đổi.', 'Reset the example. Check the claim, record a zero balance, then transfer 1 ETH. A nested call sees no remaining entitlement. Revert the update if payment fails.')],
      changes: [t('~ Chỉ trả phần được hưởng', '~ Pay only the entitlement')],
      metrics: { contractHolds: t('99 ETH', '99 ETH'), stolen: t('0 ETH', '0 ETH') },
      visible: ['book', 'fund', 'user'], highlighted: ['user'],
      flows: [
        { route: ['book', 'fund', 'user'], kind: 'check', caption: t('Chỉ trả phần được hưởng', 'Pay only the entitlement') },
      ],
    },
    {
      id: 'fork', chapter: t('Quỹ và sổ cái', 'Fund accounting'),
      title: t('Thay đổi quy tắc mạng', 'A network rule change'),
      body: [t('Tháng 7 năm 2016, một nhánh Ethereum áp dụng quy tắc chuyển tài sản The DAO sang hợp đồng hoàn trả. Nhánh tiếp tục quy tắc cũ trở thành Ethereum Classic.', 'In July 2016 one Ethereum branch moved DAO assets into a refund contract by a rule change. The branch retaining the old rules became Ethereum Classic.')],
      changes: [t('~ Mở đường hoàn trả', '~ Enable refunds')],
      metrics: { contractHolds: t('≈ 12 triệu ETH chờ hoàn', '≈ 12 million ETH for refunds'), stolen: t('Có cơ chế hoàn trả', 'Recovery available') },
      visible: ['book', 'fund', 'user'], highlighted: ['user'],
      flows: [
        { route: ['book', 'fund', 'user'], kind: 'trace', caption: t('Mở đường hoàn trả', 'Enable refunds') },
      ],
    },
    {
      id: 'flash', chapter: t('Phòng vệ DeFi', 'DeFi safeguards'),
      title: t('Khoản vay trong một giao dịch', 'A single-transaction loan'),
      body: [t('Bên cho vay yêu cầu nhận lại 10 triệu USD cùng phí trước khi giao dịch kết thúc. Nếu điều kiện cuối không đạt, giao dịch bị hoàn tác. Phí thực thi vẫn có thể phát sinh.', 'The lender requires its 10 million USD plus a fee back before the transaction ends. A failed final check reverts the transaction. Execution fees can still apply.')],
      changes: [t('~ Kiểm tra hoàn trả', '~ Verify repayment')],
      metrics: { contractHolds: t('10 triệu USD + phí', '10 million USD + fee'), stolen: t('0 USD', '0 USD') },
      visible: ['loan', 'fund'], highlighted: ['fund'],
      flows: [
        { route: ['loan', 'fund'], kind: 'check', caption: t('Kiểm tra hoàn trả', 'Verify repayment') },
        { route: ['fund', 'loan'], kind: 'check', caption: t('Kiểm tra hoàn trả', 'Verify repayment') },
      ],
    },
    {
      id: 'coverage', chapter: t('Phòng vệ DeFi', 'DeFi safeguards'),
      title: t('Một đường cập nhật bị bỏ sót', 'One unchecked update'),
      body: [t('Trong sự cố Euler năm 2023, một thay đổi trạng thái thiếu kiểm tra khả năng bảo đảm khoản vay. Khoảng 197 triệu USD bị chuyển đi rồi được hoàn lại. Cần kiểm tra sau mọi thay đổi liên quan.', 'In the 2023 Euler incident one state change lacked a solvency check. About 197 million USD left and was later returned. Check coverage after every relevant change.')],
      changes: [t('~ Thiếu kiểm tra bảo đảm', '~ Coverage check missing')],
      metrics: { contractHolds: t('Giảm khoảng 197 triệu USD', 'Down about 197 million USD'), stolen: t('Đã hoàn lại', 'Returned') },
      visible: ['loan', 'fund', 'book'], highlighted: ['book'],
      flows: [
        { route: ['loan', 'fund', 'book'], kind: 'risk', caption: t('Thiếu kiểm tra bảo đảm', 'Coverage check missing') },
      ],
    },
    {
      id: 'oracle', chapter: t('Phòng vệ DeFi', 'DeFi safeguards'),
      title: t('Giá đến từ đâu?', 'Where does price come from?'),
      body: [t('Một thị trường ít giao dịch có thể báo giá tăng gấp đôi dù khó bán hết ở giá đó. Sự cố Mango cho thấy rủi ro định giá. So sánh nhiều nguồn và kiểm tra độ mới của giá.', 'A thin market can quote twice the price even when selling the entire position at that price is unlikely. Mango illustrates valuation risk. Compare sources and check freshness.')],
      changes: [t('~ Giá tham chiếu thiếu tin cậy', '~ Unreliable reference price')],
      metrics: { contractHolds: t('Giảm khoảng 110 triệu USD', 'Down about 110 million USD'), stolen: t('≈ 110 triệu USD', '≈ 110 million USD') },
      visible: ['price', 'fund', 'loan'], highlighted: ['loan'],
      flows: [
        { route: ['price', 'fund', 'loan'], kind: 'risk', caption: t('Giá tham chiếu thiếu tin cậy', 'Unreliable reference price') },
      ],
    },
    {
      id: 'bridge', chapter: t('Phòng vệ DeFi', 'DeFi safeguards'),
      title: t('Tài sản bảo chứng ở đâu?', 'Where is the backing?'),
      body: [t('Cầu nối cần xác minh bằng chứng khóa tài sản trước khi phát hành bản đại diện trên chuỗi đích. Trong sự cố Wormhole, 120.000 đơn vị ETH đại diện được tạo mà thiếu bảo chứng tương ứng.', 'A bridge must verify evidence of locked assets before issuing tokens on another chain. In the Wormhole incident 120,000 wrapped ETH were issued without matching backing.')],
      changes: [t('~ Thiếu bảo chứng', '~ Missing backing')],
      metrics: { contractHolds: t('120.000 wETH', '120,000 wETH'), stolen: t('Trên 320 triệu USD khi đó', 'Over 320 million USD at the time') },
      visible: ['fund', 'bridge', 'remote'], highlighted: ['remote'],
      flows: [
        { route: ['fund', 'bridge', 'remote'], kind: 'risk', caption: t('Thiếu bảo chứng', 'Missing backing') },
      ],
    },
    {
      id: 'limits', chapter: t('Phòng vệ DeFi', 'DeFi safeguards'),
      title: t('Giới hạn dòng tiền ra', 'Limit outflows'),
      body: [t('Quỹ mẫu giữ 320 triệu USD. Nếu mọi đường rút cùng chịu hạn mức 10 triệu USD mỗi ngày, số tiền có thể rời quỹ trong kỳ đó bị giới hạn. Trì hoãn thay đổi 48 giờ cho phép rà soát.', 'A sample fund holds 320 million USD. A shared daily limit across all withdrawal paths caps that day’s outflow at 10 million USD. A 48-hour delay allows review of changes.')],
      changes: [t('~ Áp dụng hạn mức chung', '~ Enforce shared limit')],
      metrics: { contractHolds: t('320 triệu USD', '320 million USD'), stolen: t('Tối đa 10 triệu USD mỗi ngày', 'At most 10 million USD per day') },
      visible: ['book', 'fund', 'user'], highlighted: ['user'],
      flows: [
        { route: ['book', 'fund', 'user'], kind: 'check', caption: t('Áp dụng hạn mức chung', 'Enforce shared limit') },
      ],
    },
    {
      id: 'review', chapter: t('Phòng vệ DeFi', 'DeFi safeguards'),
      title: t('Kiểm tra trước khi tin', 'Check before relying'),
      body: [t('Quay về quỹ 100 ETH trước khi rút. Đối chiếu quyền rút với sổ, xác minh dữ liệu bên ngoài và giới hạn dòng tiền. Kiểm toán giúp phát hiện sai sót nhưng vẫn cần theo dõi sau triển khai.', 'Return to 100 ETH before withdrawal. Reconcile claims, verify external data and limit outflows. Audits can catch mistakes, and monitoring remains necessary after deployment.')],
      changes: [t('~ Rà soát nhiều lớp', '~ Review multiple safeguards')],
      metrics: { contractHolds: t('100 ETH', '100 ETH'), stolen: t('0 ETH', '0 ETH') },
      visible: ['price', 'fund', 'book'], highlighted: ['book'],
      flows: [
        { route: ['price', 'fund', 'book'], kind: 'check', caption: t('Rà soát nhiều lớp', 'Review multiple safeguards') },
      ],
    },
  ],
};
