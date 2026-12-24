# Danh mục nội dung học tập theo mục đích (Curriculum Inventory)

Nguồn khảo sát trực tiếp trên trình duyệt ngày 2026-12-24:
- **Well-Kept Secrets** (`https://well-kept-secrets.vercel.app/`): **14 chương, 80 bài học, 934 bước** — Bảo mật, mật mã học, mạng, AI security, lượng tử và hệ thống thực tế.
- **Electronics 101** (`https://electronics-101-six.vercel.app/`): **10 danh mục, 68 bài học** — Điện tử cơ bản từ mạch kín, điện trở, LED/diode, tụ điện, transistor, cảm biến, op-amp, IC 555 đến logic số.
- **Designed to Scale** (`https://designed-to-scale.vercel.app/`): **9 module (40 bài học) + 23 bài thực hành + 6 Blueprints + 13 Cheatsheets** — Kiến trúc hệ thống phân tán, mở rộng quy mô, lưu trữ, giao tiếp, độ tin cậy.
- **Learn Arduino** (`https://learn-arduino-red.vercel.app/`): **16 bài học cơ bản** — Bo mạch Arduino Uno R3, breadboard, mạch LED/nút nhấn/cảm biến/động cơ và mô phỏng code trực tiếp.

> [!IMPORTANT]
> Giấy phép công khai của cả bốn site vẫn có trạng thái `unknown`. Ngày 2026-12-24, người dùng xác nhận có quyền đối với toàn bộ mã, nội dung, tài sản, sửa đổi/dịch và phân phối trong How Things Work; xem [bằng chứng xác nhận](../../research/source-permission.json) và [báo cáo lấy nguồn](SOURCE_RECOVERY_REPORT.md). Các bản tải về nằm riêng trong `research/source-snapshots/`. Nội dung và mô phỏng đang có trong ứng dụng vẫn là phần biên soạn độc lập; bản tải nguồn chưa được nhập vào bài học.

---

## 1. Hiện trạng ánh xạ vào hệ thống How Things Work

Hiện hệ thống đã có **12 bài học** (trạng thái `draft`, đã qua `pnpm content:validate`):

| Khóa học trong hệ thống | Bài đã có | Liên kết với danh mục tham khảo | Renderer |
|---|---|---|---|
| `electronics` | `closed-loop` (Mạch kín và mạch hở) | Electronics 101 · `/closed-loop` | `2d` |
| `electronics` | `ohms-law` (Định luật Ohm) | Electronics 101 · `/ohms-law` | `2d` |
| `electronics` | `series-parallel` (Mạch nối tiếp & song song) | Electronics 101 · `/series`, `/parallel` | `2d` |
| `electronics` | `rc-circuit` (Nạp/xả tụ điện RC) | Electronics 101 · `/cap-charge`, `/cap-fade` | `2d` |
| `electronics` | `logic-gates` (Cổng logic) | Electronics 101 · `/gates` | `2d` |
| `security` | `public-key` (Mật mã khóa công khai) | Well-Kept Secrets · Ch.03 (`#/key-exchange/1`, `#/rsa/1`, `#/signatures/1`) | `graph` |
| `security` | `tls-handshake` (TLS 1.3 Handshake) | Well-Kept Secrets · Ch.04 (`#/tls-handshake/1`) | `graph` |
| `networking` | `dns-resolution` (Phân giải DNS) | Well-Kept Secrets · Ch.04 (`#/dns/1`) | `graph` |
| `databases` | `btree-index` (B-tree / B+ tree Index) | Mở rộng độc lập | `2d` |
| `software-design` | `observer-pattern` (Observer Pattern) | Mở rộng độc lập | `graph` |
| `software-design` | `extract-method` (Extract Method) | Mở rộng độc lập | `2d` |
| `mechanics` | `piston` (Cơ cấu tay quay – con trượt) | Prototype 3D (R3F) | `3d` |

---

## 2. Danh sách nội dung theo mục đích học tập

### Nhóm A — Điện tử học trực quan (Electronics 101 · 68 bài)

Mô hình chuẩn khi vẽ lại vào hệ thống (`packages/simulation-engine` + `packages/renderer-2d` / `renderer-3d`):
- **Sơ đồ mạch SVG tương tác** (`renderer-2d`) + **biểu đồ thời gian / đặc tuyến** + **bảng chân trị** (cho mạch số) + **mô hình 3D** (cho bài cần quan sát linh kiện thực tế như breadboard).

#### A1. Nền tảng mạch điện (Basics · 9 bài)
*Mục đích: Hiểu dòng điện, điện áp, điện trở, mạch kín/hở, AC/DC và cách đo/lắp mạch thực tế.*
1. **Open and closed circuits** (`/closed-loop`) — Dòng điện cần mạch kín. *(Đã có: `closed-loop`)*
2. **Conductors & insulators** (`/conductors`) — Vật dẫn điện và cách điện. *(Chưa có)*
3. **Volts, amps & ohms** (`/ohms-law`) — Quan hệ V, I, R. *(Đã có: `ohms-law`)*
4. **Types of circuit** (`/circuit-types`) — 6 dạng mạch cơ bản. *(Chưa có)*
5. **Batteries: series & parallel** (`/cells`) — Ghép nguồn nối tiếp và song song. *(Chưa có)*
6. **AC and DC** (`/ac-dc`) — Dòng một chiều và xoay chiều + dạng sóng. *(Chưa có)*
7. **Using a breadboard** (`/breadboard`) — Cách nối dây trên breadboard. *(Chưa có)*
8. **Using a multimeter** (`/multimeter`) — Đo điện áp, dòng, trở bằng đồng hồ vạn năng. *(Chưa có)*
9. **Kirchhoff’s two rules** (`/kirchhoff`) — Định luật Kirchhoff dòng (KCL) và áp (KVL). *(Chưa có)*

#### A2. Điện trở & phân áp (Resistors · 10 bài)
*Mục đích: Điều tiết dòng điện, đọc vạch màu, ghép trở, chia áp và tính công suất nhiệt.*
10. **How a resistor works** (`/resistor`) — Hạn dòng qua tải. *(Chưa có)*
11. **Read the colour code** (`/colour-code`) — Giải mã vạch màu điện trở. *(Chưa có)*
12. **Resistors in series** (`/series`) — Điện trở nối tiếp. *(Đã có trong `series-parallel`)*
13. **Resistors in parallel** (`/parallel`) — Điện trở song song. *(Đã có trong `series-parallel`)*
14. **Standard values (E12)** (`/e12`) — Chuỗi giá trị chuẩn E12. *(Chưa có)*
15. **Voltage divider** (`/divider`) — Mạch cầu phân áp. *(Chưa có)*
16. **Variable resistor** (`/pot`) — Biến trở / chiết áp. *(Chưa có)*
17. **Pull-up and pull-down** (`/pullup`) — Điện trở kéo lên / kéo xuống chống nhiễu thả nổi. *(Chưa có)*
18. **Power and heat** (`/power`) — Công suất tiêu tán và phát nhiệt. *(Chưa có)*
19. **Wheatstone bridge** (`/bridge`) — Cầu Wheatstone đo trở chính xác. *(Chưa có)*

#### A3. LED & Diode (LEDs & Diodes · 8 bài)
*Mục đích: Hiểu tính dẫn điện một chiều, sụt áp thuận, ổn áp Zener và chỉnh lưu AC→DC.*
20. **One way only** (`/led-polarity`) — Phân cực LED. *(Chưa có)*
21. **Colours and volts** (`/led-colours`) — Điện áp thuận theo màu LED. *(Chưa có)*
22. **Too much current** (`/led-burn`) — Cần điện trở hạn dòng cho LED. *(Chưa có)*
23. **The plain diode** (`/diode`) — Diode chỉnh lưu cơ bản. *(Chưa có)*
24. **Zener diode** (`/zener`) — Ổn áp bằng diode Zener. *(Chưa có)*
25. **Bridge rectifier** (`/rectifier`) — Mạch cầu diode chỉnh lưu toàn sóng. *(Chưa có)*
26. **LEDs in series** (`/led-series`) — Ghép nối tiếp nhiều LED. *(Chưa có)*
27. **RGB colour mixing** (`/rgb`) — Phối màu bằng LED RGB. *(Chưa có)*

#### A4. Tụ điện (Capacitors · 9 bài)
*Mục đích: Hiểu tích trữ năng lượng điện trường, hằng số thời gian τ = RC, lọc nguồn và tạo trễ/dao động.*
28. **Like a water tank** (`/cap-tank`) — Mô hình tương tự bể nước. *(Chưa có)*
29. **Charge it up** (`/cap-charge`) — Nạp tụ RC. *(Đã có trong `rc-circuit`)*
30. **Fading light** (`/cap-fade`) — Xả tụ làm LED tắt dần. *(Đã có trong `rc-circuit`)*
31. **Only while charging** (`/cap-flash`) — Tụ chỉ dẫn dòng biến thiên (DC blocking). *(Chưa có)*
32. **In series & parallel** (`/cap-pair`) — Ghép tụ nối tiếp và song song. *(Chưa có)*
33. **Smoothing** (`/cap-smooth`) — Tụ lọc san phẳng gợn sóng sau chỉnh lưu. *(Chưa có)*
34. **Timed delay** (`/cap-delay`) — Tạo trễ thời gian bằng RC. *(Chưa có)*
35. **Reading the code** (`/cap-code`) — Đọc mã số trên tụ điện. *(Chưa có)*
36. **Two flashing LEDs** (`/flasher`) — Mạch dao động đa hài 2 LED nhấp nháy. *(Chưa có)*

#### A5. Công tắc & Nút nhấn (Switches & Buttons · 4 bài)
*Mục đích: Điều khiển đóng/ngắt cơ học và tạo logic AND/OR/đảo chiều đơn giản.*
37. **Push to light** (`/push-button`) — Nút nhấn nhả (momentary). *(Chưa có)*
38. **Slide switch** (`/slide-switch`) — Công tắc gạt giữ trạng thái. *(Chưa có)*
39. **AND & OR** (`/and-or`) — Logic AND/OR bằng công tắc nối tiếp/song song. *(Chưa có)*
40. **Two-way switch** (`/two-way`) — Công tắc đảo chiều (mạch cầu thang SPDT). *(Chưa có)*

#### A6. Transistor (6 bài)
*Mục đích: Dùng dòng nhỏ điều khiển dòng lớn (khuếch đại và chuyển mạch điện tử).*
41. **Current control** (`/transistor-control`) — Điều khiển dòng collector bằng dòng base. *(Chưa có)*
42. **A current switch** (`/transistor-switch`) — Transistor làm công tắc điện tử. *(Chưa có)*
43. **Current gain** (`/transistor-gain`) — Hệ số khuếch đại dòng β. *(Chưa có)*
44. **NPN and PNP** (`/npn-pnp`) — So sánh NPN và PNP. *(Chưa có)*
45. **Touch switch** (`/darlington`) — Cặp Darlington khuếch đại cực lớn (cảm ứng chạm). *(Chưa có)*
46. **Turn it round: NOT** (`/transistor-not`) — Cổng đảo NOT bằng transistor. *(Chưa có)*

#### A7. Cảm biến (Sensors · 7 bài)
*Mục đích: Chuyển đổi đại lượng vật lý (ánh sáng, nhiệt độ, từ trường) thành tín hiệu điện.*
47. **Light sensor** (`/ldr-meter`) — Quang trở LDR. *(Chưa có)*
48. **Night light** (`/night-light`) — Đèn tự bật khi tối. *(Chưa có)*
49. **Temperature sensor** (`/thermistor`) — Nhiệt điện trở NTC/PTC. *(Chưa có)*
50. **Reed switch** (`/reed`) — Công tắc từ (reed switch). *(Chưa có)*
51. **Heat alarm** (`/heat-alarm`) — Mạch báo quá nhiệt. *(Chưa có)*
52. **Adjustable night light** (`/night-set`) — Chỉnh ngưỡng bật đèn bằng biến trở. *(Chưa có)*
53. **Hall-effect sensor** (`/hall`) — Cảm biến hiệu ứng Hall đo từ trường. *(Chưa có)*

#### A8. Op-Amp & Bộ so sánh (Op-Amps & Comparators · 5 bài)
*Mục đích: So sánh điện áp, đệm áp, khuếch đại tín hiệu và chống rung chuyển trạng thái (Schmitt trigger).*
54. **An op-amp compares** (`/opamp-compare`) — Bộ so sánh điện áp. *(Chưa có)*
55. **Voltage follower** (`/follower`) — Mạch đệm áp (unity-gain buffer). *(Chưa có)*
56. **Amplifier with gain** (`/amplifier`) — Khuếch đại có hệ số gain. *(Chưa có)*
57. **Comparator night light** (`/comparator`) — Đèn cảm biến ánh sáng dùng bộ so sánh. *(Chưa có)*
58. **Hysteresis (Schmitt trigger)** (`/schmitt`) — Độ trễ chống nhiễu chuyển mạch. *(Chưa có)*

#### A9. IC định thời 555 (The 555 Timer · 4 bài)
*Mục đích: Tạo xung đơn, xung vuông tuần hoàn, âm thanh và điều chế độ rộng xung (PWM).*
59. **One-shot timer** (`/monostable`) — Chế độ đơn ổn (Monostable). *(Chưa có)*
60. **Flasher and duty cycle** (`/astable`) — Chế độ phi ổn (Astable) và chu kỳ nhiệm vụ. *(Chưa có)*
61. **Tone generator** (`/tone`) — Phát âm thanh qua loa. *(Chưa có)*
62. **PWM dimmer** (`/pwm`) — Điều chỉnh độ sáng LED bằng PWM. *(Chưa có)*

#### A10. Logic & Điện tử số (Logic & Digital · 6 bài)
*Mục đích: Từ cổng logic cơ bản đến bộ nhớ 1-bit (latch), bộ đếm nhị phân và hiển thị 7 đoạn.*
63. **Logic gates** (`/gates`) — NOT, AND, OR, XOR + bảng chân trị. *(Đã có: `logic-gates`)*
64. **NAND builds everything** (`/nand`) — Tính phổ quát của cổng NAND. *(Chưa có)*
65. **What counts as a 1** (`/logic-levels`) — Ngưỡng mức logic 0/1. *(Chưa có)*
66. **A latch that remembers** (`/latch`) — Mạch chốt SR Latch nhớ 1 bit. *(Chưa có)*
67. **Binary counter** (`/counter`) — Bộ đếm nhị phân 4-bit. *(Chưa có)*
68. **7-segment display** (`/display`) — Giải mã và hiển thị LED 7 đoạn. *(Chưa có)*

---

### Nhóm B — Mật mã học & An toàn hệ thống (Well-Kept Secrets · 80 bài)

Mô hình chuẩn khi vẽ lại vào hệ thống (`packages/simulation-engine` + `packages/renderer-graph` / `renderer-2d`):
- **Sơ đồ luồng / chuỗi bước tương tác** (`GraphRenderer`, `SequenceDiagram`, `StepTimeline`) với Play/Pause/Step/Replay, thanh chỉ số trực tiếp (ví dụ: kẻ nghe lén đọc được gì, trạng thái khóa, độ an toàn).

#### Ch.01. Bức tranh toàn cảnh & Mục tiêu bảo mật (The Stakes · 4 bài)
*Mục đích: Hiểu vì sao hạ tầng số cần mật mã và 5 mục tiêu bảo mật cốt lõi.*
1. **What Runs on Cryptography** (`#/what-runs-on-crypto/1`, 10 bước) — Hạ tầng phụ thuộc vào mật mã.
2. **Who’s on the Wire** (`#/who-is-on-the-wire/1`, 10 bước) — Đường đi của một gói tin và các điểm có thể nghe lén.
3. **What “Secure” Means** (`#/security-goals/1`, 12 bước) — Bí mật, toàn vẹn, xác thực, tươi mới (freshness), sẵn sàng.
4. **The Math the World Bets On** (`#/hard-problems/1`, 11 bước) — Hàm một chiều (dễ tính thuận, bất khả thi tính ngược).

#### Ch.02. Mật mã cổ điển, Đối xứng & Băm (Secret Codes · 6 bài)
*Mục đích: Hiểu mã hóa đối xứng, kích thước khóa, block modes, hàm băm, MAC và tính ngẫu nhiên.*
5. **From Caesar to Enigma** (`#/caesar-to-enigma/1`, 12 bước) — Lịch sử mật mã và điểm yếu thống kê.
6. **Keys & Brute Force** (`#/keys-brute-force/1`, 11 bước) — Vì sao 56-bit bị phá còn 128-bit thì không.
7. **The ECB Penguin** (`#/block-modes/1`, 11 bước) — Rò rỉ mẫu ở chế độ ECB và cách CBC/CTR/GCM khắc phục.
8. **Hash Functions** (`#/hashing/1`, 11 bước) — Dấu vân tay dữ liệu và xung đột MD5/SHA-1.
9. **Tamper Seals** (`#/tamper-seals/1`, 11 bước) — MAC và AEAD phát hiện sửa đổi dữ liệu.
10. **Randomness** (`#/randomness/1`, 10 bước) — Rủi ro khi bộ sinh số ngẫu nhiên yếu.

#### Ch.03. Mật mã khóa công khai (Public Keys · 5 bài)
*Mục đích: Trao đổi khóa trên kênh công khai, mã hóa bất đối xứng và chữ ký số.*
11. **Diffie–Hellman Key Exchange** (`#/key-exchange/1`, 13 bước) — Thỏa thuận khóa chung trước mặt kẻ nghe lén. *(Liên quan: `public-key`)*
12. **RSA Step by Step** (`#/rsa/1`, 13 bước) — Minh họa từng bước với số nhỏ. *(Liên quan: `public-key`)*
13. **Why Factoring Is Hard** (`#/factoring/1`, 13 bước) — Bài toán phân tích thừa số nguyên tố.
14. **Elliptic Curves** (`#/elliptic-curves/1`, 12 bước) — Đường cong Elliptic (ECC): khóa nhỏ, nhanh hơn.
15. **Digital Signatures** (`#/signatures/1`, 11 bước) — Chữ ký số xác minh người gửi và toàn vẹn. *(Liên quan: `public-key`)*

#### Ch.04. HTTPS & Hạ tầng Web (HTTPS & the Web · 5 bài)
*Mục đích: Hiểu chuỗi bảo vệ từ DNS → Chứng chỉ CA → TLS 1.3 → HSTS.*
16. **HTTP in the Clear** (`#/http-in-the-clear/1`, 11 bước) — Rủi ro truyền văn bản thuần.
17. **Certificates & Authorities** (`#/certificates/1`, 11 bước) — Chuỗi tin cậy CA và chứng chỉ X.509.
18. **The TLS 1.3 Handshake** (`#/tls-handshake/1`, 13 bước) — Bắt tay TLS 1.3. *(Đã có: `tls-handshake`)*
19. **Forging the Internet’s Phone Book** (`#/dns/1`, 11 bước) — Phân giải DNS và giả mạo DNS. *(Đã có: `dns-resolution`)*
20. **SSL Stripping & HSTS** (`#/ssl-stripping/1`, 10 bước) — Tấn công hạ cấp HTTP và cơ chế HSTS.

#### Ch.05. An toàn Wi-Fi & Mạng công cộng (Wi-Fi & the Café · 5 bài)
*Mục đích: Cơ chế truyền sóng vô tuyến, sự sụp đổ của WEP, WPA2/WPA3 và tấn công MITM ở quán cà phê.*
21. **Radio Anyone Can Hear** (`#/how-wifi-works/1`, 11 bước)
22. **WEP: Broken by Design** (`#/wep/1`, 11 bước)
23. **WPA2 & the 4-Way Handshake** (`#/wpa2/1`, 11 bước)
24. **Cracking Wi-Fi Passwords** (`#/wifi-cracking/1`, 11 bước)
25. **The Café Attacker** (`#/cafe-mitm/1`, 12 bước)

#### Ch.06. Đăng nhập & Định danh (Logins & Identity · 5 bài)
*Mục đích: Lưu trữ mật khẩu an toàn, session/cookie, 2FA, Passkeys và OAuth/OIDC.*
26. **Storing & Cracking Passwords** (`#/password-storage/1`, 12 bước)
27. **Sessions & Cookies** (`#/sessions-cookies/1`, 12 bước)
28. **Phishing & Two-Factor** (`#/phishing-2fa/1`, 13 bước)
29. **Passkeys** (`#/passkeys/1`, 11 bước)
30. **Log in with Google** (`#/oauth/1`, 12 bước)

#### Ch.07. Lỗ hổng phần mềm (Breaking Software · 5 bài)
*Mục đích: Cơ chế khai thác và phòng thủ các lỗ hổng phổ biến: SQLi, XSS, tràn bộ đệm, zero-day, chuỗi cung ứng.*
31. **SQL Injection** (`#/sql-injection/1`, 11 bước)
32. **Cross-Site Scripting** (`#/xss/1`, 12 bước)
33. **Memory Bugs & Heartbleed** (`#/memory-bugs/1`, 13 bước)
34. **Zero-Days & Spyware** (`#/zero-days/1`, 12 bước)
35. **Supply-Chain Attacks** (`#/supply-chain/1`, 13 bước)

#### Ch.08. Thanh toán & Tiền tệ truyền thống (Money · 5 bài)
*Mục đích: Luồng thanh toán thẻ, chip EMV, NFC/ví điện tử, thanh toán trực tuyến và hệ thống liên ngân hàng.*
36. **Anatomy of a Card Payment** (`#/card-payment/1`, 11 bước)
37. **From Stripe to Chip** (`#/stripe-to-chip/1`, 12 bước)
38. **Tap to Pay & Wallets** (`#/contactless/1`, 12 bước)
39. **Paying Online** (`#/online-payments/1`, 12 bước)
40. **Bank Heists** (`#/bank-heists/1`, 12 bước)

#### Ch.09. Tiền mã hóa & Blockchain (Cryptocurrency · 7 bài)
*Mục đích: Giải quyết bài toán chi tiêu kép, Proof of Work, khóa/ví, giao dịch UTXO, smart contract và rủi ro.*
41. **Money Without a Bank** (`#/double-spend/1`, 10 bước)
42. **Blocks & Proof of Work** (`#/blockchain/1`, 12 bước)
43. **Keys, Wallets & Seed Phrases** (`#/bitcoin-keys/1`, 11 bước)
44. **Anatomy of a Bitcoin Transaction** (`#/bitcoin-transaction/1`, 11 bước)
45. **Smart Contracts & DeFi Hacks** (`#/smart-contracts/1`, 12 bước)
46. **What Could Break Bitcoin** (`#/breaking-bitcoin/1`, 12 bước)
47. **Crypto Heists** (`#/crypto-heists/1`, 12 bước)

#### Ch.10. Hạ tầng trọng yếu (Critical Infrastructure · 7 bài)
*Mục đích: Hiểu rủi ro ở định tuyến BGP, cáp biển/GPS, mạng viễn thông SS7, lưới điện, hệ thống công nghiệp và sự cố diện rộng.*
48. **Hijacking the Internet’s Map** (`#/bgp/1`, 12 bước)
49. **Cables, Satellites & GPS** (`#/cables-satellites/1`, 12 bước)
50. **Phone Networks & SS7** (`#/telecom/1`, 12 bước)
51. **Turning Off the Lights** (`#/power-grid/1`, 12 bước)
52. **Stuxnet** (`#/stuxnet/1`, 12 bước)
53. **Ransomware Meets the Real World** (`#/ransomware/1`, 12 bước)
54. **One Bad Update** (`#/one-bad-update/1`, 12 bước)

#### Ch.11. Kỷ nguyên AI & An toàn AI (The AI Age · 7 bài)
*Mục đích: Tác động của AI đến mật mã, săn lỗi, deepfake, prompt injection, agent cầm khóa và đầu độc mô hình.*
55. **Can AI Break Encryption?** (`#/ai-vs-encryption/1`, 12 bước)
56. **AI Bug Hunters** (`#/ai-bug-hunters/1`, 12 bước)
57. **Deepfakes & AI Phishing** (`#/deepfakes/1`, 12 bước)
58. **Prompt Injection** (`#/prompt-injection/1`, 12 bước)
59. **AI Agents With Keys** (`#/ai-agents/1`, 12 bước)
60. **Poisoned Models & Data** (`#/poisoned-models/1`, 12 bước)
61. **Guarding the Models** (`#/guarding-models/1`, 12 bước)

#### Ch.12. Máy tính lượng tử (Quantum Computers · 9 bài)
*Mục đích: Qubit, giao thoa lượng tử, thuật toán Shor & Grover, sửa lỗi lượng tử và tác động thực tế tới RSA/AES.*
62. **Bits & Qubits** (`#/qubits/1`, 11 bước)
63. **Interference** (`#/interference/1`, 9 bước)
64. **Shor’s Algorithm** (`#/shor/1`, 12 bước)
65. **Grover’s Algorithm** (`#/grover/1`, 12 bước)
66. **Noise & Error Correction** (`#/error-correction/1`, 12 bước)
67. **How Big a Machine Breaks RSA?** (`#/breaking-rsa-2048/1`, 12 bước)
68. **Headlines vs Reality** (`#/quantum-headlines/1`, 12 bước)
69. **Harvest Now, Decrypt Later** (`#/harvest-now/1`, 12 bước)
70. **Bitcoin vs Quantum** (`#/bitcoin-vs-quantum/1`, 12 bước)

#### Ch.13. Mật mã hậu lượng tử (Post-Quantum · 6 bài)
*Mục đích: Hiểu bài toán mạng tinh thể (Lattices), ML-KEM, TLS lai (X25519MLKEM768), chữ ký PQC và lộ trình chuyển đổi.*
71. **Lattices** (`#/lattices/1`, 13 bước)
72. **ML-KEM Step by Step** (`#/ml-kem/1`, 12 bước)
73. **X25519MLKEM768: Post-Quantum TLS** (`#/pq-tls/1`, 12 bước)
74. **Post-Quantum Signatures** (`#/pq-signatures/1`, 10 bước)
75. **Post-Quantum Chat & SSH** (`#/pq-messaging/1`, 12 bước)
76. **The Great Migration** (`#/pq-migration/1`, 11 bước)

#### Ch.14. Hệ thống tổng thể (Whole Systems · 4 bài)
*Mục đích: Tổng hợp kiến thức vào mã hóa đầu cuối (E2EE), VPN/Tor, phân tích sự cố thực tế và phòng thủ nhiều lớp.*
77. **End-to-End Encryption** (`#/e2e-encryption/1`, 12 bước)
78. **VPNs & Tor** (`#/vpn-tor/1`, 13 bước)
79. **Anatomy of a Breach** (`#/anatomy-of-a-breach/1`, 12 bước)
80. **What Would Break the World?** (`#/what-breaks-the-world/1`, 12 bước)

---

## 3. Lộ trình từng bước vẽ lại & trình bày vào hệ thống

Mỗi bài học mới đưa vào **How Things Work** đi theo 4 bước chuẩn:
1. **Mô hình hóa thuần TypeScript** (`packages/simulation-engine/src/models/<id>/index.ts` + test bất biến/biên).
2. **Vẽ mô hình trực quan** (`packages/renderer-2d/src/views/<id>/index.tsx` hoặc `packages/renderer-graph/src/views/<id>/index.tsx` + test jsdom).
3. **Biên soạn nội dung song ngữ & kiểm tra kiến thức** (`content/<course>/<id>/{lesson.json,vi.mdx,en.mdx,quiz.json}`).
4. **Đăng ký allowlist & kiểm thử** (`apps/web/src/simulations/registry.ts` + `pnpm content:validate`, `pnpm typecheck`, `pnpm test`).

### Đề xuất thứ tự ưu tiên theo đợt (Batch)

| Đợt | Nhóm mục tiêu | Bài cụ thể đề xuất | Renderer chính |
|---|---|---|---|
| **Đợt 1** (Hoàn thiện nền tảng Điện tử) | A1–A2 (Basics & Resistors) | `closed-loop`, `conductors`, `voltage-divider`, `kirchhoff` | `2d` (SVG + biểu đồ) |
| **Đợt 2** (Linh kiện bán dẫn & DAO ĐỘNG) | A3, A6, A9 (Diodes, Transistors, 555) | `led-polarity`, `bridge-rectifier`, `transistor-switch`, `timer-555-astable` | `2d` (SVG + waveform) |
| **Đợt 3** (Mật mã & Web cơ bản) | Ch.02–Ch.04 (Secret Codes, Public Keys, HTTPS) | `block-modes` (ECB Penguin), `hashing`, `diffie-hellman`, `certificates-ca` | `graph` / `2d` |
| **Đợt 4** (Xác thực & Lỗ hổng phần mềm) | Ch.06–Ch.07 (Logins, Breaking Software) | `password-storage`, `sessions-cookies`, `sql-injection`, `xss` | `graph` |
| **Đợt 5** (Lượng tử & Hậu lượng tử) | Ch.12–Ch.13 (Quantum, PQC) | `bits-qubits`, `shors-algorithm`, `lattices`, `ml-kem` | `2d` / `graph` |


---

### Nhóm C — Thiết kế hệ thống (Designed to Scale · 40 bài học + 23 thực hành + 6 Blueprints)

Mô hình chuẩn khi vẽ lại vào hệ thống (`packages/simulation-engine` + `packages/renderer-graph` / `renderer-2d`):
- **Sơ đồ kiến trúc isometric / node-edge** có luồng gói tin request/response/error di chuyển theo từng bước (`StepTimeline` + Play/Pause/Replay), **chỉ số trực tiếp** (round trips, latency, throughput) và **thanh trượt quy mô** (cho Blueprints).

#### C1. Nền tảng & Mở rộng quy mô (Foundations & Scaling · 8 bài)
*Mục đích: Hiểu vòng đời request, độ trễ/thông lượng, ước lượng nhanh và cách mở rộng hệ thống (vertical/horizontal, LB, stateless, cache, CDN).*
1. **How a Request Travels** (`#/request-lifecycle/1`)
2. **Latency & Throughput** (`#/latency-throughput/1`)
3. **Napkin Math** (`#/napkin-math/1`)
4. **Vertical vs Horizontal** (`#/vertical-horizontal/1`)
5. **Load Balancing** (`#/load-balancing/1`)
6. **Stateless Services** (`#/stateless/1`)
7. **Caching** (`#/caching/1`)
8. **Content Delivery** (`#/cdn/1`)

#### C2. Dữ liệu & Lưu trữ phân tán (Data & Storage · 11 bài)
*Mục đích: Chọn SQL/NoSQL, tối ưu chỉ mục (`btree-index` đã có), storage engine, sao chép, phân mảnh (sharding), nhất quán CAP & đồng thuận.*
9. **SQL vs NoSQL** (`#/sql-nosql/1`)
10. **Indexes** (`#/indexes/1`) — *(Liên quan: `databases/btree-index` đã có)*
11. **Storage Engines** (`#/storage-engines/1`)
12. **Replication** (`#/replication/1`)
13. **Sharding** (`#/sharding/1`)
14. **Consistent Hashing** (`#/consistent-hashing/1`)
15. **Unique IDs at Scale** (`#/unique-ids/1`)
16. **CAP & Consistency** (`#/cap/1`)
17. **Consensus & Leaders** (`#/consensus/1`)
18. **Transactions & Isolation** (`#/transactions/1`)
19. **Files & Media** (`#/files/1`)

#### C3. Giao tiếp & Độ tin cậy (Communication & Reliability · 8 bài)
*Mục đích: Thiết kế API (REST/RPC/GraphQL), hàng đợi, Pub/Sub, thời gian thực, dự phòng lỗi, giới hạn tốc độ, timeout/retry và giám sát.*
20. **REST, RPC & GraphQL** (`#/apis/1`)
21. **Message Queues** (`#/queues/1`)
22. **Pub/Sub & Events** (`#/pubsub/1`)
23. **Real-time Updates** (`#/realtime/1`)
24. **Redundancy & Failover** (`#/redundancy/1`)
25. **Rate Limiting** (`#/rate-limiting/1`)
26. **Timeouts & Retries** (`#/timeouts-retries/1`)
27. **Observability** (`#/observability/1`)

#### C4. Kiến trúc, Bảo mật, Vận hành & Hệ thống hoàn chỉnh (Architecture, Security, Shipping & Whole Systems · 13 bài)
*Mục đích: Tách dịch vụ (microservices, service discovery, saga, batch/stream), xác thực/phân quyền/mã hóa, CI/CD và bài toán thiết kế tổng thể.*
28. **Monolith vs Microservices** (`#/microservices/1`)
29. **Service Discovery** (`#/service-discovery/1`)
30. **Sagas & Distributed Tx** (`#/sagas/1`)
31. **Batch & Stream Processing** (`#/batch-stream/1`)
32. **Authentication** (`#/authentication/1`)
33. **Authorization** (`#/authorization/1`)
34. **Encryption & Secrets** (`#/encryption/1`)
35. **Testing** (`#/testing/1`)
36. **CI/CD & Deployments** (`#/cicd/1`)
37. **HLD & LLD** (`#/hld-lld/1`)
38. **Design a URL Shortener** (`#/design-url-shortener/1`)
39. **Design a News Feed** (`#/design-news-feed/1`)
40. **Design a Chat System** (`#/design-chat/1`)

#### C5. Thực hành & Bản thiết kế mẫu (Practice 23 bài + Blueprints 6 mẫu + Cheatsheets 13 trang)
- **Fix the incident (8 bài):** `db-melting`, `retry-storm`, `replica-lag`, `hot-shard`, `poison-message`, `half-trip`, `invoice-1043`, `bad-deploy`.
- **Spot the weak point (3 bài):** `spof`, `bottleneck`, `pinned-state`.
- **Do the math (3 bài):** `napkin`, `latency-math`, `nines`.
- **Quick check (9 bài):** Kiểm tra theo 9 module.
- **Blueprints (6 mẫu theo thanh trượt quy mô):** SaaS (`#/blueprints/saas`), Online Shop (`#/blueprints/shop`), Marketplace (`#/blueprints/marketplace`), Mobile Backend (`#/blueprints/mobile`), Media-Sharing (`#/blueprints/media`), Real-time (`#/blueprints/realtime`).
- **Cheatsheets (13 trang):** 9 tóm tắt module + `numbers`, `pick`, `failures`, `interview`.

---

### Nhóm D — Lập trình & Mạch Arduino (Learn Arduino · 16 bài)

Mô hình chuẩn khi vẽ lại vào hệ thống (`packages/renderer-3d` + `packages/simulation-engine`):
- **Bàn thí nghiệm 3D** (Arduino Uno R3 + breadboard + dây nối + linh kiện tương tác) + **lớp phủ dòng điện / sơ đồ nguyên lý** + **trình chỉnh sửa/chạy code Arduino đơn giản + Serial Monitor** (an toàn, không `eval` JS tùy ý).

*Mục đích: Làm quen phần cứng Arduino Uno, xuất/nhập số (digital I/O), xuất/nhập tương tự (analog/PWM), cảm biến, âm thanh và điều khiển cơ cấu chấp hành.*
1. **Meet the board** (`/`) — Nhận diện bo mạch Arduino Uno (ATmega328P, USB-B, chân Digital/Analog/Power).
2. **Blink an LED** (`#blink`) — Nhấp nháy LED (Digital Output).
3. **Push a button** (`#button`) — Đọc nút nhấn (Digital Input).
4. **Turn a knob** — Đọc biến trở (Analog Input).
5. **Mix colours** — Phối màu LED RGB (PWM).
6. **Sense light** — Cảm biến ánh sáng (LDR).
7. **Read a sensor** — Đọc cảm biến & Serial Monitor.
8. **Make a sound** — Phát âm thanh qua buzzer/loa.
9. **Mini piano** — Đàn piano mini nhiều nút nhấn.
10. **Control a motor** — Điều khiển động cơ DC.
11. **Sense heat** — Cảm biến nhiệt độ.
12. **Sweep a servo** — Điều khiển góc quay động cơ Servo.
13. **Spin the wheel** — Điều khiển tốc độ/chiều quay động cơ.
14. **Smart plant** — Hệ thống theo dõi cây trồng thông minh.
15. **Feel the force** — Cảm biến lực (FSR).
16. **Build a project** — Dự án tổng hợp: Cảm biến lùi / đỗ xe (Parking sensor).
