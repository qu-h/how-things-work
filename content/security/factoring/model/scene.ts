import type { SceneLesson, SceneText } from '@htw/simulation-engine/core/scene';

// Conceptual history lesson: why factoring a large RSA modulus is slow for classical computers.
// Only the toy number 3233 = 53 × 61 is worked out; it is far too small to protect anything.
// The checks below keep the worked arithmetic in the text honest.
const toy = { n: 3233, p: 53, q: 61, root: 57 } as const;
const primesUpTo = (limit: number) => {
  const out: number[] = [];
  for (let k = 2; k <= limit; k++) if (out.every(p => k % p !== 0)) out.push(k);
  return out;
};
const tries = primesUpTo(toy.p).length; // trial division stops at the first divisor
if (toy.p * toy.q !== toy.n || tries !== 16 || toy.root ** 2 - toy.n !== 16
  || (toy.root - 4) * (toy.root + 4) !== toy.n || Math.floor(Math.sqrt(toy.n)) + 1 !== toy.root) {
  throw new Error('factoring: toy arithmetic is inconsistent');
}

const t = (vi: string, en: string): SceneText => ({ vi, en });
const chapter = {
  setup: t('Bối cảnh', 'Setup'),
  technique: t('Phương pháp', 'Technique'),
  insight: t('Ý tưởng', 'Insight'),
  problem: t('Vấn đề', 'Problem'),
  recap: t('Tóm tắt', 'Recap'),
};

export const scene: SceneLesson = {
  id: 'factoring',
  entities: [
    { id: 'p', kind: 'key', label: t('Số nguyên tố p', 'Prime p'), x: 90, y: 70 },
    { id: 'q', kind: 'key', label: t('Số nguyên tố q', 'Prime q'), x: 90, y: 250 },
    { id: 'n', kind: 'key', label: t('Khóa công khai n = p × q', 'Public modulus n = p × q'), x: 330, y: 160 },
    { id: 'method', kind: 'generic', label: t('Phương pháp phân tích', 'Factoring method'), x: 610, y: 50 },
    { id: 'quantum', kind: 'device', label: t('Máy lượng tử (chưa có)', 'Quantum computer (not built)'), x: 610, y: 160 },
    { id: 'compute', kind: 'device', label: t('Máy tính thông thường', 'Ordinary computers'), x: 610, y: 270 },
  ],
  links: [['p', 'n'], ['q', 'n'], ['n', 'method'], ['method', 'compute'], ['n', 'compute'], ['n', 'quantum']],
  legend: {
    multiply: t('Nhân (dễ)', 'Multiply (easy)'),
    search: t('Tìm thừa số (khó)', 'Search for factors (hard)'),
    quantum: t('Lối tắt lượng tử', 'Quantum shortcut'),
  },
  metrics: [
    { id: 'year', label: t('Năm', 'Year'), direction: 'neutral' },
    { id: 'digits', label: t('Độ dài n', 'Size of n'), direction: 'neutral' },
    { id: 'effort', label: t('Công sức', 'Effort'), direction: 'lower' },
  ],
  steps: [
    {
      id: 'one-way', chapter: chapter.setup, title: t('Nhân thì dễ, tách ngược thì khó', 'Multiplying is easy, undoing it isn’t'),
      body: [
        t('Ổ khóa của RSA là một số n, được tạo bằng cách nhân hai số nguyên tố bí mật p và q. Phép nhân rất nhanh, kể cả với số dài hàng trăm chữ số.',
          'RSA’s lock is a single number, n, made by multiplying two secret primes p and q. Multiplying is quick even for numbers hundreds of digits long.'),
        t('Đi ngược từ n về hai số nguyên tố gọi là phân tích thừa số. Đó là một cuộc tìm kiếm, và lịch sử độ dài khóa RSA chính là câu chuyện cuộc tìm kiếm ấy nhanh lên bao nhiêu.',
          'Going back from n to its two primes is called factoring. It is a search, and the history of RSA key sizes is the story of how fast that search has become.'),
      ],
      changes: [t('+ 53 × 61 = 3233 (số đồ chơi, không an toàn)', '+ 53 × 61 = 3233 (toy number, insecure)')],
      metrics: { year: null, digits: t('4 chữ số', '4 digits'), effort: t('tức thì', 'instant') },
      visible: ['p', 'q', 'n', 'method', 'compute'], highlighted: ['p', 'q', 'n'],
      flows: [{ route: ['p', 'n'], kind: 'multiply', caption: t('p = 53', 'p = 53') }, { route: ['q', 'n'], kind: 'multiply', caption: t('q = 61', 'q = 61') }],
    },
    {
      id: 'trial-division', chapter: chapter.technique, title: t('Thử chia cho từng số nguyên tố', 'Try every prime'),
      body: [
        t('Cách hiển nhiên là chia lần lượt cho 2, 3, 5, 7… Chỉ cần thử tới căn bậc hai: √3233 ≈ 56,9. Số nguyên tố thứ 16 là 53 chia hết 3233, vậy là xong.',
          'The obvious method is to divide by 2, 3, 5, 7 and so on. You only need to go up to the square root: √3233 ≈ 56.9. The 16th prime, 53, divides 3233, and we are done.'),
        t('Với n dài 617 chữ số, căn bậc hai dài khoảng 309 chữ số, và số các số nguyên tố nhỏ hơn nó vượt xa số nguyên tử trong vũ trụ quan sát được. Thử chia là vô vọng.',
          'For a 617-digit n the square root has about 309 digits, and there are vastly more primes below it than atoms in the observable universe. Trial division is hopeless.'),
      ],
      changes: [t('~ 16 lần thử cho 3233', '~ 16 tries for 3233')],
      metrics: { year: null, digits: t('4 chữ số', '4 digits'), effort: t('16 lần thử', '16 tries') },
      highlighted: ['n', 'method'],
      flows: [{ route: ['n', 'method', 'compute'], kind: 'search', caption: t('chia thử', 'trial division') }],
    },
    {
      id: 'squares', chapter: chapter.insight, title: t('Ý tưởng khéo hơn: hai bình phương', 'A smarter idea: two squares'),
      body: [
        t('Fermat (thế kỷ 17) nhận ra: nếu n = x² − y² thì n = (x − y)(x + y).',
          'Fermat noticed a shortcut in the 1600s: if n = x² − y², then n = (x − y)(x + y).'),
        t('Bắt đầu ngay trên √3233: 57² = 3249, và 3249 − 3233 = 16 = 4². Vậy 3233 = (57 − 4) × (57 + 4) = 53 × 61, tìm ra ngay lần đầu. Với số lớn hiếm khi may như vậy, nhưng ý tưởng săn bình phương là hạt giống của mọi phương pháp hiện đại.',
          'Start just above √3233: 57² = 3249, and 3249 − 3233 = 16 = 4². So 3233 = (57 − 4) × (57 + 4) = 53 × 61, found on the first try. Big numbers are rarely that lucky, but hunting for squares is the seed of every modern method.'),
      ],
      changes: [t('~ 1 lần thử (may mắn)', '~ 1 try (lucky)')],
      metrics: { year: null, digits: t('4 chữ số', '4 digits'), effort: t('1 lần thử (may)', '1 try (lucky)') },
      highlighted: ['n', 'method'],
      flows: [{ route: ['n', 'method'], kind: 'search', caption: t('x² − y²', 'x² − y²') }],
    },
    {
      id: 'sieves', chapter: chapter.technique, title: t('Sàng: ghép bình phương từ nhiều mảnh', 'Sieves: build the square from pieces'),
      body: [
        t('Phương pháp hiện đại không chờ may mắn. Chúng thu thập rất nhiều “quan hệ” nhỏ rồi ghép lại sao cho mỗi số nguyên tố xuất hiện chẵn lần, tạo ra một cặp bình phương như của Fermat.',
          'Modern methods don’t wait for luck. They collect very many small relations and combine them so every prime appears an even number of times, giving a pair of squares like Fermat’s.'),
        t('Thu thập quan hệ là phần chậm và chia được cho nhiều máy. Sàng bậc hai (Carl Pomerance, 1981) làm điều này trước; sàng trường số (thập niên 1990) nhanh hơn với số lớn và đến nay vẫn là phương pháp cổ điển tốt nhất đã biết.',
          'Collecting relations is the slow part, and it splits across many computers. The quadratic sieve (Carl Pomerance, 1981) came first; the number field sieve (1990s) is faster for big numbers and is still the best known classical method.'),
      ],
      changes: [t('+ nhiều máy cùng góp cho một lần sàng', '+ many computers feed one sieve')],
      metrics: { year: null, digits: null, effort: t('chia cho nhiều máy', 'shared across computers') },
      highlighted: ['method', 'compute'],
      flows: [{ route: ['compute', 'method', 'n'], kind: 'search', caption: t('ghép quan hệ', 'combine relations'), rate: 2 }],
    },
    {
      id: 'challenge-1977', chapter: chapter.setup, title: t('1977: lời thách đố trên tạp chí', '1977: a challenge in a magazine'),
      body: [
        t('Tháng 8/1977, chuyên mục của Martin Gardner trên Scientific American giới thiệu RSA kèm thử thách: một thông điệp khóa bằng số 129 chữ số (nay gọi là RSA-129), thưởng 100 USD.',
          'In August 1977 Martin Gardner’s column in Scientific American introduced RSA with a challenge: a message locked with a 129-digit number, now called RSA-129, and $100 for whoever read it.'),
        t('Gardner dẫn ước tính của Rivest rằng phân tích một số 125 chữ số cần khoảng 40 triệu tỷ năm với phương pháp thời đó. Ước tính ấy không đứng vững trước phương pháp mới và nhiều máy hơn.',
          'Gardner quoted Rivest’s estimate that factoring a 125-digit number would take about 40 quadrillion years with the methods of the day. That estimate did not survive faster methods and more computers.'),
      ],
      changes: [],
      metrics: { year: 1977, digits: t('129 chữ số', '129 digits'), effort: t('40 triệu tỷ năm?', '40 quadrillion years?') },
      highlighted: ['n'], flows: [],
    },
    {
      id: 'rsa-129', chapter: chapter.technique, title: t('1994: 600 tình nguyện viên đọc được thông điệp', '1994: 600 volunteers read the message'),
      body: [
        t('Tháng 4/1994, Atkins, Graff, Lenstra và Leyland công bố lời giải. Khoảng 600 tình nguyện viên chạy sàng bậc hai trên khoảng 1.600 máy qua internet trong tám tháng.',
          'In April 1994 Derek Atkins, Michael Graff, Arjen Lenstra and Paul Leyland announced the answer. About 600 volunteers had run the quadratic sieve on some 1,600 computers over the internet for eight months.'),
        t('Thông điệp là “THE MAGIC WORDS ARE SQUEAMISH OSSIFRAGE”. Mất 17 năm, chứ không phải 40 triệu tỷ năm.',
          'The message read “THE MAGIC WORDS ARE SQUEAMISH OSSIFRAGE”. It took 17 years, not 40 quadrillion.'),
      ],
      changes: [t('+ 600 tình nguyện viên', '+ 600 volunteers')],
      metrics: { year: 1994, digits: t('129 chữ số', '129 digits'), effort: t('8 tháng, 1.600 máy', '8 months, 1,600 computers') },
      highlighted: ['n', 'compute'],
      flows: [{ route: ['compute', 'method', 'n'], kind: 'search', caption: t('sàng bậc hai', 'quadratic sieve') }],
    },
    {
      id: 'rsa-155', chapter: chapter.technique, title: t('1999: khóa 512 bit thất thủ', '1999: 512 bits fall'),
      body: [
        t('Tháng 8/1999, một nhóm dùng sàng trường số phân tích RSA-155, số 155 chữ số tức 512 bit, cỡ khóa mà nhiều trang web thời đầu dựa vào.',
          'In August 1999 a team used the number field sieve to factor RSA-155, a 155-digit number. That is 512 bits, the key size much of the early web relied on.'),
        t('Từ đó, khóa RSA 512 bit được xem là phá được bởi một nhóm quyết tâm. Phần mềm còn mất nhiều năm nữa mới ngừng chấp nhận chúng.',
          'From then on, a 512-bit RSA key was known to be breakable by a determined group. It took years more for software to stop accepting them.'),
      ],
      changes: [],
      metrics: { year: 1999, digits: t('155 chữ số (512 bit)', '155 digits (512 bits)'), effort: t('vài tháng, hàng trăm máy', 'months, hundreds of computers') },
      highlighted: ['n', 'method'],
      flows: [{ route: ['compute', 'method', 'n'], kind: 'search', caption: t('sàng trường số', 'number field sieve') }],
    },
    {
      id: 'rsa-768', chapter: chapter.technique, title: t('2009: 768 bit', '2009: 768 bits'),
      body: [
        t('Tháng 12/2009, một nhóm quốc tế phân tích RSA-768 (232 chữ số). Nhóm cho biết bước chính sẽ mất khoảng 1.500 năm trên một lõi CPU 2,2 GHz, cả công việc khoảng 2.000 năm.',
          'In December 2009 an international team factored RSA-768, a 232-digit number. The team said the main step would have taken about 1,500 years on a single 2.2 GHz core, and about 2,000 years for the whole job.'),
        t('Chia cho hàng trăm máy, toàn bộ mất khoảng hai năm rưỡi.',
          'Spread across many hundreds of machines, it took about two and a half years from start to finish.'),
      ],
      changes: [],
      metrics: { year: 2009, digits: t('232 chữ số (768 bit)', '232 digits (768 bits)'), effort: t('~2.000 năm-lõi', '~2,000 core-years') },
      highlighted: ['n', 'compute'],
      flows: [{ route: ['compute', 'method', 'n'], kind: 'search', caption: t('2,5 năm thực tế', '2.5 years of wall time') }],
    },
    {
      id: 'rsa-250', chapter: chapter.technique, title: t('2020: kỷ lục hiện tại', '2020: the current record'),
      body: [
        t('Tháng 12/2019, một nhóm phân tích RSA-240 với khoảng 1.000 năm-lõi. Tháng 2/2020, cùng nhóm phân tích RSA-250 (250 chữ số, 829 bit) với khoảng 2.700 năm-lõi.',
          'In December 2019 a team factored RSA-240 in about 1,000 core-years. In February 2020 the same group factored RSA-250, a 250-digit, 829-bit number, in about 2,700 core-years.'),
        t('Đó vẫn là kỷ lục công khai. Mỗi nấc tăng kích thước tốn kém hơn nhiều so với nấc trước, và số 2048 bit dài hơn gấp đôi RSA-250.',
          'That is still the public record. Each step up in size has cost far more than the last, and a 2048-bit number is more than twice as long as RSA-250.'),
      ],
      changes: [],
      metrics: { year: 2020, digits: t('250 chữ số (829 bit)', '250 digits (829 bits)'), effort: t('~2.700 năm-lõi', '~2,700 core-years') },
      highlighted: ['n', 'compute'],
      flows: [{ route: ['compute', 'method', 'n'], kind: 'search', caption: t('kỷ lục công khai', 'public record') }],
    },
    {
      id: 'too-small', chapter: chapter.problem, title: t('Khóa bị để quá ngắn (2015)', 'Keys left too small (2015)'),
      body: [
        t('Thập niên 1990, quy định xuất khẩu của Mỹ giới hạn phần mềm bán ra nước ngoài ở khóa RSA 512 bit. Năm 2015, nhóm nghiên cứu FREAK phát hiện nhiều máy chủ vẫn chấp nhận khóa “xuất khẩu” này và kết nối có thể bị ép hạ xuống đó.',
          'In the 1990s, US export rules limited software sold abroad to 512-bit RSA keys. In 2015 the FREAK researchers found that many servers still accepted these “export” keys, and a connection could be pushed down to them.'),
        t('Khi ấy, phân tích 512 bit đã rẻ: một nghiên cứu năm 2015 cho thấy làm được trên máy thuê đám mây trong chưa tới bốn giờ, tốn khoảng 75 USD. Bài học phòng thủ: tắt hẳn chế độ cũ, không chỉ thêm chế độ mới.',
          'By then factoring 512 bits had become cheap: a 2015 study showed it could be done on rented cloud computers in under four hours for about $75. The defensive lesson: switch old modes off entirely, don’t just add new ones.'),
      ],
      callout: { kind: 'tip', text: t('Máy chủ hiện đại phải từ chối mọi bộ mã “export” và khóa RSA dưới 2048 bit.', 'Modern servers must refuse every “export” cipher suite and any RSA key below 2048 bits.') },
      changes: [t('~ khóa 512 bit vẫn được chấp nhận', '~ a 512-bit key, still accepted')],
      metrics: { year: 2015, digits: t('155 chữ số (512 bit)', '155 digits (512 bits)'), effort: t('< 4 giờ, ~75 USD', 'under 4 hours, ~$75') },
      highlighted: ['n', 'compute'],
      flows: [{ route: ['n', 'compute'], kind: 'search', caption: t('khóa quá ngắn', 'key too short') }],
    },
    {
      id: 'key-sizes', chapter: chapter.insight, title: t('Điều đó nói gì về độ dài khóa', 'Where that leaves key sizes'),
      body: [
        t('Kỷ lục công khai tăng khoảng 120 chữ số trong 26 năm. RSA-2048 dài 617 chữ số, nằm rất xa xu hướng đó; vì vậy NIST coi 2048 bit là mức tối thiểu và 3072 bit tương đương khóa AES 128 bit.',
          'Public records have grown by about 120 digits in 26 years. RSA-2048, at 617 digits, is far beyond the trend, which is why NIST treats 2048 bits as the minimum and 3072 bits as the match for a 128-bit AES key.'),
        t('Tiến bộ chậm và công khai, nên độ dài khóa có thể đi trước nó. Máy tính thông thường không phải mối đe dọa với RSA.',
          'The growth is slow and public, so key sizes can stay ahead of it. Ordinary computers are not what threatens RSA.'),
      ],
      changes: [],
      metrics: { year: 2026, digits: t('617 chữ số (2048 bit)', '617 digits (2048 bits)'), effort: t('ngoài tầm với', 'beyond reach') },
      highlighted: ['n'], flows: [],
    },
    {
      id: 'quantum', chapter: chapter.problem, title: t('Ngoại lệ: máy tính lượng tử', 'The exception: a quantum computer'),
      body: [
        t('Năm 1994, Peter Shor tìm ra thuật toán lượng tử mà số bước chỉ tăng chậm theo kích thước n. Trên một máy lượng tử đủ lớn, phân tích RSA-2048 không còn là cuộc tìm kiếm dài.',
          'In 1994 Peter Shor found a quantum algorithm whose number of steps grows only gently with the size of n. On a large enough quantum computer, factoring RSA-2048 stops being a long search.'),
        t('Máy như vậy chưa tồn tại. Các ước tính công bố về kích thước cần thiết đã giảm mạnh; bài “Cần máy lớn cỡ nào để phá RSA?” trình bày chi tiết, và bài Shor giải thích ý tưởng.',
          'No such machine exists yet. Published estimates of the size needed have fallen sharply; the lesson “How Big a Machine Breaks RSA?” covers them, and the Shor lesson explains the idea.'),
      ],
      callout: { kind: 'next', text: t('Đây là lý do thế giới chuyển sang mật mã hậu lượng tử (ML-KEM, ML-DSA).', 'This is why the world is moving to post-quantum cryptography (ML-KEM, ML-DSA).') },
      changes: [t('+ máy tính lượng tử (giả định)', '+ a quantum computer (hypothetical)')],
      metrics: { year: 2026, digits: t('617 chữ số (2048 bit)', '617 digits (2048 bits)'), effort: t('ngắn, nếu máy tồn tại', 'short, if it existed') },
      added: ['quantum'], highlighted: ['n', 'quantum'],
      flows: [{ route: ['n', 'quantum'], kind: 'quantum', caption: t('thuật toán Shor', 'Shor’s algorithm') }],
    },
    {
      id: 'recap', chapter: chapter.recap, title: t('Tóm tắt', 'Recap'),
      body: [
        t('Phân tích thừa số là tìm kiếm. Phương pháp tốt hơn (bình phương Fermat, sàng bậc hai, sàng trường số) cùng nhiều máy hơn đã đẩy kỷ lục công khai từ 129 chữ số (1994) lên 250 chữ số (2020). 617 chữ số của RSA-2048 vẫn ngoài tầm với.',
          'Factoring is a search. Better methods (Fermat’s squares, the quadratic sieve, the number field sieve) plus more computers pushed public records from 129 digits in 1994 to 250 digits in 2020. RSA-2048’s 617 digits remain out of reach.'),
        t('Thất bại thực tế đến từ khóa để quá ngắn. Thuật toán Shor trên máy lượng tử tương lai là cách duy nhất đã biết để phá khóa 2048 bit.',
          'The real failures were keys left too short. Shor’s algorithm on a future quantum computer is the one known way to break 2048-bit keys.'),
      ],
      changes: [],
      metrics: { year: null, digits: t('617 chữ số (2048 bit)', '617 digits (2048 bits)'), effort: t('ngoài tầm với', 'beyond reach') },
      highlighted: ['n'], flows: [],
    },
  ],
};
