import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
function frame(id: string, title: SceneText): PracticeFrame {
  const down = id === 'lb' || id === 'db';
  const count = id === 'lb' ? 0 : id === 'a' || id === 'b' ? 1 : 2;
  const flows: SceneFlow[] = id === 'lb'
    ? [{ route: ['user', 'lb'], kind: 'fail', caption: t('Không vào được hệ thống.', 'Entry unreachable.') }]
    : ['a', 'b'].filter(app => app !== id).map(app => ({
      route: ['user', 'lb', app, 'db'], bounce: !down, rate: 2.8 / count,
      kind: down ? 'fail' : 'read',
      caption: down ? t('Truy vấn thất bại.', 'Query failed.') : t('Trả dữ liệu.', 'Data returned.'),
    }));
  return {
    scene: {
      id, legend: { read: t('Đọc', 'Read'), fail: t('Thất bại', 'Failure') },
      entities: [
        { id: 'user', kind: 'client', x: 80, y: 155, label: t('Khách', 'Client') },
        { id: 'lb', kind: 'server', x: 250, y: 155, label: t('Cân bằng tải', 'Balancer') },
        { id: 'a', kind: 'server', x: 430, y: 75, label: t('Máy A', 'App A') },
        { id: 'b', kind: 'server', x: 430, y: 235, label: t('Máy B', 'App B') },
        { id: 'db', kind: 'database', x: 630, y: 155, label: t('CSDL', 'Database') },
      ],
      links: [['user', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'db'], ['b', 'db']],
      metrics: [],
      steps: [{ id, title, chapter: title, body: [], changes: [], metrics: {}, flows,
        highlighted: id === 'start' ? [] : [id] }],
    },
    values: {
      ok: down ? { value: t('0%', '0%'), tone: 'bad' } : { value: t('100%', '100%'), tone: 'good' },
      servers: { value: t(count + ' trên 2', count + ' of 2'), tone: count === 2 ? 'good' : count ? 'warn' : 'bad' },
    },
  };
}

function appFailure(id: 'a' | 'b', survivor: string) {
  const text = t('Máy ứng dụng ', 'App server ');
  return {
    id, text: t(text.vi + id.toUpperCase(), text.en + id.toUpperCase()), verdict: 'bad' as const,
    outcome: frame(id, t('Chỉ còn máy ' + survivor, 'Only ' + survivor + ' remains')),
    explanation: t('Sau khi kiểm tra sức khỏe, bộ cân bằng tải chuyển mọi yêu cầu sang máy ' + survivor + '. Máy này đủ sức gánh toàn tải.',
      'Health checks redirect traffic to ' + survivor + ', which has enough spare capacity to serve everyone.'),
  };
}

export const scenario: ChoiceScenario = {
  id: 'practice-spof', kind: 'spot',
  brief: t('Một máy sẽ hỏng. Mỗi máy ứng dụng đủ sức phục vụ mọi khách và cần cơ sở dữ liệu (CSDL) cho từng yêu cầu.',
    'One machine will fail. Either app can serve everyone and needs the database for every request.'),
  ask: t('Hai nút nào có thể làm sập cả trang? Thử từng nút.', 'Which two failures stop the site? Try one at a time.'),
  gauges: [
    { id: 'ok', label: t('Yêu cầu thành công', 'Requests answered') },
    { id: 'servers', label: t('Máy ứng dụng nhận tải', 'Apps receiving traffic') },
  ],
  start: frame('start', t('Hai tuyến hoạt động', 'Two working paths')),
  options: [
    { id: 'lb', text: t('Bộ cân bằng tải', 'Load balancer'), verdict: 'best',
      outcome: frame('lb', t('Mất cổng vào', 'Entry point down')),
      explanation: t('Cả hai máy còn chạy nhưng khách không đến được máy nào. Có thể dùng bộ cân bằng tải dự phòng tiếp quản IP ảo.',
        'Both apps are healthy but unreachable. A standby balancer could take over the virtual IP.') },
    appFailure('a', 'B'), appFailure('b', 'A'),
    { id: 'db', text: t('Cơ sở dữ liệu', 'Database'), verdict: 'best',
      outcome: frame('db', t('Không đọc được dữ liệu', 'Reads fail')),
      explanation: t('Cả A và B nhận tải nhưng đều không truy vấn được. Cần bản sao đồng bộ dữ liệu và cơ chế chuyển sang bản sao khi xảy ra lỗi.',
        'Both apps receive requests but neither can query data. Replicate the database and provide a failover path.') },
  ],
  takeaway: t('Tìm nút bắt buộc mà không tuyến nào đi vòng được.', 'Look for a required node that no path can bypass.'),
};

export const createModel = () => createPracticeModel(scenario);
