import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

export const scene: SceneLesson = {
  id: 'bitcoin-transaction',
  entities: [
    { id: 'small', kind: 'generic', label: t('0,3 BTC', '0.3 BTC'), x: 90, y: 65 },
    { id: 'large', kind: 'generic', label: t('0,5 BTC', '0.5 BTC'), x: 90, y: 245 },
    { id: 'tx', kind: 'generic', label: t('Giao dịch', 'Transaction'), x: 330, y: 150 },
    { id: 'bob', kind: 'generic', label: t('Bob', 'Bob'), x: 610, y: 55 },
    { id: 'change', kind: 'generic', label: t('Tiền thừa', 'Change'), x: 610, y: 155 },
    { id: 'pool', kind: 'generic', label: t('Hàng đợi', 'Mempool'), x: 330, y: 275 },
    { id: 'block', kind: 'generic', label: t('Khối', 'Block'), x: 610, y: 275 },
  ],
  links: [['small', 'tx'], ['large', 'tx'], ['tx', 'bob'], ['tx', 'change'], ['tx', 'pool'], ['pool', 'block']],
  legend: { trace: t('Luồng xử lý', 'Processing'), risk: t('Rủi ro', 'Risk'), check: t('Kiểm tra', 'Check') },
  metrics: [
    { id: 'fee', label: t('Phí giao dịch', 'Transaction fee'), direction: 'neutral' },
    { id: 'confirms', label: t('Số xác nhận', 'Confirmations'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'coins', chapter: t('Lập giao dịch', 'Construction'),
      title: t('Hai khoản tiền trong ví', 'Two coins in the wallet'),
      body: [t('Ví Alice cộng hai đầu ra chưa tiêu (UTXO) từ các lần nhận trước. Tổng 0,8 BTC là phép tính của ví.', 'Alice’s wallet adds two unspent transaction outputs (UTXOs) from earlier payments. The wallet computes the 0.8 BTC total.')],
      changes: [t('~ Nhận diện đầu ra', '~ Identify outputs')],
      metrics: { fee: null, confirms: null },
      visible: ['small', 'tx', 'large'], highlighted: ['tx'],
      flows: [
        { route: ['small', 'tx'], kind: 'check', caption: t('Nhận diện đầu ra', 'Identify outputs') },
        { route: ['large', 'tx'], kind: 'check', caption: t('Nhận diện đầu ra', 'Identify outputs') },
      ],
    },
    {
      id: 'inputs', chapter: t('Lập giao dịch', 'Construction'),
      title: t('Chọn đầu vào', 'Select inputs'),
      body: [t('Bob cần nhận 0,6 BTC. Ngay cả khoản lớn hơn cũng chỉ có 0,5 BTC nên Alice phải dùng trọn cả hai đầu ra.', 'Bob needs 0.6 BTC. Even the larger coin is only 0.5 BTC, so Alice must consume both outputs in full.')],
      changes: [t('~ Dùng cả hai khoản', '~ Use both coins')],
      metrics: { fee: null, confirms: null },
      visible: ['small', 'tx', 'large'], highlighted: ['tx'],
      flows: [
        { route: ['small', 'tx'], kind: 'trace', caption: t('Dùng cả hai khoản', 'Use both coins') },
        { route: ['large', 'tx'], kind: 'trace', caption: t('Dùng cả hai khoản', 'Use both coins') },
      ],
    },
    {
      id: 'change', chapter: t('Lập giao dịch', 'Construction'),
      title: t('Tách tiền thừa', 'Separate the change'),
      body: [t('Đọc hai đầu ra mới. Bob nhận 0,6 BTC và ví Alice dành 0,19998 BTC cho một địa chỉ của mình.', 'Read the two new outputs. Bob gets 0.6 BTC and Alice reserves 0.19998 BTC for an address she controls.')],
      changes: [t('~ Tạo hai đầu ra', '~ Create two outputs')],
      metrics: { fee: null, confirms: null },
      visible: ['tx', 'bob', 'change'], highlighted: ['bob'],
      flows: [
        { route: ['tx', 'bob'], kind: 'trace', caption: t('Tạo hai đầu ra', 'Create two outputs') },
        { route: ['tx', 'change'], kind: 'trace', caption: t('Tạo hai đầu ra', 'Create two outputs') },
      ],
    },
    {
      id: 'fee', chapter: t('Lập giao dịch', 'Construction'),
      title: t('Tìm phần chênh lệch', 'Find the difference'),
      body: [t('Lấy 0,8 trừ 0,6 rồi trừ 0,19998. Phần còn lại là 0,00002 BTC hay 2.000 sat. Thợ đào có thể thu khoản này khi đưa giao dịch vào khối.', 'Subtract 0.6 and 0.19998 from 0.8. The remaining 0.00002 BTC is 2,000 sat. A miner can claim this fee when including the transaction.')],
      changes: [t('~ Đối chiếu tổng vào và ra', '~ Compare input and output totals')],
      metrics: { fee: t('2.000 sat', '2,000 sat'), confirms: null },
      visible: ['small', 'tx', 'bob', 'large', 'change'], highlighted: ['bob'],
      flows: [
        { route: ['small', 'tx', 'bob'], kind: 'check', caption: t('Đối chiếu tổng vào và ra', 'Compare input and output totals') },
        { route: ['large', 'tx', 'change'], kind: 'check', caption: t('Đối chiếu tổng vào và ra', 'Compare input and output totals') },
      ],
    },
    {
      id: 'space', chapter: t('Lập giao dịch', 'Construction'),
      title: t('Tính phí theo dung lượng', 'Price the block space'),
      body: [t('Giả sử giao dịch chiếm 200 byte ảo (vB). Chia 2.000 sat cho 200 để được 10 sat/vB. Gửi nhiều BTC hơn chưa chắc làm tăng kích thước.', 'Assume a size of 200 virtual bytes (vB). Dividing 2,000 sat by 200 gives 10 sat/vB. Sending more BTC need not increase size.')],
      changes: [t('~ Ước tính mức phí', '~ Estimate fee rate')],
      metrics: { fee: t('2.000 sat · 10 sat/vB', '2,000 sat · 10 sat/vB'), confirms: null },
      visible: ['tx', 'pool'], highlighted: ['pool'],
      flows: [
        { route: ['tx', 'pool'], kind: 'check', caption: t('Ước tính mức phí', 'Estimate fee rate') },
      ],
    },
    {
      id: 'script', chapter: t('Lập giao dịch', 'Construction'),
      title: t('Điều kiện chi tiêu', 'Spending conditions'),
      body: [t('Đầu ra của Bob quy định điều kiện cho lần chi tiếp theo. Trong ví dụ này, nút mạng sẽ kiểm tra khóa công khai phù hợp và chữ ký hợp lệ.', 'Bob’s output sets conditions for a future spend. In this example a node will check for a matching public key and a valid signature.')],
      changes: [t('~ Gắn điều kiện cho Bob', '~ Set spending conditions')],
      metrics: { fee: t('2.000 sat · 10 sat/vB', '2,000 sat · 10 sat/vB'), confirms: null },
      visible: ['tx', 'bob'], highlighted: ['bob'],
      flows: [
        { route: ['tx', 'bob'], kind: 'check', caption: t('Gắn điều kiện cho Bob', 'Set spending conditions') },
      ],
    },
    {
      id: 'relay', chapter: t('Xác nhận', 'Confirmation'),
      title: t('Phát giao dịch', 'Broadcast'),
      body: [t('Ví gửi bản đã ký. Mỗi nút tự kiểm tra trước khi lưu vào hàng đợi cục bộ và chuyển tiếp. Bob đã thấy giao dịch nhưng chưa có khối nào chứa nó.', 'The wallet sends the signed transaction. Each node checks it before local storage and relay. Bob sees the payment before any block includes it.')],
      changes: [t('~ Vào hàng đợi', '~ Enter mempool')],
      metrics: { fee: t('2.000 sat · 10 sat/vB', '2,000 sat · 10 sat/vB'), confirms: 0 },
      visible: ['tx', 'pool'], highlighted: ['pool'],
      flows: [
        { route: ['tx', 'pool'], kind: 'trace', caption: t('Vào hàng đợi', 'Enter mempool') },
      ],
    },
    {
      id: 'queue', chapter: t('Xác nhận', 'Confirmation'),
      title: t('Khi mạng bận', 'When demand rises'),
      body: [t('So sánh 10 với 50 sat/vB mà các giao dịch khác đang trả. Nếu thợ đào ưu tiên mức phí cao hơn thì giao dịch của Alice có thể phải chờ.', 'Compare 10 with the 50 sat/vB offered by competing transactions. Alice may wait if miners favor higher rates.')],
      changes: [t('~ Chờ chỗ trong khối', '~ Wait for space')],
      metrics: { fee: t('2.000 sat · 10 sat/vB', '2,000 sat · 10 sat/vB'), confirms: 0 },
      visible: ['tx', 'pool'], highlighted: ['pool'],
      flows: [
        { route: ['tx', 'pool'], kind: 'risk', caption: t('Chờ chỗ trong khối', 'Wait for space') },
      ],
    },
    {
      id: 'replace', chapter: t('Xác nhận', 'Confirmation'),
      title: t('Tăng phí bằng bản thay thế', 'Raise the fee by replacement'),
      body: [t('Giữ nguyên 200 vB và khoản trả Bob. Với 60 sat/vB, tiền thừa giảm còn 0,19988 BTC. Trong nhánh này nút chấp nhận bản thay thế và thợ đào đưa nó vào khối.', 'Keep 200 vB and Bob’s amount fixed. At 60 sat/vB change falls to 0.19988 BTC. In this branch a node accepts the replacement and a miner includes it.')],
      changes: [t('~ Bản mới được xác nhận', '~ Replacement confirmed')],
      metrics: { fee: t('12.000 sat · 60 sat/vB', '12,000 sat · 60 sat/vB'), confirms: 1 },
      visible: ['tx', 'pool', 'block', 'change'], highlighted: ['block'],
      flows: [
        { route: ['tx', 'pool', 'block'], kind: 'trace', caption: t('Bản mới được xác nhận', 'Replacement confirmed') },
        { route: ['tx', 'change'], kind: 'trace', caption: t('Bản mới được xác nhận', 'Replacement confirmed') },
      ],
    },
    {
      id: 'pending', chapter: t('Xác nhận', 'Confirmation'),
      title: t('Quay lại bản gốc', 'Return to the original'),
      body: [t('Xét nhánh khác trước khi tăng phí. Bob thấy bản gốc trong hàng đợi. Một giao dịch xung đột vẫn có thể được xác nhận thay cho nó.', 'Consider another branch before the fee bump. Bob sees the original in a mempool. A conflicting transaction could still confirm instead.')],
      changes: [t('~ Chưa chắc được ghi vào khối', '~ Inclusion uncertain')],
      metrics: { fee: t('2.000 sat · 10 sat/vB', '2,000 sat · 10 sat/vB'), confirms: 0 },
      visible: ['tx', 'pool', 'bob'], highlighted: ['pool'],
      flows: [
        { route: ['tx', 'pool'], kind: 'risk', caption: t('Chưa chắc được ghi vào khối', 'Inclusion uncertain') },
        { route: ['tx', 'bob'], kind: 'risk', caption: t('Chưa chắc được ghi vào khối', 'Inclusion uncertain') },
      ],
    },
    {
      id: 'depth', chapter: t('Xác nhận', 'Confirmation'),
      title: t('Đếm độ sâu', 'Count confirmations'),
      body: [t('Ở nhánh này bản gốc vào khối rồi có thêm năm khối nối tiếp. Bob đếm sáu xác nhận. Khi độ sâu tăng, rủi ro đảo ngược thường giảm.', 'Here the original enters a block followed by five more blocks. Bob counts six confirmations. Reversal risk generally falls with depth.')],
      changes: [t('~ Bản gốc có sáu xác nhận', '~ Original reaches six confirmations')],
      metrics: { fee: t('2.000 sat · 10 sat/vB', '2,000 sat · 10 sat/vB'), confirms: 6 },
      visible: ['tx', 'pool', 'block'], highlighted: ['block'],
      flows: [
        { route: ['tx', 'pool', 'block'], kind: 'check', caption: t('Bản gốc có sáu xác nhận', 'Original reaches six confirmations') },
      ],
    },
  ],
};
