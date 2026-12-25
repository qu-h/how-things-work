import { createPracticeModel, type ChoiceScenario, type PracticeFrame } from '@htw/simulation-engine/core/practice';
import type { SceneFlow, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
type Target = 'sess' | 'files' | 'db' | 'lb';
const labels = {
  sess: t('Phiên đăng nhập', 'Sessions'), files: t('Tệp tải lên', 'Uploads'),
  db: t('Cơ sở dữ liệu', 'Database'), lb: t('Bộ cân bằng tải', 'Load balancer'),
};

function frame(id: Target | 'start', fresh: SceneText, gone: SceneText): PracticeFrame {
  const local = id === 'sess' || id === 'files';
  const tone = id === 'start' ? 'none' : local ? 'bad' : 'good';
  const title = id === 'start' ? t('Thêm máy B', 'Adding B') : labels[id];
  const flows: SceneFlow[] = [];
  if (id === 'start' || local) {
    for (const key of ['sess', 'files']) {
      if (id !== 'start' && key !== id) continue;
      flows.push({ route: ['user', 'lb', 'a', key], kind: 'save',
        caption: key === 'sess' ? t('A giữ phiên trong RAM.', 'A holds the session in RAM.')
          : t('A lưu ảnh trên đĩa tạm.', 'A saves the avatar to temporary disk.') });
    }
  }
  if (local) {
    flows.push({ route: ['user', 'lb', 'b'], kind: 'fail',
      caption: id === 'sess' ? t('B không tìm thấy phiên.', 'B cannot find the session.')
        : t('B thiếu ảnh.', 'B cannot find the avatar.') });
  } else {
    flows.push({ route: id === 'lb' ? ['user', 'lb', 'b'] : ['user', 'lb', 'b', 'db'],
      kind: 'read', bounce: true, caption: id === 'lb' ? t('B tiếp nhận yêu cầu.', 'B accepts traffic.')
        : t('B đọc dữ liệu chung.', 'B reads shared data.') });
  }
  return {
    scene: {
      id, metrics: [],
      legend: { save: t('Lưu tại A', 'Save on A'), fail: t('Thiếu dữ liệu', 'Missing data'), read: t('Phục vụ', 'Serve') },
      entities: [
        { id: 'user', kind: 'client', x: 78, y: 160, label: t('An', 'An') },
        { id: 'lb', kind: 'server', x: 245, y: 160, label: t('Cân bằng tải', 'Balancer') },
        { id: 'a', kind: 'server', x: 418, y: 83, label: t('Máy A', 'App A') },
        { id: 'b', kind: 'server', x: 418, y: 248, label: t('Máy B mới', 'New app B') },
        { id: 'sess', kind: 'cache', x: 624, y: 40, label: t('Phiên · RAM A', 'Session · A') },
        { id: 'files', kind: 'device', x: 624, y: 122, label: t('Ảnh · đĩa A', 'Avatar · A') },
        { id: 'db', kind: 'database', x: 624, y: 248, label: t('CSDL chung', 'Shared DB') },
      ],
      links: [['user', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'sess'], ['a', 'files'], ['a', 'db'], ['b', 'db']],
      steps: [{ id, title, chapter: title, body: [], changes: [], metrics: {}, flows,
        highlighted: id === 'start' ? [] : [id] }],
    },
    values: { fresh: { value: fresh, tone }, gone: { value: gone, tone } },
  };
}

function inspect(id: Target, fresh: SceneText, gone: SceneText, explanation: SceneText): ChoiceScenario['options'][number] {
  return { id, text: labels[id], verdict: id === 'sess' || id === 'files' ? 'best' : 'bad',
    outcome: frame(id, fresh, gone), explanation };
}

export const scenario: ChoiceScenario = {
  id: 'practice-pinned-state', kind: 'spot',
  brief: t('Tải buổi tối tăng gấp ba. Lúc 18 giờ, máy B gia nhập. Đến nửa đêm, máy A và đĩa tạm có thể bị thu hồi.',
    'Traffic triples each evening. B joins at 6 pm. At midnight A and its temporary disk may be removed.'),
  ask: t('Hai thành phần nào buộc An quay lại máy A? Thử từng thành phần.',
    'Which two components tie An to A? Explore them one at a time.'),
  gauges: [
    { id: 'fresh', label: t('Máy B khi mới chạy', 'B at startup') },
    { id: 'gone', label: t('Khi thu hồi máy A', 'When A retires') },
  ],
  start: frame('start', t('?', '?'), t('?', '?')),
  options: [
    inspect('sess', t('Không có phiên', 'No sessions'), t('Người dùng của A bị đăng xuất', 'A’s users are signed out'),
      t('Thông tin đăng nhập và giỏ hàng của An chỉ ở RAM của A. B yêu cầu đăng nhập lại. Hãy chuyển phiên sang kho dùng chung.',
        'An’s login and cart live only in A’s memory. B asks An to sign in again. Move sessions to a shared store.')),
    inspect('files', t('Không có tệp', 'No files'), t('Mất tệp đã tải lên A', 'A’s uploads are lost'),
      t('B không đọc được ảnh đại diện trên đĩa tạm của A. Thu hồi A sẽ xóa bản duy nhất. Hãy dùng kho đối tượng chung.',
        'B cannot read the avatar on A’s temporary disk. Removing A destroys the only copy. Use shared object storage.')),
    inspect('db', t('Đọc được mọi bản ghi', 'All records available'), t('Không mất bản ghi', 'No records lost'),
      t('Cơ sở dữ liệu chạy riêng. Cả A và B đều đọc được cùng các bản ghi nên khách không phụ thuộc vào A.',
        'The database runs separately. Both apps read the same records, so clients need no particular app server.')),
    inspect('lb', t('Nhận một phần tải', 'A share of traffic'), t('Máy còn lại nhận tải', 'Remaining servers take over'),
      t('Bộ cân bằng tải gửi yêu cầu đến các máy khỏe. Nó chuyển được yêu cầu sang B nhưng không chuyển theo RAM hay tệp của A.',
        'The balancer routes requests to healthy servers. It can redirect traffic to B without transferring A’s memory or files.')),
  ],
  takeaway: t('Dữ liệu cần cho yêu cầu sau phải còn truy cập được khi thay máy.',
    'Keep data needed by future requests accessible across server replacements.'),
};

export const createModel = () => createPracticeModel(scenario);
