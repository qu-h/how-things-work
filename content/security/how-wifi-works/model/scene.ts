import type { SceneLesson, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });
const join = t('Kết nối', 'Joining');
const risk = t('Quyền riêng tư', 'Privacy');
const defense = t('Phòng vệ', 'Protection');
const cafe = ['phone', 'ap'];
const street = [...cafe, 'eve'];
const open = { airLock: t('Không mã hóa', 'Unencrypted'), phoneLeaks: null, deviceId: null };
const names = { ...open, phoneLeaks: t('Tên mạng đã lưu', 'Saved names') };
const fixed = { ...names, deviceId: t('Cố định', 'Fixed') };
const tracked = { ...fixed, phoneLeaks: t('Mã lặp lại', 'Repeated ID') };
const privateMac = { ...open, phoneLeaks: t('Ít dấu vết hơn', 'Fewer clues'), deviceId: t('Ngẫu nhiên theo mạng', 'Random per network') };
const protectedLink = { ...privateMac, airLock: t('Mã hóa, không mật khẩu', 'Encrypted, no password') };
const send = (to: string, kind: string, caption: SceneText, rate = 0.8) =>
  ({ route: ['phone', to], kind, caption, rate });
const clear = t('Đơn hàng đọc được', 'Readable order');
const sealed = t('Đơn hàng đã mã hóa', 'Encrypted order');
const address = t('MAC cũ 3C:22:FB…', 'Old MAC 3C:22:FB…');

export const scene: SceneLesson = {
  id: 'how-wifi-works',
  entities: [
    { id: 'phone', kind: 'device', label: t('Máy Alice', 'Alice’s phone'), x: 115, y: 160 },
    { id: 'ap', kind: 'server', label: t('Điểm phát', 'Access point'), x: 580, y: 65 },
    { id: 'eve', kind: 'client', label: t('Eve ngoài phố', 'Eve outside'), x: 580, y: 255 },
    { id: 'car', kind: 'generic', label: t('Xe đi qua', 'Passing car'), x: 470, y: 245 },
    { id: 'bin', kind: 'generic', label: t('Cảm biến', 'Bin sensor'), x: 530, y: 230 },
  ],
  links: [['phone', 'ap'], ['phone', 'eve'], ['phone', 'car'], ['phone', 'bin']],
  legend: { ping: t('Khung vô tuyến', 'Radio frame'), letter: t('Bản rõ', 'Plaintext'), sealed: t('Bản mã', 'Ciphertext') },
  metrics: [
    { id: 'airLock', label: t('Chặng Wi-Fi', 'Wi-Fi link'), direction: 'neutral' },
    { id: 'phoneLeaks', label: t('Dấu vết khi quét', 'Scan clues'), direction: 'neutral' },
    { id: 'deviceId', label: t('Địa chỉ khi kết nối', 'Address when connected'), direction: 'neutral' },
  ],
  steps: [
    {
      id: 'radio', chapter: t('Bối cảnh', 'Setup'), title: t('Sóng qua cửa kính', 'Through the café window'),
      body: [t('Alice gửi một khung dữ liệu đến điểm phát trong quán. Sóng có thể truyền ra phố dù địa chỉ đích nằm trong nhà.',
        'Alice sends a frame to the café access point. Radio energy can reach the street even though the destination is indoors.')],
      changes: [t('+ Tín hiệu từ điện thoại', '+ Phone transmission')],
      metrics: { airLock: null, phoneLeaks: null, deviceId: null },
      visible: cafe, flows: [send('ap', 'ping', t('Tín hiệu', 'Signal'))],
    },
    {
      id: 'beacon', chapter: join, title: t('Ai giới thiệu mạng?', 'Who advertises the network?'),
      body: [t('Điểm phát định kỳ gửi khung thông báo (beacon) chứa tên mạng và khả năng bảo mật. Điện thoại có thể liệt kê mạng trước khi kết nối.',
        'Periodic beacons advertise the network name and security capabilities. A phone can list the network before joining.')],
      changes: [t('+ Mạng mở xuất hiện', '+ Open network appears')],
      metrics: open, highlighted: ['ap'], flows: [{ route: ['ap', 'phone'], kind: 'ping', caption: t('Wi-Fi quán', 'Café Wi-Fi') }],
    },
    {
      id: 'join', chapter: join, title: t('Alice chọn mạng mở', 'Alice selects the open network'),
      body: [t('Điện thoại gửi yêu cầu và điểm phát chấp nhận liên kết. Mạng mở truyền thống này không thiết lập khóa mã hóa cho chặng vô tuyến.',
        'The phone requests association and the access point accepts. This traditional open network establishes no encryption key for the radio link.')],
      changes: [t('+ Đã liên kết', '+ Associated')], metrics: open,
      flows: [{ ...send('ap', 'ping', t('Xin vào và chấp nhận', 'Request and acceptance')), bounce: true }],
    },
    {
      id: 'open', chapter: risk, title: t('Một lần phát, hai nơi thu', 'One transmission, two receivers'),
      body: [t('Ứng dụng gửi đơn hàng qua HTTP không mã hóa. Eve ở ngoài phố thu được cùng khung và đọc được đơn dù chưa vào mạng.',
        'An app sends an order over unencrypted HTTP. Eve receives the same frame outside and can read the order without joining.')],
      changes: [t('+ Eve trong vùng thu', '+ Eve within range')], metrics: open, visible: street,
      flows: [send('ap', 'letter', clear, 0.6), send('eve', 'letter', clear, 0.6)],
    },
    {
      id: 'car', chapter: risk, title: t('Xe Street View đi ngang', 'Street View passes by'),
      body: [t('Năm 2010, Google công bố việc xe Street View đã thu cả những đoạn dữ liệu từ mạng Wi-Fi mở. Xe chỉ ở trong vùng thu một thời gian ngắn.',
        'In 2010 Google disclosed that Street View cars had collected fragments of traffic from open Wi-Fi networks. A car is only briefly within range.')],
      changes: [t('~ Máy thu di chuyển', '~ Moving receiver')], metrics: open, visible: [...cafe, 'car'],
      flows: [send('ap', 'letter', clear, 0.7), send('car', 'letter', t('Một đoạn dữ liệu', 'Traffic fragment'), 0.7)],
    },
    {
      id: 'probe', chapter: risk, title: t('Điện thoại hỏi tên mạng', 'The phone asks for a name'),
      body: [t('Quay lại lúc chưa kết nối. Một số máy đời cũ gửi yêu cầu dò tìm đích danh mạng đã lưu. Tên đó có thể gợi ý nơi Alice từng đến.',
        'Go back to before association. Some older phones sent directed probe requests for saved networks. A name could hint at a previous visit.')],
      changes: [t('+ Tên trong yêu cầu dò tìm', '+ Name in probe')], metrics: names, visible: street,
      flows: [send('eve', 'ping', t('Có mạng Nhà Mai không?', 'Is Mai-Home here?'))],
    },
    {
      id: 'mac', chapter: risk, title: t('Dấu hiệu lặp lại', 'A recurring clue'),
      body: [t('Khung dò tìm còn mang địa chỉ nguồn MAC, mã 48 bit của giao diện mạng. Nếu máy luôn dùng cùng địa chỉ, hai lần xuất hiện có thể liên quan.',
        'The probe also carries a source MAC address, a 48-bit interface identifier. Reusing it makes separate sightings easier to link.')],
      changes: [t('~ Chú ý địa chỉ nguồn', '~ Focus on the source address')], metrics: fixed,
      flows: [send('eve', 'ping', address)],
    },
    {
      id: 'sensor', chapter: risk, title: t('Thùng rác đếm lượt qua', 'Counting repeat visits'),
      body: [t('Năm 2013 tại London, cảm biến trên thùng rác quảng cáo của Renew ghi nhận địa chỉ Wi-Fi của máy đi ngang. Địa chỉ trùng nhau gợi ý máy quay lại, chưa đủ để biết tên người.',
        'In London in 2013, sensors on Renew advertising bins recorded Wi-Fi addresses of passing devices. A match suggested a return visit without identifying the person by name.')],
      changes: [t('+ Cảm biến bên đường', '+ Street sensor')], metrics: tracked, visible: ['phone', 'bin'],
      flows: [send('bin', 'ping', address)],
    },
    {
      id: 'random', chapter: defense, title: t('Hỏi chung, đổi địa chỉ', 'Ask broadly and change addresses'),
      body: [t('Máy mới trong ví dụ dùng địa chỉ tạm khi quét và hỏi chung, không nêu tên mạng đã lưu. Khi kết nối, máy chọn địa chỉ riêng cho từng mạng.',
        'This newer phone scans with a temporary address and a general query that omits saved names. When joining, it uses a separate private address for each network.')],
      changes: [t('~ Bớt dấu vết để đối chiếu', '~ Fewer clues to match')], metrics: privateMac,
      flows: [send('bin', 'ping', t('Có mạng nào? MAC tạm', 'Any network? Temporary MAC'))],
    },
    {
      id: 'owe', chapter: defense, title: t('Mã hóa không cần mật khẩu', 'Encryption without a password'),
      body: [t('Với Enhanced Open, điện thoại và điểm phát dùng OWE để thiết lập khóa riêng cho liên kết. Eve vẫn nhận sóng nhưng không đọc được đơn hàng từ bản mã.',
        'With Enhanced Open, the phone and access point use OWE to establish a key for their link. Eve still receives the signal but cannot read the order from the ciphertext.')],
      callout: { kind: 'warn', text: t('OWE không xác thực chủ điểm phát.', 'OWE does not authenticate the access point owner.') },
      changes: [t('~ Mã hóa chặng vô tuyến', '~ Encrypt the radio link')], metrics: protectedLink, visible: street,
      flows: [send('ap', 'sealed', sealed, 0.6), send('eve', 'sealed', sealed, 0.6)],
    },
    {
      id: 'recap', chapter: t('Tổng kết', 'Recap'), title: t('Sau điểm phát thì sao?', 'What happens beyond the access point?'),
      body: [t('Mã hóa Wi-Fi kết thúc ở điểm phát. Khi Alice dùng HTTPS, nội dung đơn hàng vẫn được bảo vệ trên đường đến máy chủ web. Địa chỉ riêng giúp giảm việc liên kết các lần ghé quán giữa nhiều mạng.',
        'Wi-Fi encryption ends at the access point. With HTTPS the order stays protected on its way to the web server. Private addresses reduce matching across networks.')],
      changes: [t('+ Bảo vệ nội dung bằng HTTPS', '+ Protect content with HTTPS')], metrics: protectedLink,
      highlighted: ['ap'], flows: [send('ap', 'sealed', t('HTTPS qua Wi-Fi', 'HTTPS over Wi-Fi')), send('eve', 'sealed', sealed)],
    },
  ],
};
