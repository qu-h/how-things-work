import type { SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const phone = { route: ['phone', 'api'], kind: 'request', bounce: true };
const profile = { ...phone, caption: t('Mở hồ sơ', 'Open profile') };
const rest = ['GET /users/42', 'GET /users/42/posts', 'GET /users/42/followers'].map(
  path => ({ ...phone, caption: t(path, path) }),
);
const users = { route: ['api', 'users'], kind: 'read', bounce: true, caption: t('Tên, ảnh và số người theo dõi', 'Name, avatar and follower count') };
const posts = { route: ['api', 'posts'], kind: 'read', bounce: true, caption: t('Ba bài mới nhất', 'Three latest posts') };
const query = { ...phone, caption: t('Chọn trường bằng GraphQL', 'Select fields with GraphQL') };
const internal = [query, { ...users, kind: 'rpc' }, { ...posts, kind: 'rpc' }];
const compact = { trips: 1, payload: t('3 KB', '3 KB'), screenMs: 130, unused: 0 };
const full = { trips: 3, payload: t('48 KB', '48 KB'), screenMs: 210, unused: 94 };
const design = t('Thiết kế', 'Design');
const cost = t('Chi phí', 'Cost');

export const scene: SceneLesson = {
  id: 'apis',
  entities: [
    { id: 'phone', kind: 'client', label: t('Điện thoại', 'Phone'), x: 90, y: 160 },
    { id: 'api', kind: 'server', label: t('Cổng API', 'API gateway'), x: 340, y: 160 },
    { id: 'users', kind: 'server', label: t('Người dùng', 'Users'), x: 610, y: 65 },
    { id: 'posts', kind: 'server', label: t('Bài viết', 'Posts'), x: 610, y: 255 },
  ],
  links: [['phone', 'api'], ['api', 'users'], ['api', 'posts']],
  legend: {
    request: t('Yêu cầu', 'Request'), read: t('Tra cứu', 'Lookup'),
    rpc: t('Gọi gRPC', 'gRPC call'), heavy: t('Truy vấn nặng', 'Heavy query'),
  },
  metrics: [
    { id: 'trips', label: t('Lượt khứ hồi từ máy khách', 'Client round trips'), direction: 'lower', max: 3 },
    { id: 'payload', label: t('Dữ liệu trả về', 'Response size'), direction: 'neutral' },
    { id: 'screenMs', label: t('Thời gian mở hồ sơ', 'Profile load time'), direction: 'lower', unit: ' ms', max: 3800 },
    { id: 'unused', label: t('Dữ liệu thừa', 'Unused data'), direction: 'lower', unit: '%', max: 100 },
  ],
  steps: [
    {
      id: 'contract', chapter: design, title: t('Điện thoại cần biết gì?', 'What does the phone need?'),
      body: [t('Ứng dụng cần tên, ảnh, ba bài mới nhất và số người theo dõi. Hợp đồng API quy định địa chỉ, dữ liệu gửi đi và cấu trúc phản hồi JSON qua HTTPS.',
        'The app needs a name, avatar, three recent posts and a follower count. The API contract defines addresses, inputs and the shape of JSON responses over HTTPS.')],
      changes: [t('+ Thống nhất dữ liệu cần hiển thị', '+ Agree on the display fields')],
      visible: ['phone', 'api'], flows: [profile], metrics: { trips: null, payload: null, screenMs: null, unused: null },
    },
    {
      id: 'rest', chapter: design, title: t('Ba tài nguyên REST', 'Three REST resources'),
      body: [t('Máy khách dùng GET để đọc từng địa chỉ. Phản hồi có thể lưu đệm nếu chính sách HTTP cho phép. Tổng cộng 48 KB nhưng chỉ khoảng 3 KB xuất hiện trên màn hình.',
        'The client reads each address with GET. HTTP policy may allow caching. Of 48 KB returned, only about 3 KB appear on screen.')],
      changes: [t('+ Ba lượt đọc riêng', '+ Three separate reads')],
      flows: rest, metrics: full, highlighted: ['api'],
    },
    {
      id: 'mobile', chapter: cost, title: t('Ba lần chờ liên tiếp', 'Three consecutive waits'),
      body: [t('Trên mạng di động giả định, ứng dụng chờ từng phản hồi rồi mới gửi yêu cầu tiếp theo. Dung lượng giữ nguyên nhưng thời gian tăng gấp đôi.',
        'On the simulated mobile link the app waits for each reply before sending the next request. Bytes stay constant while load time doubles.')],
      changes: [t('~ Đổi đường truyền', '~ Switch network')],
      flows: rest.map(flow => ({ ...flow, rate: 0.5 })), metrics: { ...full, screenMs: 420 }, highlighted: ['phone'],
    },
    {
      id: 'graphql', chapter: design, title: t('Một truy vấn, hai nhánh', 'One query, two branches'),
      body: [t('GraphQL cho phép ứng dụng chọn trường theo lược đồ. Cổng ghép dữ liệu từ hai dịch vụ thành một phản hồi cho điện thoại.',
        'GraphQL lets the app select fields from a schema. The gateway combines data from two services into one reply to the phone.')],
      changes: [t('− Bỏ hai lượt khứ hồi bên ngoài', '− Remove two external round trips')],
      added: ['users', 'posts'], flows: [query, users, posts], metrics: { ...compact, screenMs: 140 },
    },
    {
      id: 'nested', chapter: cost, title: t('Danh sách lồng nhau', 'Nested lists'),
      body: [t('Truy vấn lần theo nhiều tầng người theo dõi rồi lấy bài của từng người. Mọi trường đều được yêu cầu nhưng máy chủ phải xử lý rất nhiều bản ghi.',
        'The query follows several levels of followers and fetches posts for each person. Every field was requested, yet the server processes a huge number of records.')],
      callout: { kind: 'warn', text: t('Giới hạn độ sâu, số mục mỗi trang và tổng chi phí truy vấn.', 'Limit depth, page size and total query cost.') },
      changes: [t('+ Mở rộng danh sách ở mỗi tầng', '+ Expand lists at each level')],
      highlighted: ['users'], flows: [query, { ...users, kind: 'heavy', caption: t('Nhiều tầng người theo dõi', 'Multiple follower levels') },
        { ...posts, kind: 'heavy', caption: t('Bài của từng người', 'Posts for every person') }],
      metrics: { ...compact, payload: t('2,1 MB', '2.1 MB'), screenMs: 3800 },
    },
    {
      id: 'rpc', chapter: design, title: t('Gọi hàm qua mạng', 'Call a remote method'),
      body: [t('Quay lại hồ sơ gọn. Cổng dùng gRPC để gọi dịch vụ nội bộ. Protocol Buffers mô tả kiểu dữ liệu để sinh mã cho cả hai phía.',
        'Return to the small profile. The gateway calls internal services with gRPC. Protocol Buffers describes message types for code generation on both sides.')],
      changes: [t('~ Thu gọn truy vấn và dùng gRPC nội bộ', '~ Narrow the query and use internal gRPC')],
      flows: internal, metrics: compact, highlighted: ['api'],
    },
    {
      id: 'cursor', chapter: design, title: t('Đọc tiếp từ đâu?', 'Where does the next page start?'),
      body: [t('Với hai triệu người theo dõi, hãy lấy 20 mục sau khóa 9f3c. Thứ tự ổn định và chỉ mục phù hợp giúp tránh duyệt bỏ 40.000 hàng ở trang sâu.',
        'For two million followers, fetch 20 entries after key 9f3c. Stable ordering and a suitable index can avoid skipping 40,000 rows deep in the list.')],
      changes: [t('+ Con trỏ cho trang kế', '+ Cursor for the next page')],
      flows: [{ ...phone, caption: t('Trang tiếp theo', 'Next page') }, { ...users, caption: t('20 mục sau 9f3c', '20 after 9f3c') }], metrics: compact,
    },
    {
      id: 'versions', chapter: design, title: t('Giữ ứng dụng cũ hoạt động', 'Keep older apps working'),
      body: [t('Ứng dụng cũ vẫn đọc name. Hãy thêm display_name, giữ trường cũ và theo dõi mức sử dụng trước khi ngừng hỗ trợ. Nếu buộc phải phá vỡ hợp đồng, chạy song song hai phiên bản.',
        'Older apps still read name. Add display_name, retain the old field and measure usage before retiring it. Run versions side by side for breaking changes.')],
      changes: [t('+ Thêm trường, giữ tên cũ', '+ Add a field and preserve the old name')],
      flows: [{ ...phone, caption: t('Ứng dụng cũ đọc name', 'Older app reads name') }, users], metrics: compact, highlighted: ['phone'],
    },
    {
      id: 'choose', chapter: design, title: t('Chọn theo từng kết nối', 'Choose per connection'),
      body: [t('REST phù hợp với tài nguyên dễ lưu đệm. Nhiều màn hình cần các tập trường khác nhau có thể dùng GraphQL. Cả hai đều có thể gọi gRPC phía sau.',
        'REST suits cacheable resources. Screens needing different fields may benefit from GraphQL. Either can use gRPC behind the gateway.')],
      changes: [t('~ Chọn GraphQL ở cổng', '~ Select GraphQL at the edge')], flows: internal, metrics: compact,
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'), title: t('Đếm ở đúng phía', 'Count at the right boundary'),
      body: [t('Điện thoại chỉ thấy một lượt khứ hồi. Hai lời gọi nội bộ vẫn tốn tài nguyên. Hãy đo cả thời gian hiển thị và lượng dữ liệu trước khi đổi giao diện.',
        'The phone sees one round trip. Two internal calls still consume resources. Measure both display time and bytes before changing the interface.')],
      changes: [t('~ Xem lại hai nhánh nội bộ', '~ Review both internal branches')],
      highlighted: ['users', 'posts'], flows: internal, metrics: compact,
    },
  ],
};
