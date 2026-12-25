import { createPracticeModel, type DrillQuestion, type DrillScenario } from '@htw/simulation-engine/core/practice';
import { SeededRandom } from '@htw/simulation-engine/core/seeded-random';

const t = (vi: string, en: string) => ({ vi, en });
const tolerance = { factor: 1.25 };

function questions(seed: number): DrillQuestion[] {
  const random = new SeededRandom(seed);
  const pick = (...values: number[]) => values[Math.floor(random.next() * values.length)]!;
  const rate = pick(200, 350, 500, 800);
  const ms = pick(50, 120, 200, 500);
  const capacity = pick(500, 1000, 2000);
  const peak = capacity * pick(3, 6, 12);
  const target = capacity * 0.65;
  const calls = pick(10, 30, 50, 100);
  const fast = 0.99 ** calls;
  const hits = pick(70, 80, 90, 95);
  const misses = 100 - hits;
  const km = pick(1000, 4000, 6000, 12000);
  return [
    {
      id: 'flight', tolerance, answer: rate * ms / 1000, unit: t('yêu cầu', 'requests'),
      prompt: t(`Ở trạng thái ổn định, dịch vụ hoàn tất ${rate} yêu cầu/s. Mỗi yêu cầu ở trong hệ thống trung bình ${ms} ms. Trung bình có bao nhiêu yêu cầu chưa hoàn tất?`,
        `A steady service completes ${rate} requests/s. Each spends ${ms} ms in the system on average. How many requests are in flight on average?`),
      working: [
        t(`Đổi ${ms} ms thành ${ms}/1000 giây.`, `Convert ${ms} ms to ${ms}/1000 seconds.`),
        t(`Nhân thông lượng với thời gian lưu lại, kể cả chờ đợi: ${rate} × ${ms}/1000.`,
          `Multiply throughput by time in the system, including waits: ${rate} × ${ms}/1000.`),
      ],
    },
    {
      id: 'headroom', tolerance, answer: Math.ceil(peak / target), unit: t('máy', 'servers'),
      prompt: t(`Một máy xử lý tối đa ${capacity} yêu cầu/s. Chia đều tải đỉnh ${peak} yêu cầu/s, cần tối thiểu bao nhiêu máy để mỗi máy dùng tối đa 65% công suất?`,
        `One server handles up to ${capacity} requests/s. With a peak of ${peak} requests/s split evenly, how many servers keep utilization at or below 65%?`),
      working: [
        t(`Mỗi máy nhận tối đa ${capacity} × 65% = ${target} yêu cầu/s.`,
          `Allow ${capacity} × 65% = ${target} requests/s per server.`),
        t(`Chia ${peak} cho ${target} rồi làm tròn lên để giữ đủ công suất dự phòng.`,
          `Divide ${peak} by ${target} and round up to preserve headroom.`),
      ],
    },
    {
      id: 'tail', tolerance, answer: (1 - fast) * 100, unit: t('%', '%'),
      prompt: t(`Trang chờ đủ ${calls} yêu cầu độc lập. Mỗi yêu cầu có 1% khả năng bị chậm. Bao nhiêu phần trăm lượt tải gặp ít nhất một yêu cầu chậm?`,
        `A page waits for all ${calls} independent requests. Each has a 1% chance of being slow. What percentage of loads encounter at least one slow request?`),
      working: [
        t(`Xác suất tất cả đều nhanh là 0,99^${calls} ≈ ${fast.toFixed(4).replace('.', ',')}.`,
          `All are fast with probability 0.99^${calls} ≈ ${fast.toFixed(4)}.`),
        t('Lấy 1 trừ xác suất này rồi nhân 100 để đổi sang phần trăm.',
          'Subtract that probability from 1 and multiply by 100 for a percentage.'),
      ],
    },
    {
      id: 'cache', tolerance, answer: (hits + misses * 20) / 100, unit: t('ms', 'ms'),
      prompt: t(`Có ${hits}% lượt đọc trúng bộ nhớ đệm và mất 1 ms. Mỗi lượt trượt mất tổng cộng 20 ms. Một lượt đọc mất trung bình bao lâu?`,
        `Cache hits account for ${hits}% of reads and take 1 ms. Each miss takes 20 ms in total. What is the mean read time?`),
      working: [
        t(`Trong 100 lượt, ${hits} lượt trúng mất ${hits} ms và ${misses} lượt trượt mất ${misses * 20} ms.`,
          `Per 100 reads, ${hits} hits take ${hits} ms and ${misses} misses take ${misses * 20} ms.`),
        t('Cộng hai tổng thời gian rồi chia cho 100 lượt.', 'Add both totals and divide by 100 reads.'),
      ],
    },
    {
      id: 'fibre', tolerance, answer: km * 2 / 200, unit: t('ms', 'ms'),
      prompt: t(`Cáp quang dài ${km} km một chiều. Tín hiệu đi được 200 km/ms. Chỉ tính thời gian lan truyền, một vòng đi và về mất bao lâu?`,
        `A fibre link spans ${km} km each way. Signals travel at 200 km/ms. How long does a round trip take from propagation alone?`),
      working: [
        t(`Hai chiều dài tổng cộng ${2 * km} km.`, `Both directions cover ${2 * km} km in total.`),
        t('Chia cho 200 km/ms. Xử lý và xếp hàng sẽ làm tăng độ trễ thực tế.',
          'Divide by 200 km/ms. Processing and queues add to real latency.'),
      ],
    },
  ];
}

export const scenario: DrillScenario = {
  id: 'practice-latency-math', kind: 'drill', questions,
  brief: t('Tính riêng từng câu theo đơn vị đã cho. Bài nhận từ 80% đến 125% kết quả đúng, kể cả hai đầu.',
    'Solve each question separately in the indicated unit. Answers from 80% to 125% of the result count, including both endpoints.'),
  takeaway: t('Thông lượng nhân thời gian cho số yêu cầu đang xử lý hoặc chờ. Khi trang đợi nhiều nhánh, hãy tính xác suất tất cả đều nhanh trước.',
    'Throughput times latency gives the number waiting or running. When a page waits for many calls, start with the chance that all are fast.'),
};

export const createModel = () => createPracticeModel(scenario);
