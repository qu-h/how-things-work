import type { SceneLesson, SceneStep, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

// Insecure classroom values only. Reduce after each multiplication.
function power(base: number, exponent: number, modulus: number) {
  let result = 1;
  for (let i = 0; i < exponent; i++) result = (result * base) % modulus;
  return result;
}
const p = 23, g = 5, a = 4, b = 3;
const A = power(g, a, p), B = power(g, b, p);
const alice = power(B, a, p), bob = power(A, b, p);

const routes = {
  send: ['alice', 'wire', 'bob'],
  reply: ['bob', 'wire', 'alice'],
  observe: ['wire', 'eve'],
  local: ['bob', 'private'],
  derive: ['alice', 'local'],
};

function frame(id: string, title: SceneText, body: SceneText, route: keyof typeof routes,
  caption: SceneText, result: SceneText): SceneStep {
  return {
    id, title, chapter: t(`Trao đổi khóa Diffie–Hellman`, `Diffie–Hellman Key Exchange`), body: [body],
    changes: [t('~ ' + result.vi, '~ ' + result.en)],
    metrics: { value: caption, outcome: result },
    highlighted: routes[route],
    flows: [{ route: routes[route], kind: route, caption }],
    callout: { kind: 'warn', text: t('Số minh họa không an toàn. Không dùng cho dữ liệu thật.',
      'Insecure toy numbers. Never use these for real data.') },
  };
}

export const scene: SceneLesson = {
  id: 'key-exchange',
  entities: [
    { id: 'alice', kind: 'client', label: t('Alice', 'Alice'), x: 100, y: 160 },
    { id: 'bob', kind: 'server', label: t('Bob', 'Bob'), x: 620, y: 160 },
    { id: 'wire', kind: 'generic', label: t('Kênh mở', 'Open channel'), x: 360, y: 160 },
    { id: 'eve', kind: 'attacker', label: t('Bên thứ ba', 'Third party'), x: 360, y: 55 },
    { id: 'local', kind: 'device', label: t('Máy Alice', 'Alice’s device'), x: 100, y: 265 },
    { id: 'private', kind: 'key', label: t('Máy Bob', 'Bob’s device'), x: 620, y: 265 },
  ],
  links: [['alice', 'wire'], ['wire', 'bob'], ['wire', 'eve'], ['alice', 'local'], ['bob', 'private']],
  legend: {
    send: t('Gửi', 'Send'), reply: t('Gửi lại', 'Return'), observe: t('Quan sát', 'Observe'),
    local: t('Tính tại Bob', 'Bob computes'), derive: t('Tính tại Alice', 'Alice computes'),
  },
  metrics: [
    { id: 'value', label: t('Dữ liệu đang xét', 'Current data'), direction: 'neutral' },
    { id: 'outcome', label: t('Kết quả', 'Outcome'), direction: 'neutral' },
  ],
  steps: [
    frame('strangers', t(`Kênh mở`, `Open channel`),
      t(`Alice và Bob chưa có khóa chung. Eve nhìn thấy mọi bản tin.`, `Alice and Bob have no shared key. Eve sees every message.`),
      'observe', t(`Lời chào`, `Greeting`), t(`Chưa có khóa`, `No key yet`)),
    frame('send-key', t(`Gửi thẳng khóa`, `Sending the key`),
      t(`Nếu Alice gửi khóa qua kênh mở, Eve nhận cùng dữ liệu với Bob.`, `If Alice sends the key in clear, Eve receives the same data as Bob.`),
      'send', t(`Khóa thô`, `Raw key`), t(`Lộ khóa`, `Key exposed`)),
    frame('paint', t(`Pha màu`, `Mixing paint`),
      t(`Cả hai dùng nền vàng. Alice thêm màu riêng và chỉ gửi hỗn hợp.`, `Both start with yellow. Alice adds a private color and sends only the mixture.`),
      'send', t(`Vàng + đỏ`, `Yellow + red`), t(`Màu cam`, `Orange`)),
    frame('brown', t(`Cùng thành phần`, `Same ingredients`),
      t(`Bob gửi vàng pha xanh lam. Mỗi bên thêm màu riêng vào mẫu nhận được, với lượng bằng nhau cho từng màu.`, `Bob sends yellow mixed with blue. Each adds their own color to the received sample, using equal amounts per color.`),
      'reply', t(`Vàng + xanh lam`, `Yellow + blue`), t(`Cùng ba màu`, `Same three colors`)),
    frame('numbers', t(`Thay màu bằng số`, `From colors to numbers`),
      t(`Với p = 23 và g = 5, Alice giữ a = 4, Bob giữ b = 3. Hai giá trị gửi đi là lũy thừa lấy dư.`, `With p = 23 and g = 5, Alice keeps a = 4 and Bob keeps b = 3. They send modular powers.`),
      'send', t(`A = ${A}`, `A = ${A}`), t(`B = ${B}`, `B = ${B}`)),
    frame('agree', t(`Hai phép tính`, `Two calculations`),
      t(`Alice tính 10⁴ mod 23. Bob tính 4³ mod 23. Đổi thứ tự nhân hai số mũ vẫn cho cùng kết quả.`, `Alice computes 10⁴ mod 23. Bob computes 4³ mod 23. Reversing the product of the exponents preserves the result.`),
      'derive', t(`Alice = ${alice}`, `Alice = ${alice}`), t(`Bob = ${bob}`, `Bob = ${bob}`)),
    frame('listener', t(`Bản ghi công khai`, `Public transcript`),
      t(`Bản ghi chứa p, g, A và B. Giá trị chung được tính tại máy mỗi bên. Các số nhỏ này không bảo mật.`, `The transcript contains p, g, A and B. Each device computes the shared value locally. These small numbers provide no security.`),
      'observe', t(`23, 5, 4, 10`, `23, 5, 4, 10`), t(`Không gửi 18`, `18 never sent`)),
    frame('identity', t(`Ai ở đầu kia?`, `Who is there?`),
      t(`Nếu bản tin bị thay thế, mỗi bên có thể đồng ý một khóa với người khác mà không nhận ra.`, `If messages are replaced, each party may unknowingly agree on a key with someone else.`),
      'observe', t(`Giá trị thay thế`, `Substituted share`), t(`Sai đối tác`, `Wrong peer`)),
    frame('signature', t(`Xác thực phiên`, `Authenticate the session`),
      t(`Bob ký bản ghi bắt tay. Alice kiểm tra chữ ký và chứng thư đúng tên máy chủ trước khi tin phiên.`, `Bob signs the handshake transcript. Alice checks the signature and certificate for the expected host before trusting the session.`),
      'reply', t(`Chữ ký`, `Signature`), t(`Xác thực Bob`, `Bob authenticated`)),
    frame('fresh', t(`Bí mật tạm thời`, `Ephemeral secrets`),
      t(`Mỗi phiên dùng số mũ mới và xóa bí mật tạm sau khi dùng. Lộ khóa ký về sau không tự làm lộ khóa phiên cũ.`, `Each session uses fresh exponents and erases temporary secrets after use. Later signing key disclosure alone does not expose past session keys.`),
      'local', t(`Số mũ mới`, `Fresh exponent`), t(`Tách phiên`, `Separate sessions`)),
    frame('groups', t(`Chọn nhóm`, `Group selection`),
      t(`Ứng dụng dùng nhóm chuẩn do thư viện giao thức hỗ trợ. Nhóm nhỏ ở đây chỉ để tính tay.`, `Applications use standard groups supported by protocol libraries. This tiny group is for hand calculation only.`),
      'local', t(`p = 23`, `p = 23`), t(`Chỉ minh họa`, `Demo only`)),
    frame('history', t(`Từ ý tưởng đến TLS`, `From idea to TLS`),
      t(`Trao đổi khóa giải quyết việc tạo bí mật chung. TLS còn ràng buộc nó với bản ghi phiên và dẫn xuất khóa riêng cho từng chiều.`, `Key agreement establishes a secret. TLS also binds it to the transcript and derives separate traffic keys for each direction.`),
      'derive', t(`Bí mật chung`, `Shared secret`), t(`Khóa theo chiều`, `Directional keys`)),
    frame('recap', t(`Kiểm tra trước khi dùng`, `Check before use`),
      t(`Khi xác thực thất bại, hãy dừng bắt tay dù đã tính được bí mật chung.`, `Abort the handshake if authentication fails even when a shared secret is available.`),
      'derive', t(`Chữ ký sai`, `Invalid signature`), t(`Dừng phiên`, `Abort session`)),
  ],
};
