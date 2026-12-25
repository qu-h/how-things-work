import type { SceneLesson, SceneFlow } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const setup = t('Quy mô', 'Scale');
const route = t('Định tuyến', 'Routing');
const safe = t('Lưu tin', 'Persistence');
const ops = t('Vận hành', 'Operations');
const send: SceneFlow = { route: ['alice','g1','chat'], kind: 'message', caption: t('Gửi tin', 'Send message') };
const deliver: SceneFlow = { route: ['chat','g2','bob'], kind: 'message', caption: t('Giao cho Bob', 'Deliver to Bob') };
const lookup: SceneFlow = { route: ['chat','directory'], kind: 'control', bounce: true, caption: t('Tìm cổng của Bob', 'Locate Bob’s gateway') };
const register: SceneFlow = { route: ['g2','directory'], kind: 'control', caption: t('Gia hạn địa chỉ', 'Renew mapping') };
const save: SceneFlow = { route: ['chat','log'], kind: 'store', bounce: true, caption: t('Lưu và cấp số', 'Commit and sequence') };
const ack: SceneFlow = { route: ['chat','g1','alice'], kind: 'control', caption: t('Xác nhận đã lưu', 'Acknowledge commit') };
const replay: SceneFlow = { route: ['log','chat','g2','bob'], kind: 'store', caption: t('Bù tin sau số 41', 'Replay after 41') };
const normal = [send,save,ack,lookup,deliver];
const yes = t('Có','Yes'), no = t('Không','No');
const peak = t('20 triệu / 100 cổng','20 M / 100 gateways');
const initial = { deliverMs: null, conns: null, canLoseMsg: null, ordered: null };
const unsafe = { deliverMs: null, conns: peak, canLoseMsg: yes, ordered: no };
const durable = { deliverMs: 110, conns: peak, canLoseMsg: no, ordered: yes };

export const scene: SceneLesson = {
  id: 'design-chat',
  entities: [
    { id: 'single', kind: 'server', label: t('Máy chủ','Server'), x: 320, y: 155 },
    { id: 'alice', kind: 'device', label: t('Máy Alice','Alice'), x: 78, y: 55 },
    { id: 'g1', kind: 'server', label: t('Cổng 1','Gateway 1'), x: 265, y: 55 },
    { id: 'chat', kind: 'server', label: t('Dịch vụ tin','Chat service'), x: 455, y: 155 },
    { id: 'g2', kind: 'server', label: t('Cổng 2','Gateway 2'), x: 265, y: 255 },
    { id: 'bob', kind: 'device', label: t('Máy Bob','Bob'), x: 78, y: 255 },
    { id: 'log', kind: 'database', label: t('Kho tin','Message log'), x: 640, y: 55 },
    { id: 'directory', kind: 'cache', label: t('Sổ kết nối','Registry'), x: 640, y: 255 },
    { id: 'other', kind: 'device', label: t('Máy Lan','Lan'), x: 78, y: 155 },
    { id: 'spare', kind: 'server', label: t('Cổng 3','Gateway 3'), x: 265, y: 255 },
  ],
  links: [['alice','single'],['single','bob'],['alice','g1'],['g1','chat'],['chat','g2'],['g2','bob'],['chat','log'],['chat','directory'],
    ['g2','directory'],['g1','other'],['bob','spare'],['spare','directory'],['spare','chat']],
  legend: { message: t('Tin nhắn','Message'), control: t('Điều phối','Control'), store: t('Lịch sử','History') },
  metrics: [
    { id: 'deliverMs', label: t('Giao trực tuyến','Online delivery'), direction: 'lower', unit: 'ms', max: 200 },
    { id: 'conns', label: t('Tải kết nối','Connection load'), direction: 'neutral' },
    { id: 'canLoseMsg', label: t('Có thể mất tin khi cổng lỗi','Loss on gateway failure'), direction: 'neutral' },
    { id: 'ordered', label: t('Có thứ tự trong cuộc trò chuyện','Conversation order'), direction: 'neutral' },
  ],
  steps: [
    {
      id: "goal", chapter: setup, title: t("Một tin trên mỗi thiết bị", "One copy on each device"),
      body: [t("Alice gửi tin cho Bob. Khi cả hai trực tuyến, mục tiêu là dưới 200 ms. Khi Bob trở lại, mỗi thiết bị phải hiện đủ tin theo thứ tự và không lặp.", "Alice sends Bob a message. With both online the target is under 200 ms. When Bob returns, each device should show a complete, ordered history without duplicates.")],
      changes: [t("~ Đặt mục tiêu giao tin", "~ Set delivery goals")],
      visible: ['alice','bob'], flows: [], metrics: initial,
    },
    {
      id: "load", chapter: setup, title: t("Đếm kết nối đang mở", "Count open connections"),
      body: [t("50 triệu người gửi 40 tin mỗi ngày tạo ra 2 tỷ tin, trung bình khoảng 23.000 tin mỗi giây. Với 200 byte mỗi tin, dữ liệu thô đạt 400 GB mỗi ngày.", "50 million users sending 40 messages daily generate two billion messages, about 23,000 per second on average. At 200 bytes each that adds 400 GB of raw data daily.")],
      changes: [t("~ Cao điểm có 20 triệu kết nối", "~ Peak demand reaches 20 million connections")],
      callout: { kind: "insight", text: t("Một máy im lặng vẫn có thể giữ kết nối mở.", "A silent device can still hold a connection open.") },
      highlighted: ['alice','bob'], flows: [], metrics: { ...initial, conns: t('20 triệu lúc cao điểm','20 M at peak') },
    },
    {
      id: "single", chapter: route, title: t("Chung một máy chủ", "Sharing one server"),
      body: [t("WebSocket giữ một kết nối hai chiều cho mỗi máy. Máy chủ tìm kết nối của Bob trong bộ nhớ và chuyển tin ngay, nhưng sự cố có thể làm mất tin đang chuyển.", "WebSocket keeps a two-way connection open per device. The server finds Bob’s connection in memory and forwards immediately, but a crash can lose a message in flight.")],
      changes: [t("~ Hai kết nối trên một máy chủ", "~ Two connections on one server")],
      added: ['single'], flows: [{ ...send, route: ['alice','single','bob'] }], metrics: { ...unsafe, deliverMs: 80, conns: t('2 trên một máy chủ','2 on one server') },
    },
    {
      id: "split", chapter: route, title: t("Bob ở cổng nào?", "Which gateway holds Bob?"),
      body: [t("Chia kết nối cho 100 cổng. Cổng 1 chuyển tin đến dịch vụ trò chuyện, nhưng dịch vụ chưa biết Bob đang nối với cổng 2.", "Spread connections over 100 gateways. Gateway 1 forwards to the chat service, which has no mapping yet to Bob on gateway 2.")],
      changes: [t("~ Đường giao dừng ở dịch vụ", "~ Delivery stops at the service")],
      removed: ['single'], added: ['g1','g2','chat'], flows: [send], metrics: unsafe,
    },
    {
      id: "registry", chapter: route, title: t("Đăng ký từng thiết bị", "Register each device"),
      body: [t("Cổng 2 ghi địa chỉ của máy Bob vào sổ kết nối. Tín hiệu định kỳ gia hạn bản ghi. Dịch vụ tra sổ để tìm đúng cổng trước khi gửi.", "Gateway 2 registers Bob’s device. Periodic heartbeats renew the entry. The service looks up the right gateway before forwarding.")],
      changes: [t("~ Đã tìm được cổng 2", "~ Gateway 2 is reachable")],
      added: ['directory'], flows: [register,send,lookup,deliver], metrics: { ...unsafe, deliverMs: 90 },
    },
    {
      id: "commit", chapter: safe, title: t("Lưu trước khi xác nhận", "Commit before acknowledging"),
      body: [t("Dịch vụ cấp số kế tiếp trong từng cuộc trò chuyện và lưu bền vững trong cùng giao dịch. Chỉ sau đó Alice mới nhận xác nhận và dịch vụ mới chuyển tin.", "The service allocates the next conversation sequence and durably records the message in one transaction. Only then does it acknowledge Alice and forward the message.")],
      changes: [t("~ Thêm nhật ký có thứ tự", "~ Add an ordered log")],
      callout: { kind: "insight", text: t("Xác nhận đã lưu chưa cho biết Bob đã đọc.", "A commit acknowledgement says nothing about whether Bob has read the message.") },
      added: ['log'], flows: normal, metrics: durable,
    },
    {
      id: "offline", chapter: safe, title: t("Bob đi qua đường hầm", "Bob enters a tunnel"),
      body: [t("Khi bản ghi hết hạn, dịch vụ giữ tin trong kho và có thể gửi thông báo đánh thức máy. Khi kết nối lại, Bob yêu cầu các tin sau số 41 của hội thoại 88.", "When the mapping expires, the service keeps the message and may send a wake-up notification. On reconnect Bob requests messages after 41 in conversation 88.")],
      changes: [t("~ Phát lại sau khi kết nối", "~ Replay on reconnect")],
      flows: [register,replay], highlighted: ['bob'], metrics: durable,
    },
    {
      id: "retry", chapter: safe, title: t("Hai lần gửi, một dòng tin", "Two attempts, one row"),
      body: [t("Xác nhận bị mất. Alice gửi lại cùng mã đã tạo trước lần gửi đầu. Kho nhận ra mã trùng trong hội thoại của người gửi, trả kết quả cũ và thiết bị nhận cũng lọc trùng.", "The acknowledgement is lost. Alice retries with the ID created before the first attempt. The store recognizes the same sender and conversation ID key, returns the original result and receiving devices also deduplicate.")],
      changes: [t("~ Dùng lại mã tin", "~ Reuse the message ID")],
      flows: [{ ...send, rate: 2 },{ ...save, caption: t('Tra mã đã lưu','Check stored ID') },ack], metrics: durable,
    },
    {
      id: "group", chapter: ops, title: t("Một nhóm nhỏ", "A small group"),
      body: [t("Lưu một bản trong hội thoại nhóm rồi tra từng thiết bị trực tuyến của Bob và Lan. Với kênh 100.000 thành viên, có thể lấy tin khi mở kênh để giảm số lần phát.", "Store one group entry and locate Bob’s and Lan’s online devices. A channel with 100,000 members could fetch on open to reduce delivery work.")],
      changes: [t("~ Thêm nhánh giao cho Lan", "~ Add a branch to Lan")],
      added: ['other'], flows: [send,save,lookup,deliver,{ ...deliver, route: ['chat','g1','other'], caption: t('Giao cho Lan','Deliver to Lan') }], metrics: durable,
    },
    {
      id: "presence", chapter: ops, title: t("Đang nhập…", "Typing…"),
      body: [t("Suy ra trạng thái trực tuyến từ tín hiệu định kỳ. Chỉ gửi trạng thái đang nhập cho người đang xem hội thoại và để nó tự hết hạn, tránh ghi vào lịch sử.", "Infer presence from heartbeats. Send typing hints only to current viewers and let them expire without writing history.")],
      changes: [t("~ Bỏ qua kho tin với tín hiệu tạm", "~ Bypass history for temporary hints")],
      removed: ['other'], flows: [register,{ route: ['alice','g1','chat','g2','bob'], kind: 'control', caption: t('Đang nhập','Typing') }], metrics: durable,
    },
    {
      id: "failure", chapter: ops, title: t("Cổng 2 ngừng hoạt động", "Gateway 2 fails"),
      body: [t("Khoảng 200.000 kết nối rớt cùng lúc. Mỗi máy tăng dần thời gian chờ và thêm độ lệch ngẫu nhiên. Bộ cân bằng tải đưa Bob đến cổng 3 để đăng ký lại và lấy tin còn thiếu.", "About 200,000 connections drop together. Devices increase retry delays with random jitter. A load balancer directs Bob to gateway 3 to register again and recover missing messages.")],
      changes: [t("~ Còn 99 cổng khỏe", "~ 99 healthy gateways remain")],
      removed: ['g2'], added: ['spare'], flows: [{ ...register, route: ['spare','directory'] },{ ...replay, route: ['log','chat','spare','bob'] }], metrics: { ...durable, conns: t('20 triệu / 99 cổng','20 M / 99 gateways') },
    },
    {
      id: "recap", chapter: ops, title: t("Đọc lại đường đi", "Trace the design again"),
      body: [t("Khi đủ 100 cổng, xét lại tuyến ban đầu. Sổ kết nối cho biết gửi đi đâu, kho tin cho biết cần phát lại gì và mỗi máy tự giữ mốc đồng bộ.", "With 100 gateways available, revisit the original route. The registry tells us where to send, the log tells us what to replay and each device keeps its own cursor.")],
      changes: [t("~ Khôi phục năng lực phục vụ", "~ Restore capacity")],
      removed: ['spare'], added: ['g2'], flows: normal, metrics: durable,
    },
  ],
};
