import { createPracticeModel, type DrillQuestion, type DrillScenario } from '@htw/simulation-engine/core/practice';
import { SeededRandom } from '@htw/simulation-engine/core/seeded-random';

const t = (vi: string, en: string) => ({ vi, en });
const tolerance = { factor: 1.25 };
const monthMinutes = 30 * 24 * 60;
const yearHours = 365 * 24;
const decimal = (n: number) => String(n).replace('.', ',');

function questions(seed: number): DrillQuestion[] {
  const random = new SeededRandom(seed);
  const pick = (...values: number[]) => values[Math.floor(random.next() * values.length)]!;
  // Count failures per 10,000 to keep small budgets exact before division.
  const down = pick(100, 50, 10, 5);
  const availability = (10000 - down) / 100;
  const parts = pick(3, 4, 5);
  const up = pick(95, 98, 99);
  const failure = (100 - up) / 100;
  const millions = pick(2, 5, 10, 40);
  const errors = pick(10, 5, 50);
  const success = (10000 - errors) / 100;
  const incident = pick(10, 15, 20, 30);
  const hours = t('giờ/năm', 'hours/year');
  return [
    {
      id: 'month', tolerance, answer: monthMinutes * down / 10000, unit: t('phút', 'minutes'),
      prompt: t(`Dịch vụ cần sẵn sàng ${decimal(availability)}% thời gian trong 30 ngày. Dịch vụ được phép ngừng tối đa bao nhiêu phút?`,
        `A service targets ${availability}% availability over 30 days. How many minutes of downtime are allowed?`),
      working: [
        t('30 ngày có 30 × 24 × 60 = 43200 phút.', '30 days contain 30 × 24 × 60 = 43200 minutes.'),
        t(`Phần được phép ngừng là ${decimal(down / 100)}%. Tính 43200 × ${down}/10000.`,
          `The downtime allowance is ${down / 100}%. Calculate 43200 × ${down}/10000.`),
      ],
    },
    {
      id: 'chain', tolerance, answer: yearHours * (1 - 0.999 ** parts), unit: hours,
      prompt: t(`Cả ${parts} thành phần độc lập đều phải hoạt động. Mỗi thành phần sẵn sàng 99,9% thời gian. Trong 365 ngày, dự kiến cả chuỗi không phục vụ được bao nhiêu giờ?`,
        `All ${parts} independent components must work. Each is available 99.9% of the time. How many hours of downtime do you expect for the chain in 365 days?`),
      working: [
        t(`Xác suất tất cả hoạt động là 0,999^${parts}.`, `All components work with probability 0.999^${parts}.`),
        t(`Chỉ cần một thành phần hỏng là chuỗi ngừng. Tính 8760 × (1 − 0,999^${parts}).`,
          `Any failure stops the chain. Calculate 8760 × (1 − 0.999^${parts}).`),
      ],
    },
    {
      id: 'pair', tolerance, answer: yearHours * failure ** 2, unit: hours,
      prompt: t(`Hai bản sao độc lập, mỗi bản sẵn sàng ${up}%. Một bản đủ phục vụ và chuyển đổi tức thì. Trong 365 ngày, dự kiến cả hai cùng ngừng bao nhiêu giờ?`,
        `Two independent replicas are each ${up}% available. Either can serve alone and failover is instant. How many hours in 365 days do you expect both to be down together?`),
      working: [
        t(`Mỗi bản ngừng ${100 - up}% thời gian. Xác suất cùng ngừng là ${decimal(failure)}².`,
          `Each is down ${100 - up}% of the time. The probability of simultaneous downtime is ${failure}².`),
        t('Nhân xác suất này với 8760 giờ trong năm.', 'Multiply this probability by the 8760 hours in a year.'),
      ],
    },
    {
      id: 'requests', tolerance, answer: millions * 100 * errors, unit: t('yêu cầu', 'requests'),
      prompt: t(`Trong ${millions} triệu yêu cầu thanh toán mỗi tháng, ít nhất ${decimal(success)}% phải thành công. Tối đa bao nhiêu yêu cầu được phép lỗi?`,
        `At least ${success}% of ${millions} million monthly checkout requests must succeed. How many failures are allowed?`),
      working: [
        t(`Cứ 10000 yêu cầu thì được phép lỗi ${errors} yêu cầu.`,
          `The target allows ${errors} failures per 10000 requests.`),
        t(`Nhân ${millions * 1000000} với ${errors}/10000. Đơn vị là yêu cầu.`,
          `Multiply ${millions * 1000000} by ${errors}/10000. The unit is requests.`),
      ],
    },
    {
      id: 'burn', tolerance, answer: incident / (monthMinutes / 1000) * 100, unit: t('%', '%'),
      prompt: t(`Mục tiêu sẵn sàng là 99,9% trong 30 ngày. Một sự cố làm dịch vụ ngừng hoàn toàn ${incident} phút. Sự cố dùng bao nhiêu phần trăm ngân sách lỗi?`,
        `The 30-day availability target is 99.9%. What percentage of the error budget does a ${incident}-minute total outage consume?`),
      working: [
        t('Ngân sách là 43200 × 0,001 = 43,2 phút.', 'The budget is 43200 × 0.001 = 43.2 minutes.'),
        t(`Chia ${incident} cho 43,2 rồi nhân 100. Mẫu số là số phút được phép ngừng.`,
          `Divide ${incident} by 43.2 and multiply by 100. The denominator is the allowed downtime.`),
      ],
    },
  ];
}

export const scenario: DrillScenario = {
  id: 'practice-nines', kind: 'drill', questions,
  brief: t('Dùng tháng 30 ngày và năm 365 ngày. Nhập số theo đơn vị từng câu. Bài nhận từ 80% đến 125% đáp án, kể cả hai đầu.',
    'Use 30-day months and 365-day years. Enter each answer in the indicated unit. The accepted range is 80% to 125% of the result, inclusive.'),
  takeaway: t('Trong chuỗi độc lập, nhân xác suất hoạt động. Với hai bản sao độc lập thay thế được nhau, nhân xác suất ngừng. Lỗi chung có thể làm mất lợi ích dự phòng.',
    'Multiply uptime probabilities for an independent chain and downtime probabilities for independent interchangeable replicas. Shared failures can erase the benefit of redundancy.'),
};

export const createModel = () => createPracticeModel(scenario);
