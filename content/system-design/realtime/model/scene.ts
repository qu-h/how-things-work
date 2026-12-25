import type { SceneFlow, SceneLesson } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const send: SceneFlow = { route: ['bob', 'chat'], kind: 'message', caption: t('Gửi tin', 'Send message') };
const poll: SceneFlow = { route: ['alice', 'chat'], kind: 'ask', bounce: true, caption: t('Có tin mới không?', 'Any updates?') };
const stream = { route: ['bob', 'chat', 'alice'], kind: 'message', caption: t('Tin đến', 'Incoming message') };
const reply = { route: ['alice', 'chat', 'bob'], kind: 'message', caption: t('Trả lời', 'Reply') };
const relay = ['bob', 'two', 'bus', 'one', 'alice'];
const routed = [{ ...stream, route: relay }, { ...reply, route: [...relay].reverse() }];
const fleet = ['alice', 'bob', 'one', 'two', 'bus'];
const polling = { delay: t('Tối đa 2 giây', 'Up to 2 s'), rpm: 30, wasted: 95, conns: 0 };
const persistent = { delay: t('Dưới 50 ms', 'Under 50 ms'), rpm: 0, wasted: 0, conns: t('1 mỗi người', '1 per user') };
const scaled = { ...persistent, delay: t('Dưới 30 ms', 'Under 30 ms'), conns: t('1 triệu / 20 máy', '1M / 20 servers') };
const requests = t('Hỏi tin', 'Checking for updates');
const connections = t('Kết nối lâu dài', 'Persistent connections');
const scale = t('Mở rộng', 'Scaling');

export const scene: SceneLesson = {
  id: 'realtime',
  entities: [
    { id: 'bob', kind: 'device', label: t('Máy Bob', 'Bob'), x: 80, y: 160 },
    { id: 'alice', kind: 'device', label: t('Máy Alice', 'Alice'), x: 640, y: 160 },
    { id: 'chat', kind: 'server', label: t('Trò chuyện', 'Chat'), x: 360, y: 160 },
    { id: 'two', kind: 'server', label: t('Máy chủ 2', 'Server 2'), x: 230, y: 160 },
    { id: 'one', kind: 'server', label: t('Máy chủ 1', 'Server 1'), x: 490, y: 160 },
    { id: 'bus', kind: 'queue', label: t('Kênh tin', 'Channel'), x: 360, y: 48 },
    { id: 'history', kind: 'database', label: t('Lịch sử', 'History'), x: 360, y: 272 },
    { id: 'seen', kind: 'cache', label: t('Lần cuối', 'Last seen'), x: 490, y: 272 },
  ],
  links: [
    ['bob', 'chat'], ['alice', 'chat'], ['bob', 'two'], ['two', 'bus'], ['bus', 'one'],
    ['one', 'alice'], ['two', 'history'], ['one', 'history'], ['one', 'seen'],
  ],
  legend: {
    message: t('Tin nhắn', 'Message'), ask: t('Yêu cầu', 'Request'),
    ping: t('Tín hiệu định kỳ', 'Heartbeat'), save: t('Lưu', 'Store'),
  },
  metrics: [
    { id: 'delay', label: t('Độ trễ khi trực tuyến', 'Online delay'), direction: 'neutral' },
    { id: 'rpm', label: t('Lượt hỏi hoặc báo trạng thái mỗi người mỗi phút', 'Checks or heartbeats per user per minute'), direction: 'lower', max: 30 },
    { id: 'wasted', label: t('Phản hồi rỗng', 'Empty replies'), direction: 'lower', max: 100, unit: '%' },
    { id: 'conns', label: t('Kết nối giữ mở', 'Held connections'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'silent', chapter: requests, title: t('Tin đã đến máy chủ', 'The server has the message'),
      body: [t('Bob gửi tin nhưng Alice chưa mở đường nhận. Với một lượt hỏi đáp HTTP đã kết thúc, máy chủ không thể tự gửi thêm phản hồi đến ứng dụng.',
        'Bob sends a message but Alice has no receiving channel. Once an HTTP exchange ends, the server cannot send another response on that completed request.')],
      visible: ['bob', 'chat', 'alice'], highlighted: ['chat'], flows: [send],
      changes: [t('− Chưa có đường đến Alice', '− No path to Alice yet')],
      metrics: { delay: t('Không nhận được', 'Never delivered'), rpm: 0, wasted: null, conns: 0 },
    },
    {
      id: 'poll', chapter: requests, title: t('Hỏi mỗi hai giây', 'Check every two seconds'),
      body: [t('Alice hỏi 30 lần mỗi phút. Nếu tin đến ngay sau một lần hỏi, ứng dụng đợi gần hai giây mới hỏi lại. Phần lớn phản hồi không có tin.',
        'Alice checks 30 times a minute. A message arriving just after a check waits almost two seconds for the next one. Most replies are empty.')],
      changes: [t('+ Hỏi định kỳ', '+ Periodic checks')], flows: [send, poll], metrics: polling,
    },
    {
      id: 'million', chapter: requests, title: t('Một triệu máy cùng hỏi', 'A million polling devices'),
      body: [t('Một triệu máy chia đều lượt hỏi trong hai giây tạo 500 000 yêu cầu mỗi giây. Với 95% phản hồi rỗng, 475 000 lượt mỗi giây không mang tin mới.',
        'A million devices spreading checks over two seconds generate 500,000 requests per second. At 95% empty replies, 475,000 checks per second bring no news.')],
      changes: [t('~ Tải tổng tăng, mỗi máy vẫn hỏi như cũ', '~ Aggregate load rises at the same per-device rate')],
      highlighted: ['chat'], flows: [send, { ...poll, rate: 2.2 }], metrics: polling,
    },
    {
      id: 'long', chapter: requests, title: t('Chờ tin rồi trả lời', 'Wait before replying'),
      body: [t('Máy chủ giữ yêu cầu đến khi có tin hoặc hết khoảng 30 giây. Alice gửi yêu cầu tiếp ngay sau mỗi phản hồi. Khi tin đến dồn dập, số lượt hỏi có thể tăng.',
        'The server holds a request until news arrives or about 30 seconds elapse. Alice asks again immediately after each reply. Busy chats can cause more requests.')],
      changes: [t('~ Giữ một yêu cầu chờ', '~ Hold one pending request')],
      flows: [send, { ...poll, rate: 0.42, caption: t('Chờ tin hoặc hết hạn', 'Wait for news or timeout') }],
      metrics: { delay: t('Dưới 100 ms', 'Under 100 ms'), rpm: 2, wasted: 10, conns: t('1 chờ mỗi người', '1 held per user') },
    },
    {
      id: 'sse', chapter: connections, title: t('Một phản hồi, nhiều sự kiện', 'One response, many events'),
      body: [t('Alice mở luồng Server-Sent Events (SSE). Máy chủ ghi nhiều sự kiện vào cùng phản hồi HTTP. Trình duyệt có thể kết nối lại. Để gửi tin, Alice dùng yêu cầu riêng.',
        'Alice opens a Server-Sent Events (SSE) stream. The server writes multiple events into one HTTP response. The browser can reconnect. Alice sends messages using separate requests.')],
      changes: [t('+ Luồng nhận một chiều', '+ One-way stream')], flows: [stream, { ...poll, bounce: false, caption: t('Mở luồng', 'Open stream') }], metrics: persistent,
    },
    {
      id: 'socket', chapter: connections, title: t('Hai bên cùng có thể gửi', 'Either side can send'),
      body: [t('Sau khi bắt tay WebSocket, mỗi máy có một kết nối hai chiều với máy chủ. Alice gửi câu trả lời trên chính kết nối đang nhận tin.',
        'After the WebSocket handshake each device has a two-way connection to the server. Alice replies on the same connection that carries incoming messages.')],
      changes: [t('+ Gửi và nhận trên cùng kết nối', '+ Send and receive on one connection')],
      flows: [stream, reply], metrics: { ...persistent, delay: t('Dưới 20 ms', 'Under 20 ms') },
    },
    {
      id: 'relay', chapter: scale, title: t('Ai đang kết nối với Alice?', 'Who holds Alice’s connection?'),
      body: [t('Máy chủ 2 nhận tin của Bob rồi phát lên kênh của Alice. Máy chủ 1 đã đăng ký kênh này nên chuyển tin đến Alice. Hình chỉ vẽ hai trong số 20 máy chủ.',
        'Server 2 receives Bob’s message and publishes it to Alice’s channel. Server 1 subscribes and forwards it to Alice. Only two of the 20 servers are shown.')],
      visible: fleet, highlighted: ['bus'], changes: [t('+ Chuyển tiếp qua kênh đăng ký', '+ Relay through a subscription')], flows: routed, metrics: scaled,
    },
    {
      id: 'offline', chapter: scale, title: t('Alice mất mạng', 'Alice loses connectivity'),
      body: [t('Lưu tin trước khi thử gửi trực tiếp. Khi kết nối lại, Alice báo đã nhận đến mã 1041 và lấy các tin sau đó. Thông báo trên điện thoại có thể nhắc Alice mở ứng dụng.',
        'Save before attempting live delivery. On reconnect Alice reports seeing message 1041 and fetches later messages. A mobile notification can prompt her to open the app.')],
      callout: { kind: 'warn', text: t('Độ trễ trên bảng chỉ dành cho người đang trực tuyến.', 'The delay shown applies only to online users.') },
      visible: ['bob', 'two', 'history'], highlighted: ['history'], changes: [t('− Mất đường truyền trực tiếp', '− Live path unavailable')],
      flows: [{ route: ['bob', 'two', 'history'], kind: 'save', caption: t('Lưu tin mới', 'Persist new message') }], metrics: scaled,
    },
    {
      id: 'presence', chapter: scale, title: t('Chấm xanh có đáng tin?', 'How fresh is the green dot?'),
      body: [t('Alice đã trở lại. Cứ 30 giây ứng dụng báo còn hoạt động. Sau một phút im lặng, khóa trạng thái hết hạn. Một triệu máy tạo trung bình khoảng 33 333 tín hiệu mỗi giây.',
        'Alice is back. Her app sends a heartbeat every 30 seconds. After a minute of silence the presence key expires. A million devices average about 33,333 heartbeats per second.')],
      visible: [...fleet, 'seen', 'history'], highlighted: ['seen'], changes: [t('+ Hai tín hiệu mỗi phút', '+ Two heartbeats per minute')],
      flows: [{ route: ['history', 'one', 'alice'], kind: 'message', caption: t('Tin sau mã 1041', 'After ID 1041') },
        { route: ['alice', 'one', 'seen'], kind: 'ping', caption: t('Cập nhật lần cuối', 'Refresh last seen') }], metrics: { ...scaled, rpm: 2 },
    },
    {
      id: 'recap', chapter: scale, title: t('Chọn đường truyền theo nhu cầu', 'Match the channel to the task'),
      body: [t('Hỏi định kỳ hợp với dữ liệu ít đổi. Giữ yêu cầu chờ khi cần phản hồi sớm qua HTTP. Chọn SSE cho bảng tin một chiều và WebSocket khi hai bên thường xuyên trao đổi.',
        'Poll for infrequent changes. Hold a request for faster HTTP updates. Use SSE for a one-way feed and WebSocket for frequent exchanges in both directions.')],
      visible: fleet, changes: [t('~ Chỉ xét luồng trò chuyện', '~ Focus on chat traffic')], flows: routed, metrics: scaled,
    },
  ],
};
