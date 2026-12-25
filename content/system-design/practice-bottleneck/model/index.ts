import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const labels = {
  lb: t('Bộ cân bằng tải', 'Load balancer'),
  a: t('Máy ứng dụng A', 'App server A'),
  b: t('Máy ứng dụng B', 'App server B'),
  db: t('Cơ sở dữ liệu', 'Database'),
};
type Target = keyof typeof labels;

function frame(id: Target | 'start'): PracticeFrame {
  const clear = id === 'db';
  const title: SceneText = id === 'start' ? t('Tải ban đầu', 'Initial load') : labels[id];
  function load(node: Target, vi: string, en: string, busy: number) {
    const suffix = ' ' + (id === node ? busy / 2 : busy) + '%';
    return t(vi + suffix, en + suffix);
  }
  const flows: SceneFlow[] = ['a', 'b'].map(app => ({
    route: ['user', 'lb', app, 'db'], bounce: true,
    kind: clear ? 'read' : 'slow', rate: clear ? 1 : 0.5,
    caption: clear ? t('Hàng đợi đã tan.', 'Queue drained.') : t('Truy vấn phải chờ.', 'Queries queue up.'),
  }));
  return {
    scene: {
      id, legend: { slow: t('Chờ', 'Waiting'), read: t('Đọc', 'Read') },
      entities: [
        { id: 'user', kind: 'client', x: 80, y: 155, label: t('Khách', 'Client') },
        { id: 'lb', kind: 'server', x: 250, y: 155, label: load('lb', 'Chia tải', 'LB', 12) },
        { id: 'a', kind: 'server', x: 430, y: 75, label: load('a', 'Máy A', 'App A', 38) },
        { id: 'b', kind: 'server', x: 430, y: 235, label: load('b', 'Máy B', 'App B', 38) },
        { id: 'db', kind: 'database', x: 630, y: 155, label: load('db', 'CSDL', 'DB', 96) },
      ],
      links: [['user', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'db'], ['b', 'db']],
      metrics: [],
      steps: [{ id, title, chapter: title, body: [], changes: [], metrics: {}, flows,
        highlighted: id === 'start' ? [] : [id] }],
    },
    values: {
      p99: clear ? { value: t('190 ms', '190 ms'), tone: 'good' } : { value: t('1,4 s', '1.4 s'), tone: 'bad' },
      rps: { value: t('480 yêu cầu/s', '480 requests/s'), tone: clear ? 'good' : 'warn' },
      busiest: clear ? { value: t('48%', '48%'), tone: 'good' } : { value: t('96%', '96%'), tone: 'bad' },
    },
  };
}

function upgrade(id: Target, explanation: SceneText): ChoiceScenario['options'][number] {
  return { id, text: labels[id], verdict: id === 'db' ? 'best' : 'bad', explanation, outcome: frame(id) };
}

export const scenario: ChoiceScenario = {
  id: 'practice-bottleneck', kind: 'spot',
  brief: t('Lưu lượng tăng một phần ba, độ trễ tăng gấp bảy. Sơ đồ ghi mức sử dụng từng nút, kể cả cơ sở dữ liệu (CSDL).',
    'Traffic grew by a third and latency rose sevenfold. Each node shows utilization, including the load balancer (LB) and database (DB).'),
  ask: t('Bạn sẽ tăng gấp đôi công suất của nút nào để giảm p99?', 'Which one node would you double to cut p99?'),
  gauges: [
    { id: 'p99', label: t('Độ trễ p99', 'Latency (p99)') },
    { id: 'rps', label: t('Thông lượng', 'Throughput') },
    { id: 'busiest', label: t('Mức sử dụng cao nhất', 'Peak node utilization') },
  ],
  start: frame('start'),
  options: [
    upgrade('lb', t('Bộ cân bằng tải giảm từ 12% xuống 6%. Tất cả yêu cầu vẫn phải chờ ở CSDL.',
      'Balancer utilization drops from 12% to 6%. Requests still wait at the database.')),
    upgrade('a', t('A chỉ dùng 38% công suất ban đầu. Nâng cấp A không giảm số truy vấn chờ ở CSDL.',
      'A was only 38% busy. A larger A sends just as many queries to the database queue.')),
    upgrade('b', t('B giảm từ 38% xuống 19% nhưng cả hai máy vẫn dùng chung CSDL đang bận tới 96%.',
      'B falls from 38% to 19%, but both apps still share a database at 96% utilization.')),
    upgrade('db', t('Ở mức 96%, các đợt tải dồn lại thành hàng đợi. Với cùng lượng truy vấn, CSDL lớn gấp đôi chỉ bận 48% và p99 giảm còn 190 ms.',
      'At 96%, bursts build a queue. Double capacity brings the database to 48% on the same queries and p99 falls to 190 ms.')),
  ],
  takeaway: t('Tìm nơi yêu cầu phải chờ trước khi nâng cấp. Tốc độ chấm minh họa độ trễ, thông lượng vẫn là 480 yêu cầu/s.',
    'Find where requests wait before spending. Dot speed illustrates delay. Throughput stays at 480 requests/s.'),
};

export const createModel = () => createPracticeModel(scenario);
