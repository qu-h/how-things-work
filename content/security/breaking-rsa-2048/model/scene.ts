import type { SceneLesson, SceneText } from '@htw/simulation-engine/core/scene';

// Conceptual lesson: how published resource estimates for a hypothetical quantum attack on RSA-2048
// changed over time, compared with machines that exist. Every figure is quoted from a published
// estimate or roadmap (see lesson.json sources); the model computes nothing of its own beyond the
// simple ratios checked here.
const physical = { y2012: 1_000_000_000, y2019: 20_000_000, y2025: 897_864 } as const;
if (Math.round(physical.y2012 / physical.y2019) !== 50 || Math.round(physical.y2019 / physical.y2025) !== 22) {
  throw new Error('breaking-rsa-2048: ratios quoted in the text are inconsistent');
}

const t = (vi: string, en: string): SceneText => ({ vi, en });
const chapter = {
  setup: t('Bối cảnh', 'Setup'),
  technique: t('Cách đếm', 'How to count'),
  history: t('Các ước tính', 'The estimates'),
  gap: t('Khoảng cách hiện nay', 'Today’s gap'),
  defense: t('Ý nghĩa cho phòng thủ', 'What it means for defenders'),
  recap: t('Tóm tắt', 'Recap'),
};

export const scene: SceneLesson = {
  id: 'breaking-rsa-2048',
  entities: [
    { id: 'estimate', kind: 'generic', label: t('Ước tính công bố', 'Published estimate'), x: 90, y: 60 },
    { id: 'logical', kind: 'generic', label: t('Qubit logic', 'Logical qubits'), x: 360, y: 60 },
    { id: 'physical', kind: 'device', label: t('Qubit vật lý', 'Physical qubits'), x: 620, y: 60 },
    { id: 'today', kind: 'device', label: t('Máy hiện có', 'Machines today'), x: 620, y: 260 },
    { id: 'key', kind: 'key', label: t('Khóa RSA-2048', 'RSA-2048 key'), x: 360, y: 260 },
    { id: 'pq', kind: 'certificate', label: t('Mật mã hậu lượng tử', 'Post-quantum crypto'), x: 90, y: 260 },
  ],
  links: [['estimate', 'logical'], ['logical', 'physical'], ['physical', 'key'], ['today', 'physical'], ['estimate', 'key'], ['key', 'pq']],
  legend: {
    qubit: t('Đếm qubit', 'Qubit count'),
    key: t('Rủi ro với khóa', 'Risk to the key'),
    migrate: t('Chuyển đổi', 'Migration'),
  },
  metrics: [
    { id: 'qubits', label: t('Qubit vật lý', 'Physical qubits'), direction: 'neutral' },
    { id: 'logical', label: t('Qubit logic', 'Logical qubits'), direction: 'neutral' },
    { id: 'runTime', label: t('Thời gian chạy', 'Run time'), direction: 'neutral' },
    { id: 'year', label: t('Năm', 'Year'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'question', chapter: chapter.setup, title: t('Cần những gì?', 'What would it take?'),
      body: [
        t('Về nguyên tắc, thuật toán Shor phá được RSA. Câu hỏi thực tế là máy lượng tử phải lớn cỡ nào và chạy bao lâu với một khóa 2048 bit thật.',
          'Shor’s algorithm breaks RSA in principle. The practical question is how big a quantum computer would have to be, and how long it would run, against a real 2048-bit key.'),
        t('Câu trả lời đến từ các ước tính tài nguyên do nhà nghiên cứu công bố. Bài này chỉ đọc lại các con số đã công bố để hiểu vì sao việc chuyển đổi đang diễn ra.',
          'The answer comes from resource estimates that researchers publish. This lesson only reads those published figures, to understand why migration is under way.'),
      ],
      changes: [],
      metrics: { qubits: t('?', '?'), logical: t('?', '?'), runTime: t('?', '?'), year: 2026 },
      highlighted: ['estimate', 'key'],
      flows: [{ route: ['estimate', 'key'], kind: 'key', caption: t('bao xa?', 'how far?') }],
    },
    {
      id: 'two-counts', chapter: chapter.technique, title: t('Đếm qubit logic trước, rồi qubit vật lý', 'Logical first, then physical'),
      body: [
        t('Qubit logic là qubit đã được sửa lỗi (xem bài Sửa lỗi lượng tử). Các ước tính công bố cho RSA-2048 dao động khoảng 1.400 đến 4.100 qubit logic.',
          'Logical qubits are the error-corrected ones (see the Error Correction lesson). Published estimates for RSA-2048 range from about 1,400 to 4,100 logical qubits.'),
        t('Mỗi qubit logic cần hàng trăm qubit vật lý, cộng thêm phần tạo trạng thái đặc biệt. Việc chạy kéo dài hàng tỷ thao tác, sửa lỗi liên tục.',
          'Each logical qubit needs hundreds of physical qubits, plus extra machinery for special states. The run lasts billions of operations, error-corrected all the way.'),
      ],
      changes: [],
      metrics: { qubits: t('?', '?'), logical: t('~1.400–4.100', '~1,400–4,100'), runTime: t('hàng tỷ thao tác', 'billions of operations'), year: 2026 },
      highlighted: ['logical', 'physical'],
      flows: [{ route: ['estimate', 'logical', 'physical'], kind: 'qubit', caption: t('× hàng trăm', '× hundreds') }],
    },
    {
      id: 'estimate-2012', chapter: chapter.history, title: t('2012: khoảng một tỷ qubit', '2012: about a billion qubits'),
      body: [
        t('Năm 2012, Austin Fowler và cộng sự phân tích bài toán cho số khoảng 2.000 bit với mã bề mặt: khoảng một tỷ qubit vật lý, chạy khoảng một ngày.',
          'In 2012 Austin Fowler and colleagues worked through a roughly 2,000-bit number with the surface code: about a billion physical qubits, running for about a day.'),
        t('Khi đó máy tốt nhất chỉ có vài qubit, nên mối đe dọa trông rất xa.',
          'At the time the best machines had a handful of qubits, so the threat looked very far away.'),
      ],
      changes: [],
      metrics: { qubits: t('~1 tỷ', '~1 billion'), logical: t('~4.000', '~4,000'), runTime: t('~1 ngày', '~1 day'), year: 2012 },
      highlighted: ['physical'],
      flows: [{ route: ['estimate', 'logical', 'physical'], kind: 'qubit', caption: t('~1 tỷ', '~1 billion') }],
    },
    {
      id: 'estimate-2019', chapter: chapter.history, title: t('2019: 20 triệu qubit, 8 giờ', '2019: 20 million qubits, 8 hours'),
      body: [
        t('Năm 2019, Craig Gidney và Martin Ekerå công bố ước tính khoảng 8 giờ trên máy 20 triệu qubit có nhiễu; bài báo đăng trên tạp chí Quantum năm 2021.',
          'In 2019 Craig Gidney and Martin Ekerå published an estimate of about 8 hours on a machine of 20 million noisy qubits; the paper appeared in the journal Quantum in 2021.'),
        t('Họ giả định cổng lỗi khoảng 1 trên 1.000 thao tác. Số học và bố trí tốt hơn giúp giảm khoảng 50 lần so với 2012.',
          'They assumed gates that fail about once in 1,000 operations. Better arithmetic and layout gave about 50 times fewer qubits than 2012.'),
      ],
      changes: [t('~ 1 tỷ → 20 triệu', '~ 1 billion → 20 million')],
      metrics: { qubits: t('20 triệu', '20 million'), logical: t('~6.000', '~6,000'), runTime: t('~8 giờ', '~8 hours'), year: 2019 },
      highlighted: ['physical'],
      flows: [{ route: ['estimate', 'logical', 'physical'], kind: 'qubit', caption: t('20 triệu', '20 million') }],
    },
    {
      id: 'estimate-2025', chapter: chapter.history, title: t('2025: dưới một triệu, dưới một tuần', '2025: under a million, under a week'),
      body: [
        t('Tháng 5/2025, Gidney công bố bản thảo (chưa bình duyệt): dưới một triệu qubit có nhiễu, chạy dưới một tuần (897.864 qubit, khoảng 5 ngày).',
          'In May 2025 Gidney posted a preprint (not yet peer-reviewed): under a million noisy qubits running for under a week (897,864 qubits, about 5 days).'),
        t('Cùng giả định phần cứng, khoảng 1.400 qubit logic. Ít qubit hơn khoảng 20 lần so với 2019, đổi lại thời gian chạy dài hơn.',
          'Same hardware assumptions, about 1,400 logical qubits. About twenty times fewer qubits than 2019, traded for a longer run.'),
      ],
      changes: [t('~ 20 triệu → dưới 1 triệu', '~ 20 million → under 1 million')],
      metrics: { qubits: t('897.864', '897,864'), logical: t('~1.400', '~1,400'), runTime: t('~5 ngày', '~5 days'), year: 2025 },
      highlighted: ['logical', 'physical'],
      flows: [{ route: ['estimate', 'logical', 'physical'], kind: 'qubit', caption: t('< 1 triệu', '< 1 million') }],
    },
    {
      id: 'claims-2026', chapter: chapter.history, title: t('2026: các tuyên bố dưới 100.000', '2026: claims below 100,000'),
      body: [
        t('Theo bài gốc, năm 2026 có các bản thảo từ công ty khởi nghiệp và nhóm đại học tuyên bố cần dưới khoảng 100.000 qubit vật lý, chạy vài tuần đến vài tháng, với mã sửa lỗi mới hoặc máy nguyên tử trung hòa.',
          'According to the original lesson, 2026 preprints from start-ups and university teams claim under about 100,000 physical qubits, running weeks to months, using newer error-correcting codes or neutral-atom machines.'),
        t('Đây là bản thảo chưa bình duyệt và giả định phần cứng chưa ai chế tạo. Đọc chúng như dấu hiệu xu hướng, không phải lịch hẹn.',
          'These are unreviewed preprints that assume hardware nobody has built. Read them as a trend signal, not a schedule.'),
      ],
      callout: { kind: 'warn', text: t('Chưa bình duyệt: chỉ dùng để thấy xu hướng.', 'Unreviewed: use only to see the trend.') },
      changes: [t('~ tuyên bố: dưới 100.000', '~ claims: under 100,000')],
      metrics: { qubits: t('< 100.000 (tuyên bố)', '< 100,000 (claimed)'), logical: null, runTime: t('vài tuần–vài tháng', 'weeks to months'), year: 2026 },
      highlighted: ['physical'],
      flows: [{ route: ['estimate', 'logical', 'physical'], kind: 'qubit', caption: t('tuyên bố', 'claimed') }],
    },
    {
      id: 'size-vs-time', chapter: chapter.history, title: t('Ít qubit hơn, chạy lâu hơn', 'Fewer qubits, longer runs'),
      body: [
        t('Con số giảm một phần là sự đánh đổi: 20 triệu qubit trong 8 giờ, dưới một triệu trong khoảng 5 ngày. Máy nhỏ hơn vẫn có thể đủ nếu chạy được đủ lâu.',
          'The falling numbers are partly a trade: 20 million qubits for 8 hours, under a million for about 5 days. A smaller machine could still be enough if it can run long enough.'),
        t('Mọi ước tính đều giả định sửa lỗi chạy liên tục nhiều ngày trên cả cỗ máy, điều chưa ai làm được.',
          'Every estimate assumes error correction running without a break for days across a whole machine, which nobody has done yet.'),
      ],
      changes: [],
      metrics: { qubits: t('ít hơn…', 'fewer…'), logical: null, runTime: t('…nhưng lâu hơn', '…but longer'), year: 2026 },
      highlighted: ['physical', 'key'],
      flows: [{ route: ['logical', 'physical', 'key'], kind: 'key', caption: t('đổi qubit lấy thời gian', 'qubits for time') }],
    },
    {
      id: 'curves', chapter: chapter.history, title: t('Đường cong elliptic còn rẻ hơn', 'Elliptic curves are cheaper still'),
      body: [
        t('Khóa đường cong elliptic 256 bit (dùng trong TLS hiện đại và trong Bitcoin) cần ít tài nguyên hơn RSA-2048 trong các ước tính công bố, vì khóa ngắn hơn nhiều.',
          'A 256-bit elliptic-curve key (used in modern TLS and in Bitcoin) needs fewer resources than RSA-2048 in published estimates, because the key is much shorter.'),
        t('Vì vậy chuyển đổi hậu lượng tử không chỉ là chuyện RSA: chữ ký và trao đổi khóa đường cong elliptic cũng phải thay (xem bài Bitcoin và máy lượng tử).',
          'So post-quantum migration is not only about RSA: elliptic-curve signatures and key exchange must be replaced too (see the Bitcoin vs Quantum lesson).'),
      ],
      changes: [],
      metrics: { qubits: t('ít hơn RSA', 'fewer than RSA'), logical: t('ít hơn RSA', 'fewer than RSA'), runTime: null, year: 2026 },
      highlighted: ['key'],
      flows: [{ route: ['estimate', 'key'], kind: 'key', caption: t('ECC 256 bit', '256-bit ECC') }],
    },
    {
      id: 'today', chapter: chapter.gap, title: t('Máy hiện nay: khoảng 100 qubit tốt', 'Today’s machines: about 100 good qubits'),
      body: [
        t('Các máy chính xác nhất hiện có khoảng 100 qubit; máy lớn nhất khoảng 1.000 qubit nhưng nhiều lỗi hơn. Tỷ lệ lỗi đã gần mức 1/1.000 mà các ước tính giả định.',
          'The most accurate machines today have about 100 qubits; the largest have about 1,000 but more errors. Error rates are already close to the 1 in 1,000 the estimates assume.'),
        t('Khoảng cách là kích thước (nhỏ hơn hàng nghìn lần) và độ bền: chạy sửa lỗi liên tục nhiều ngày.',
          'The gap is size, thousands of times too small, and stamina: running error correction non-stop for days.'),
      ],
      changes: [],
      metrics: { qubits: t('~100 qubit chính xác', '~100 accurate'), logical: t('vài chục', 'a few dozen'), runTime: null, year: 2026 },
      highlighted: ['today', 'physical'],
      flows: [{ route: ['today', 'physical'], kind: 'qubit', caption: t('nhỏ hơn hàng nghìn lần', 'thousands of times smaller') }],
    },
    {
      id: 'roadmaps', chapter: chapter.gap, title: t('Lộ trình hướng tới 2029', 'Roadmaps point at 2029'),
      body: [
        t('IBM nói sẽ có máy Starling với 200 qubit logic chạy 100 triệu thao tác vào năm 2029; Quantinuum và Google cũng nhắm tới máy chịu lỗi vào cuối thập kỷ.',
          'IBM says it will deliver Starling, with 200 logical qubits running 100 million operations, by 2029; Quantinuum and Google also target fault-tolerant machines by the end of the decade.'),
        t('Đó là mục tiêu của công ty, không phải cam kết, và vẫn thấp hơn mức cần cho RSA-2048: 200 so với khoảng 1.400 qubit logic.',
          'These are company targets, not guarantees, and still short of RSA-2048: 200 against about 1,400 logical qubits.'),
      ],
      changes: [],
      metrics: { qubits: null, logical: t('200 (IBM, 2029)', '200 (IBM, 2029)'), runTime: null, year: 2029 },
      highlighted: ['today', 'logical'],
      flows: [{ route: ['today', 'physical', 'logical'], kind: 'qubit', caption: t('mục tiêu 2029', '2029 target') }],
    },
    {
      id: 'defenders', chapter: chapter.defense, title: t('Người phòng thủ không chờ', 'Defenders don’t wait'),
      body: [
        t('Khảo sát chuyên gia hằng năm của Global Risk Institute cho thấy khả năng có máy như vậy trong 10–15 năm tới đủ lớn để không thể bỏ qua. Đó là ý kiến, không phải phép đo.',
          'The Global Risk Institute’s yearly expert survey puts the odds of such a machine within 10–15 years high enough that it cannot be ignored. These are opinions, not measurements.'),
        t('Vì dữ liệu ghi lại hôm nay có thể bị giải mã về sau, các tổ chức đang chuyển sang ML-KEM và ML-DSA đã chuẩn hóa, ưu tiên dữ liệu cần giữ kín lâu.',
          'Because data recorded today could be decrypted later, organizations are moving to the standardized ML-KEM and ML-DSA, starting with data that must stay secret longest.'),
      ],
      callout: { kind: 'next', text: t('Xem bài Thu thập hôm nay, giải mã về sau và ML-KEM.', 'See the Harvest Now, Decrypt Later and ML-KEM lessons.') },
      changes: [t('+ chuyển sang hậu lượng tử', '+ move to post-quantum')],
      metrics: { qubits: null, logical: null, runTime: null, year: 2026 },
      highlighted: ['key', 'pq'],
      flows: [{ route: ['key', 'pq'], kind: 'migrate', caption: t('ML-KEM, ML-DSA', 'ML-KEM, ML-DSA') }],
    },
    {
      id: 'recap', chapter: chapter.recap, title: t('Tóm tắt: máy lớn cỡ nào?', 'Recap: how big a machine?'),
      body: [
        t('Ước tính công bố giảm từ khoảng một tỷ qubit (2012) xuống 20 triệu (2019) và dưới một triệu (2025); đường cong elliptic còn rẻ hơn.',
          'Published estimates fell from about a billion qubits (2012) to 20 million (2019) to under a million (2025); elliptic curves are cheaper still.'),
        t('Máy chính xác hiện nay có khoảng 100 qubit và chưa chạy sửa lỗi được nhiều ngày. Khoảng cách còn lớn, nhưng chuyển đổi mất nhiều năm, nên thời điểm bắt đầu là bây giờ.',
          'Today’s accurate machines have about 100 qubits and cannot yet run error correction for days. The gap is large, but migration takes years, so the time to start is now.'),
      ],
      changes: [],
      metrics: { qubits: t('< 1 triệu (2025)', '< 1 million (2025)'), logical: t('~1.400', '~1,400'), runTime: t('< 1 tuần', '< 1 week'), year: 2026 },
      highlighted: ['key', 'pq'],
      flows: [{ route: ['key', 'pq'], kind: 'migrate', caption: t('bắt đầu ngay', 'start now') }],
    },
  ],
};
