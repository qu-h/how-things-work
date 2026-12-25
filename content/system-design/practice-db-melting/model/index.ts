import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneEntity, SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const entities: SceneEntity[] = [
  { id: 'user', kind: 'client', x: 78, y: 160, label: t('Khách', 'Shopper') },
  { id: 'lb', kind: 'server', x: 252, y: 160, label: t('Cân bằng tải', 'Balancer') },
  { id: 'app', kind: 'server', x: 425, y: 160, label: t('Ứng dụng', 'App') },
  { id: 'app2', kind: 'server', x: 425, y: 55, label: t('Ứng dụng 2', 'App 2') },
  { id: 'app3', kind: 'server', x: 425, y: 265, label: t('Ứng dụng 3', 'App 3') },
  { id: 'db', kind: 'database', x: 630, y: 160, label: t('CSDL', 'Database') },
  { id: 'large', kind: 'database', x: 630, y: 160, label: t('CSDL ×2', 'Database ×2') },
  { id: 'cache', kind: 'cache', x: 630, y: 48, label: t('Bộ nhớ đệm', 'Cache') },
  { id: 'cdn', kind: 'server', x: 252, y: 45, label: t('CDN ảnh', 'Photo CDN') },
];
const legend = {
  hit: t('Đọc từ cache', 'Cache hit'), read: t('Truy vấn', 'Query'),
  fill: t('Ghi vào cache', 'Cache fill'), photo: t('Tải ảnh', 'Photo'),
};
function query(app = 'app', db = 'db'): SceneFlow {
  return { route: ['user', 'lb', app, db], kind: 'read', bounce: true,
    caption: db === 'large' ? t('Máy lớn hơn xử lý cùng truy vấn.', 'More capacity, same query.')
      : t('Mỗi lượt xem đều cần truy vấn.', 'Each view queries the database.') };
}
type Tone = PracticeFrame['values'][string]['tone'];
function gauge(value: string | SceneText, tone: Tone) {
  return { value: typeof value === 'string' ? t(value, value) : value, tone };
}
function frame(id: string, title: SceneText, flows: SceneFlow[], highlighted: string[],
  p95: number, db: number, app: number, cost: number, costTone: Tone): PracticeFrame {
  const visible = new Set(flows.flatMap(f => f.route));
  return {
    scene: {
      id, legend, entities: entities.filter(e => visible.has(e.id)), metrics: [],
      links: [['user', 'lb'], ['lb', 'app'], ['app', 'db'], ['app', 'large'], ['app', 'cache'],
        ['lb', 'app2'], ['app2', 'db'], ['lb', 'app3'], ['app3', 'db'], ['user', 'cdn']]
        .filter(([a,b]) => visible.has(a!) && visible.has(b!)) as [string, string][],
      steps: [{ id, title, chapter: title, body: [], changes: [], metrics: {}, flows, highlighted }],
    },
    values: {
      p95: gauge(p95 + ' ms', p95 <= 60 ? 'good' : 'bad'),
      db: gauge(db + '%', db >= 92 ? 'bad' : 'good'), app: gauge(app + '%', 'good'),
      cost: gauge(t(cost + ' USD/tháng', '$' + cost + '/mo'), costTone),
    },
  };
}
export const scenario: ChoiceScenario = {
  id: 'practice-db-melting', kind: 'incident',
  brief: t('Một trang tin lớn vừa giới thiệu cửa hàng. CPU cơ sở dữ liệu ở mức 92%, CPU ứng dụng chỉ 30%. Cứ 10 truy vấn thì 9 lần đọc đi đọc lại vài trăm sản phẩm.',
    'A news story sends shoppers to your store. Database CPU is at 92%, app CPU at just 30%. Nine in ten queries read the same few hundred products.'),
  ask: t('Bạn sẽ làm gì trước?', 'What would you change first?'),
  gauges: [
    { id: 'p95', label: t('Thời gian tải trang (p95)', 'Page load (p95)') },
    { id: 'db', label: t('CPU cơ sở dữ liệu', 'Database CPU') },
    { id: 'app', label: t('CPU mỗi máy ứng dụng', 'CPU per app server') },
    { id: 'cost', label: t('Chi phí tăng thêm', 'Added cost') },
  ],
  start: frame('start', t('Cơ sở dữ liệu quá tải', 'Overloaded database'), [query()], ['db'], 450, 92, 30, 0, 'none'),
  options: [
    {
      id: 'apps', text: t('Thêm hai máy ứng dụng', 'Add two app servers'), verdict: 'bad',
      outcome: frame('apps', t('Ba máy dùng chung CSDL', 'Three apps share one database'),
        [query(), query('app2'), query('app3')], ['app2', 'app3'], 470, 95, 10, 300, 'warn'),
      explanation: t('Ba máy chia nhau phần việc vốn chỉ dùng 30% CPU. Tất cả vẫn gửi truy vấn đến cùng một cơ sở dữ liệu, nên thời gian chờ vẫn cao.',
        'Three servers split a workload that used just 30% of one CPU. Their queries still queue at the same database, so pages remain slow.'),
    },
    {
      id: 'large', text: t('Tăng gấp đôi năng lực máy CSDL', 'Double database capacity'), verdict: 'ok',
      outcome: frame('large', t('Máy lớn hơn', 'Larger machine'), [query('app', 'large')], ['large'], 60, 46, 30, 800, 'bad'),
      explanation: t('CPU giảm còn 46% và trang tải nhanh hơn. Nhưng máy vẫn xử lý từng lượt đọc lặp lại. Nếu lưu lượng tăng gấp đôi, bạn có thể lại gặp giới hạn cũ.',
        'CPU drops to 46% and pages speed up. Every duplicate read still runs. Another doubling of traffic could use up that extra capacity.'),
    },
    {
      id: 'cache', text: t('Lưu sản phẩm vào cache trong RAM', 'Cache products in memory'), verdict: 'best',
      outcome: frame('cache', t('Đọc qua cache', 'Cache-assisted reads'), [
        { kind: 'hit', route: ['user', 'lb', 'app', 'cache'], bounce: true, rate: 2,
          caption: t('80% lượt đọc có sẵn dữ liệu.', '80% of reads find a cached value.') },
        { ...query(), rate: 0.5, caption: t('20% lượt đọc cần CSDL.', '20% of reads reach the database.') },
        { kind: 'fill', route: ['app', 'cache'], rate: 0.5,
          caption: t('Lưu kết quả sau khi đọc từ CSDL.', 'Store the result after a miss.') },
      ], ['cache'], 40, 25, 32, 120, 'good'),
      explanation: t('Cache trả lời 80% lượt đọc nên CPU cơ sở dữ liệu giảm còn 25% trong kịch bản này. Khi sản phẩm thay đổi, hãy xóa bản đệm và đặt thời hạn lưu (TTL) để hạn chế dữ liệu cũ.',
        'Memory serves 80% of reads, bringing database CPU to 25% here. Invalidate the entry on product updates and use a time to live (TTL) to limit staleness.'),
    },
    {
      id: 'cdn', text: t('Phân phối ảnh qua CDN', 'Serve photos from a CDN'), verdict: 'bad',
      outcome: frame('cdn', t('Tách luồng ảnh', 'Separate photo delivery'), [query(), {
        kind: 'photo', route: ['user', 'cdn'], bounce: true,
        caption: t('Ảnh đến từ máy gần khách.', 'Photos come from a nearby server.'),
      }], ['cdn'], 440, 92, 28, 40, 'good'),
      explanation: t('Mạng phân phối nội dung (CDN) giúp tải ảnh nhanh hơn. Trang vẫn chờ truy vấn thông tin sản phẩm, CPU cơ sở dữ liệu vẫn ở mức 92%.',
        'The content delivery network speeds up photos. The page still waits for product data and database CPU stays at 92%.'),
    },
  ],
  takeaway: t('Tìm nơi đang quá tải rồi giảm phần việc lặp lại ở đó.', 'Locate the bottleneck and remove repeated work there.'),
};
export const createModel = () => createPracticeModel(scenario);
