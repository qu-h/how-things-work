import { createPracticeModel, type DrillQuestion, type DrillScenario } from '@htw/simulation-engine/core/practice';
import { SeededRandom } from '@htw/simulation-engine/core/seeded-random';

const t = (vi: string, en: string) => ({ vi, en });
const tolerance = { factor: 2 };
const same = (value: string) => t(value, value);

function questions(seed: number): DrillQuestion[] {
  const random = new SeededRandom(seed);
  const pick = (...values: number[]) => values[Math.floor(random.next() * values.length)]!;
  const users = pick(2, 5, 10, 20, 50), requests = pick(10, 20, 40, 50);
  const daily = users * requests * 1e6;
  const average = pick(800, 1500, 2300, 4000), capacity = pick(500, 1000, 2000);
  const peak = average * 3;
  const servers = Math.ceil(peak * 1.3 / capacity);
  const photos = pick(200000, 500000, 1000000, 2000000), size = pick(0.5, 2, 5);
  const gb = photos * size / 1000;
  const viewers = pick(1, 5, 10), views = pick(20, 50, 100), kb = pick(100, 200, 500);
  const mb = viewers * views * kb * 1000;
  const profiles = pick(5, 10, 50, 200), profileSize = pick(1, 2, 4);
  return [
    {
      id: 'requests', tolerance, answer: daily / 86400, unit: t('yêu cầu/s', 'requests/s'),
      prompt: t(`Mỗi ngày có ${users} triệu người dùng, mỗi người gửi ${requests} yêu cầu. Trung bình mỗi giây có bao nhiêu yêu cầu?`,
        `${users} million daily users each send ${requests} requests a day. What is the average request rate per second?`),
      working: [
        t(`${users} triệu × ${requests} = ${daily} yêu cầu/ngày.`, `${users} million × ${requests} = ${daily} requests/day.`),
        t(`Chia ${daily} cho 24 × 3600 = 86400 giây.`, `Divide ${daily} by 24 × 3600 = 86400 seconds.`),
      ],
    },
    {
      id: 'servers', tolerance, answer: servers, unit: t('máy', 'servers'),
      prompt: t(`Trung bình ${average} yêu cầu/s, cao điểm gấp ba. Mỗi máy chịu được ${capacity} yêu cầu/s. Cần bao nhiêu máy nếu cộng thêm 30% vào tải đỉnh?`,
        `Average traffic is ${average} requests/s and peaks at triple that. Each server handles ${capacity} requests/s. How many servers cover peak demand plus 30%?`),
      working: [
        t(`Đỉnh tải là ${average} × 3 = ${peak} yêu cầu/s.`, `Peak demand is ${average} × 3 = ${peak} requests/s.`),
        t(`Tính ${peak} × 1,3 ÷ ${capacity}, rồi làm tròn lên thành ${servers} máy.`,
          `Compute ${peak} × 1.3 ÷ ${capacity}, then round up to ${servers} servers.`),
      ],
    },
    {
      id: 'storage', tolerance, answer: gb * 365 / 1000, unit: same('TB'),
      prompt: t(`Mỗi ngày có ${photos} ảnh mới, mỗi ảnh ${String(size).replace('.', ',')} MB. Lưu 365 ngày cần bao nhiêu TB trước khi nhân bản?`,
        `Each day brings ${photos} new photos of ${size} MB each. How many TB hold 365 days before replication?`),
      working: [
        t(`Nhân số ảnh với kích thước rồi chia 1000 để được ${gb} GB/ngày.`,
          `Multiply photo count by size and divide by 1000 to get ${gb} GB/day.`),
        same(`${gb} × 365 ÷ 1000 = ${gb * 365 / 1000} TB`),
      ],
    },
    {
      id: 'bandwidth', tolerance, answer: mb / 86400, unit: same('MB/s'),
      prompt: t(`${viewers} triệu người mỗi ngày xem ${views} ảnh thu nhỏ mỗi người, mỗi ảnh ${kb} KB. Trung bình máy chủ gửi đi bao nhiêu MB mỗi giây?`,
        `${viewers} million people each view ${views} thumbnails a day at ${kb} KB each. What is the average outgoing rate in MB/s?`),
      working: [
        t(`${viewers} triệu × ${views} × ${kb} KB = ${mb} MB/ngày.`,
          `${viewers} million × ${views} × ${kb} KB = ${mb} MB/day.`),
        t('Chia cho 86400 giây. Chỉ nhân thêm 8 nếu cần đổi byte sang bit.',
          'Divide by 86400 seconds. Multiply by eight only if converting bytes to bits.'),
      ],
    },
    {
      id: 'memory', tolerance, answer: profiles * profileSize, unit: same('GB'),
      prompt: t(`Cache giữ ${profiles} triệu hồ sơ, mỗi hồ sơ ${profileSize} KB. Riêng dữ liệu hồ sơ chiếm bao nhiêu GB RAM?`,
        `A cache holds ${profiles} million profiles of ${profileSize} KB each. How many GB of RAM does the profile data alone occupy?`),
      working: [
        t('Một triệu KB bằng 1 GB theo hệ thập phân.', 'One million KB equals 1 GB in decimal units.'),
        same(`${profiles} × ${profileSize} = ${profiles * profileSize} GB`),
      ],
    },
  ];
}

export const scenario: DrillScenario = {
  id: 'practice-napkin', kind: 'drill', questions,
  brief: t('Ước tính năm đại lượng độc lập theo đơn vị thập phân. Nhập số không tách hàng nghìn. Từ một nửa đến gấp đôi kết quả đều được chấp nhận.',
    'Estimate five independent quantities in decimal units. Enter numbers without thousands separators. Half to twice the reference value counts, including both endpoints.'),
  takeaway: t('Ghi đơn vị ở mỗi bước. Khi cấp máy thật, hãy kiểm tra tải đỉnh và làm tròn lên dù bài ước tính cho phép sai số lớn.',
    'Track units throughout. When provisioning, verify peak load and round up even though rough estimates allow a wide margin.'),
};
export const createModel = () => createPracticeModel(scenario);
