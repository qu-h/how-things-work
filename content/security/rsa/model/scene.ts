import type { SceneLesson, SceneStep, SceneText } from '@htw/simulation-engine/core/scene';

const t = (vi: string, en: string) => ({ vi, en });

// Insecure classroom values only. Reduce after each multiplication.
function power(base: number, exponent: number, modulus: number) {
  let result = 1;
  for (let i = 0; i < exponent; i++) result = (result * base) % modulus;
  return result;
}
const p = 61, q = 53, e = 17, d = 2753;
const n = p * q, phi = (p - 1) * (q - 1);
const message = 65;
const cipher = power(message, e, n);
const recovered = power(cipher, d, n);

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
    id, title, chapter: t(`RSA từng bước`, `RSA Step by Step`), body: [body],
    changes: [t('~ ' + result.vi, '~ ' + result.en)],
    metrics: { value: caption, outcome: result },
    highlighted: routes[route],
    flows: [{ route: routes[route], kind: route, caption }],
    callout: { kind: 'warn', text: t('Số minh họa không an toàn. Không dùng cho dữ liệu thật.',
      'Insecure toy numbers. Never use these for real data.') },
  };
}

export const scene: SceneLesson = {
  id: 'rsa',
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
    frame('padlock', t(`Ổ khóa mở`, `Open padlock`),
      t(`Bob công bố khóa mã hóa. Alice có thể đóng ổ khóa dù Bob đang ngoại tuyến.`, `Bob publishes an encryption key. Alice can snap the padlock shut even while Bob is offline.`),
      'reply', t(`Khóa công khai`, `Public key`), t(`Alice có thể mã hóa`, `Alice can encrypt`)),
    frame('primes', t(`Hai số nguyên tố`, `Two primes`),
      t(`Bob chọn hai số nguyên tố khác nhau. Tích của chúng là môđun dùng trong cả hai phép tính.`, `Bob selects distinct primes. Their product is the modulus used in both operations.`),
      'local', t(`61 × 53`, `61 × 53`), t(`n = ${n}`, `n = ${n}`)),
    frame('totient', t(`Đếm phần dư`, `Count residues`),
      t(`Hàm Euler đếm các phần dư nguyên tố cùng nhau với n. Với hai số nguyên tố khác nhau, ta nhân p − 1 với q − 1.`, `Euler’s totient counts residues coprime to n. For two distinct primes multiply p − 1 by q − 1.`),
      'local', t(`60 × 52`, `60 × 52`), t(`φ(n) = ${phi}`, `φ(n) = ${phi}`)),
    frame('publish', t(`Công bố khóa`, `Publish the key`),
      t(`Bob chọn e = 17 nguyên tố cùng nhau với 3120 rồi công bố cặp (n, e).`, `Bob chooses e = 17 coprime to 3120 and publishes the pair (n, e).`),
      'reply', t(`e = 17`, `e = 17`), t(`(${n}, ${e})`, `(${n}, ${e})`)),
    frame('inverse', t(`Số mũ riêng`, `Private exponent`),
      t(`Bob giữ d = 2753. Tích ed bằng 15 × 3120 + 1 nên d là nghịch đảo của e theo môđun 3120.`, `Bob keeps d = 2753. The product ed equals 15 × 3120 + 1, making d the inverse of e modulo 3120.`),
      'local', t(`ed = ${e*d}`, `ed = ${e*d}`), t(`ed mod φ = ${(e*d)%phi}`, `ed mod φ = ${(e*d)%phi}`)),
    frame('encrypt', t(`Mã hóa số 65`, `Encrypt 65`),
      t(`Alice tính 65¹⁷ mod 3233. Chỉ bản mã đi qua kênh mở trong bước này.`, `Alice computes 65¹⁷ mod 3233. Only the ciphertext crosses the channel in this step.`),
      'send', t(`c = ${cipher}`, `c = ${cipher}`), t(`Đã gửi bản mã`, `Ciphertext sent`)),
    frame('decrypt', t(`Khôi phục thông điệp`, `Recover the message`),
      t(`Bob nâng bản mã lên lũy thừa d rồi lấy dư theo n. Số ban đầu xuất hiện trở lại.`, `Bob raises the ciphertext to d and reduces modulo n. The original number reappears.`),
      'local', t(`c = ${cipher}`, `c = ${cipher}`), t(`m = ${recovered}`, `m = ${recovered}`)),
    frame('round-trip', t(`Vì sao quay về 65?`, `Why return to 65?`),
      t(`Vì 65 nguyên tố cùng nhau với 3233, định lý Euler cho 65 mũ 3120 dư 1. Mười lăm nhóm như vậy chỉ để lại một thừa số 65.`, `Since 65 is coprime to 3233, Euler’s theorem gives 65 to the power 3120 remainder 1. Fifteen such groups leave one extra factor of 65.`),
      'local', t(`ed = 15φ + 1`, `ed = 15φ + 1`), t(`65 → 65`, `65 → 65`)),
    frame('repeat', t(`Lặp thông điệp`, `Repeat the message`),
      t(`Phép tính thô không có ngẫu nhiên. Cùng khóa và cùng đầu vào luôn cho cùng bản mã, làm lộ sự lặp lại.`, `The raw operation has no randomness. The same key and input always yield the same ciphertext, revealing repetition.`),
      'observe', t(`c₁ = ${cipher}`, `c₁ = ${cipher}`), t(`c₂ = ${power(message,e,n)}`, `c₂ = ${power(message,e,n)}`)),
    frame('oaep', t(`Thêm ngẫu nhiên`, `Add randomness`),
      t(`RSA-OAEP mã hóa biểu diễn có yếu tố ngẫu nhiên trước phép lũy thừa. Môđun minh họa quá nhỏ để chứa biểu diễn này.`, `RSA-OAEP uses randomized encoding before exponentiation. The toy modulus is too small to hold this encoding.`),
      'derive', t(`OAEP`, `OAEP`), t(`Mô tả khái niệm`, `Concept only`)),
    frame('hybrid', t(`Chia việc`, `Split the work`),
      t(`Trong một hệ mã lai, Alice dùng RSA-OAEP bảo vệ khóa đối xứng ngẫu nhiên. Mã hóa đối xứng có xác thực bảo vệ tệp.`, `In a hybrid scheme Alice protects a random symmetric key with RSA-OAEP. Authenticated symmetric encryption protects the file.`),
      'send', t(`Khóa đã bọc`, `Wrapped key`), t(`Tệp được mã hóa riêng`, `File encrypted separately`)),
    frame('tls', t(`Vai trò trong TLS`, `Role in TLS`),
      t(`TLS 1.3 có thể dùng chữ ký RSA-PSS để xác thực máy chủ. Phiên bản này đã bỏ vận chuyển khóa bằng RSA.`, `TLS 1.3 can use RSA-PSS signatures for server authentication. It removed RSA key transport.`),
      'reply', t(`RSA-PSS`, `RSA-PSS`), t(`Xác thực`, `Authentication`)),
    frame('recap', t(`Ranh giới mô hình`, `Model boundary`),
      t(`Phép tính khôi phục đúng 65 chỉ kiểm tra số học. Ứng dụng thật cần thư viện chuẩn và khóa được xác thực.`, `Recovering 65 checks only arithmetic. Real applications need standard libraries and authenticated keys.`),
      'derive', t(`65 → 2790 → 65`, `65 → 2790 → 65`), t(`Chỉ minh họa`, `Demo only`)),
  ],
};
