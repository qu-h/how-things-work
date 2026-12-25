# Kế hoạch: vật dụng trong nhà bằng mô hình 3D

Trạng thái: **đề xuất, chưa vẽ bài nào**. Lập ngày 2026-12-25.
Bài mẫu: [quạt điện](../content/mechanics/electric-fan/). Nguồn tham khảo cho từng bài: [HOUSEHOLD_SOURCES.md](research/HOUSEHOLD_SOURCES.md).

## 1. Danh sách và thứ tự

Tiêu chí chọn: có trong hầu hết gia đình Việt Nam, bên trong có cơ chế đáng xem, và mỗi bài dạy một nguyên lý mới. Thứ tự đi từ dễ vẽ đến khó vẽ, bài sau dùng lại phần đã dựng ở bài trước.

| Đợt | Vật dụng | `id` | Nguyên lý chính | Độ khó vẽ |
|---|---|---|---|---|
| 1 | Ấm siêu tốc | `electric-kettle` | Lưỡng kim tự ngắt khi nước sôi | Thấp |
| 1 | Nồi cơm điện (loại nút gạt) | `rice-cooker` | Nam châm mất từ tính khi nóng | Thấp |
| 1 | Bồn cầu xả nước | `flush-toilet` | Phao và xi phông | Vừa (mặt nước) |
| 1 | Ổ khóa chìa | `door-lock` | Các chốt thẳng hàng | Thấp |
| 2 | Máy sấy tóc | `hair-dryer` | Dây nóng, luồng gió, ngắt quá nhiệt | Thấp |
| 2 | Bóng đèn LED | `led-bulb` | Chip LED xanh và lớp phốt pho | Thấp |
| 2 | Aptomat chống giật | `circuit-breaker` | Ba cách ngắt điện | Vừa |
| 2 | Đồng hồ treo tường | `wall-clock` | Thạch anh, động cơ bước, bánh răng | Vừa |
| 3 | Tủ lạnh | `refrigerator` | Bơm nhiệt bằng môi chất | Cao |
| 3 | Máy giặt cửa trước | `washing-machine` | Lồng quay, giảm xóc, cấp và xả nước | Cao |
| 3 | Bếp từ | `induction-cooktop` | Dòng điện xoáy trong đáy nồi | Vừa |
| 3 | Bếp gas | `gas-stove` | Trộn gió, đánh lửa, ngắt gas khi tắt lửa | Vừa |
| 4 | Điều hòa | `air-conditioner` | Chu trình lạnh chia hai cục | Cao |
| 4 | Lò vi sóng | `microwave-oven` | Sóng làm nóng nước trong thức ăn | Cao |

Dự phòng: bàn là, máy hút bụi, máy xay sinh tố, bình nóng lạnh. Các món này dùng lại phần lớn nguyên lý ở trên nên chưa ưu tiên.

## 2. Tiêu chuẩn chung

Giữ những gì đã dùng được ở bài quạt:

- **Mỗi bộ phận một màu.** Bấm vào bộ phận thì phần khác mờ đi và hiện chức năng. Mọi bộ phận nhìn thấy được đều có mô tả, kể cả công tắc và dây.
- **Có góc Toàn cảnh và Tách rời**, thêm 1–3 góc cận cảnh cho cơ chế chính.
- **Bấm trực tiếp trên vật** để dùng: gạt cần nồi cơm, bấm nút xả, vặn chìa.
- **Một thí nghiệm hỏng hóc** mỗi bài, để thấy bộ phận đó quan trọng ra sao.
- **Dòng điện vẽ đúng bản chất:** điện xoay chiều thì hạt dao động tại chỗ, điện một chiều thì hạt chạy theo một hướng.
- Hình được làm chậm hoặc phóng to thì phải ghi rõ. Số liệu minh họa được nêu ở mục "Giới hạn mô hình".

Màu thống nhất giữa các bài:

| Ý nghĩa | Màu |
|---|---|
| Dây nóng / dây nguội / dây đất | đỏ `#c2453b` / xanh dương `#3b6fc4` / sọc vàng lục |
| Hạt điện | vàng `#ffe45c` |
| Nóng → lạnh | đỏ cam → xanh dương |
| Nước, gió | xanh lam nhạt |
| Bộ phận ngắt an toàn | tím `#7455d9` |
| Cực bắc / cực nam | đỏ `#ef3b3b` / xanh `#2f6fed` |

## 3. Nội dung từng bài

### 3.1 Ấm siêu tốc
- **Câu hỏi mở đầu:** ấm làm sao biết nước đã sôi?
- **Bộ phận:** thân ấm, mâm nhiệt, ống dẫn hơi, đĩa lưỡng kim, công tắc, đế xoay ba tiếp điểm, cầu ngắt khi cạn nước.
- **Góc nhìn:** Toàn cảnh, Tách rời, Đường hơi nước (cắt dọc), Công tắc.
- **Chuyển động:** nước nóng dần đổi màu, bọt sôi, hơi đi xuống ống, đĩa lưỡng kim bật sang chiều cong ngược lại, cần gạt nhả.
- **Thí nghiệm:** mở nắp khi đun, hơi thoát ra ngoài nên ấm không tự ngắt. Đun cạn thì cầu ngắt ở đáy làm việc.
- **Model:** nhiệt lượng P·t = m·c·ΔT, dừng ở 100 °C, nhiệt độ đĩa lưỡng kim trễ sau hơi nước.

### 3.2 Nồi cơm điện
- **Câu hỏi mở đầu:** nồi không có cảm biến độ chín, vậy vì sao cơm vừa chín là nút bật lên?
- **Bộ phận:** nắp, lòng nồi, mâm nhiệt, nam châm, miếng ferit, lò xo, cần gạt, tiếp điểm, điện trở giữ ấm.
- **Góc nhìn:** Toàn cảnh, Tách rời, Cụm nam châm (cắt dọc), Mạch điện.
- **Chuyển động:** nước cạn dần, nhiệt độ đứng ở khoảng 100 °C rồi vọt lên, ferit mất từ tính, lò xo đẩy cần xuống, mạch chuyển sang giữ ấm.
- **Thí nghiệm:** đổi lượng nước để xem thời gian nấu thay đổi. Nấu không có nước thì nút bật gần như ngay.
- **Model:** hai giai đoạn: đun nóng, rồi bay hơi ở nhiệt độ không đổi. Ngưỡng ngắt đặt trên 100 °C một chút, là giá trị minh họa vì các nguồn nêu khác nhau.

### 3.3 Bồn cầu xả nước
- **Câu hỏi mở đầu:** vì sao nước chỉ cần đổ nhanh là cuốn sạch mà không cần bơm?
- **Bộ phận:** két nước, nút xả, van xả, phao, van cấp nước, ống tràn, lòng bồn, đường xi phông.
- **Góc nhìn:** Toàn cảnh, Trong két, Mặt cắt xi phông.
- **Chuyển động:** van nhấc, nước đổ, xi phông hình thành rồi mất khi không khí lọt vào, phao hạ rồi nâng, van cấp đóng.
- **Thí nghiệm:** van xả hở làm nước chảy rỉ liên tục. Chỉnh phao cao hoặc thấp.
- **Model:** mực nước két theo lưu lượng vào và ra. Xi phông bật khi lưu lượng vượt ngưỡng.
- **Lưu ý:** nhiều nguồn mô tả van lật kiểu Mỹ. Bồn cầu ở Việt Nam thường có hai nút xả, cần xem mẫu thật trước khi vẽ.

### 3.4 Ổ khóa chìa
- **Câu hỏi mở đầu:** chỉ vài mấp mô trên chìa mà sao chìa khác không mở được?
- **Bộ phận:** vỏ, lõi xoay, chốt dưới, chốt trên, lò xo, chìa, then cửa.
- **Góc nhìn:** Toàn cảnh, Tách rời, Mặt cắt hàng chốt.
- **Chuyển động:** chìa vào đẩy từng chốt lên xuống, đường tiếp giáp sáng lên khi mọi chốt thẳng hàng, lõi xoay kéo then.
- **Thí nghiệm:** đổi độ cao từng răng chìa bằng thanh trượt để tự làm đúng chìa.
- **Model:** hình học thuần: độ lệch của từng chốt so với đường tiếp giáp.
- **Phạm vi:** dạy nguyên lý, không hướng dẫn phá khóa.

### 3.5 Máy sấy tóc
- **Câu hỏi mở đầu:** dây bên trong nóng đỏ, sao vỏ nhựa không chảy?
- **Bộ phận:** động cơ, quạt, dây nicrom trên khung mica, công tắc, lưỡng kim ngắt nhiệt, cầu chì nhiệt, lưới lọc.
- **Góc nhìn:** Toàn cảnh, Tách rời, Luồng gió (vỏ trong suốt).
- **Chuyển động:** hạt gió đổi màu từ lạnh sang nóng khi qua dây.
- **Thí nghiệm:** bịt lưới lọc: gió yếu, nhiệt độ tăng, lưỡng kim ngắt, nguội rồi đóng lại.
- **Model:** độ tăng nhiệt của gió = công suất / (lưu lượng × nhiệt dung).

### 3.6 Bóng đèn LED
- **Câu hỏi mở đầu:** chip phát ánh sáng xanh, sao đèn lại trắng?
- **Bộ phận:** chụp khuếch tán, bảng chip LED, lớp phốt pho, tản nhiệt, mạch nguồn, đuôi đèn.
- **Góc nhìn:** Toàn cảnh, Tách rời, Cận cảnh một chip, Mạch nguồn.
- **Chuyển động:** điện xoay chiều qua chỉnh lưu thành một chiều, hạt sáng xanh gặp phốt pho đổi thành vàng, nhiệt đi ra tản nhiệt.
- **Thí nghiệm:** bỏ lớp phốt pho để thấy ánh sáng xanh. Giảm tản nhiệt để thấy chip nóng lên.
- **Liên kết:** các bài `led-colours`, `rectifier`, `cap-smooth`.

### 3.7 Aptomat chống giật
- **Câu hỏi mở đầu:** một thiết bị nhỏ phân biệt quá tải, chập điện và giật điện bằng cách nào?
- **Bộ phận:** cần gạt, tiếp điểm, thanh lưỡng kim, cuộn dây nam châm, buồng dập hồ quang, vòng từ so dòng, cuộn cảm biến, nút thử.
- **Góc nhìn:** Toàn cảnh, Quá tải, Chập mạch, Rò điện.
- **Chuyển động:** quá tải làm thanh cong từ từ, chập mạch làm lõi sắt đập ngay, rò điện làm từ thông trong vòng từ mất cân bằng.
- **Thí nghiệm:** chọn sự cố và xem bộ phận nào ngắt, mất bao lâu.
- **Model:** thanh lưỡng kim tích nhiệt theo I². Ngắt rò khi |I nóng − I nguội| đạt ngưỡng, ví dụ 30 mA.
- **An toàn:** nêu rõ không tự mở tủ điện. Thiết bị chống giật không bảo vệ khi chạm đồng thời cả dây nóng và dây nguội.

### 3.8 Đồng hồ treo tường
- **Câu hỏi mở đầu:** một viên pin nhỏ giữ đúng giờ cả năm bằng cách nào?
- **Bộ phận:** pin, tinh thể thạch anh, vi mạch, cuộn dây, stato, rôto nam châm, bánh răng, ba kim.
- **Góc nhìn:** Toàn cảnh, Tách rời, Động cơ bước, Dãy bánh răng.
- **Chuyển động:** 32 768 dao động chia đôi 15 lần còn 1 xung mỗi giây, rôto lật nửa vòng, bánh răng giảm tốc.
- **Thí nghiệm:** tua nhanh thời gian để thấy kim phút và kim giờ. Làm lệch tần số để xem đồng hồ chạy sai.
- **Dùng lại:** hàm dựng bánh răng của bài quạt.

### 3.9 Tủ lạnh
- **Câu hỏi mở đầu:** mở cửa tủ lạnh có làm mát phòng không?
- **Bộ phận:** máy nén, dàn nóng, phin lọc, ống mao, dàn lạnh, quạt gió, bộ điều nhiệt, gioăng cửa.
- **Góc nhìn:** Toàn cảnh, Vòng môi chất (vỏ trong suốt), Máy nén cắt đôi.
- **Chuyển động:** hạt môi chất đổi màu theo nhiệt độ và đổi dạng lỏng/hơi, mũi tên nhiệt đi từ trong ra ngoài.
- **Thí nghiệm:** mở cửa: nhiệt độ phòng tăng chứ không giảm. Bụi bám dàn nóng thì máy chạy lâu hơn.
- **Model:** cân bằng nhiệt ngăn tủ, điều nhiệt bật/tắt có khoảng trễ. Chu trình môi chất vẽ theo bốn trạng thái cố định.

### 3.10 Máy giặt cửa trước
- **Câu hỏi mở đầu:** vì sao máy giặt rung mạnh khi vắt lệch đồ?
- **Bộ phận:** lồng giặt, thùng chứa, động cơ, dây đai, lò xo treo, giảm xóc, khối bê tông, van cấp, bơm xả, thanh đun nước, gioăng cửa.
- **Góc nhìn:** Toàn cảnh, Tách rời, Lồng và giảm xóc, Đường nước.
- **Chuyển động:** cấp nước, đảo chiều khi giặt, đồ rơi từ đỉnh lồng, vắt nhanh, bơm xả.
- **Thí nghiệm:** kéo đồ lệch một bên để xem thùng rung. Bỏ khối bê tông thì rung mạnh hơn.
- **Model:** trình tự giặt theo bước, và dao động tắt dần do khối lượng lệch tâm.

### 3.11 Bếp từ
- **Câu hỏi mở đầu:** vì sao nồi nóng mà mặt kính không bị đun trực tiếp?
- **Bộ phận:** mặt kính, cuộn dây, thanh ferit, bo công suất, quạt tản nhiệt, cảm biến nhiệt, đáy nồi.
- **Góc nhìn:** Toàn cảnh, Tách rời, Từ trường và dòng xoáy (cắt dọc).
- **Chuyển động:** từ trường đổi chiều, vòng dòng xoáy sáng trong đáy nồi, nhiệt lan vào nước.
- **Thí nghiệm:** đổi nồi thép nhiễm từ, nhôm, thủy tinh. Nhấc nồi thì bếp ngừng.
- **Model:** công suất theo vật liệu nồi và khoảng cách, giá trị minh họa.

### 3.12 Bếp gas
- **Câu hỏi mở đầu:** lửa bị gió thổi tắt, vì sao gas tự khóa lại?
- **Bộ phận:** núm vặn, van gas, kim phun, ống trộn gió, mâm chia lửa, đầu đánh lửa, cặp nhiệt điện, van từ an toàn.
- **Góc nhìn:** Toàn cảnh, Tách rời, Trộn gas và gió, Van an toàn.
- **Chuyển động:** hạt gas hút theo hạt không khí, tia lửa, ngọn lửa xanh, dòng điện nhỏ giữ van mở.
- **Thí nghiệm:** thổi tắt lửa: cặp nhiệt nguội dần rồi van sập. Bịt lỗ gió thì lửa chuyển vàng.
- **Model:** nhiệt độ đầu cặp nhiệt tăng giảm theo hàm mũ, van giữ khi vượt ngưỡng.
- **An toàn:** có mục "khi ngửi thấy mùi gas". Không phải bếp nào ở Việt Nam cũng có van này, bài phải nói rõ.

### 3.13 Điều hòa
- **Câu hỏi mở đầu:** điều hòa không "tạo ra" hơi lạnh, vậy nhiệt đi đâu?
- **Bộ phận:** dàn lạnh, quạt lồng sóc, máng nước ngưng, ống đồng, máy nén, dàn nóng, quạt ngoài, van tiết lưu, van đảo chiều (loại hai chiều).
- **Góc nhìn:** Toàn cảnh hai cục qua bức tường cắt, Cục trong, Cục ngoài, Vòng môi chất.
- **Thí nghiệm:** đổi nhiệt độ ngoài trời và nhiệt độ đặt. Lưới lọc bẩn. Đảo chiều để sưởi.
- **Dùng lại:** toàn bộ phần môi chất của bài tủ lạnh.

### 3.14 Lò vi sóng
- **Câu hỏi mở đầu:** vì sao đĩa phải quay, và vì sao cửa có lưới kim loại?
- **Bộ phận:** magnetron, biến áp cao áp, tụ cao áp, ống dẫn sóng, khoang lò, đĩa quay, lưới cửa, công tắc khóa cửa.
- **Góc nhìn:** Toàn cảnh, Tách rời, Sóng trong khoang, Khóa cửa.
- **Chuyển động:** sóng phản xạ, vùng nóng và vùng nguội, phân tử nước xoay, đĩa đưa thức ăn qua các vùng.
- **Thí nghiệm:** dừng đĩa quay để thấy thức ăn nóng không đều. Mở cửa thì sóng tắt ngay.
- **Model:** bản đồ nhiệt từ một mẫu sóng đứng đơn giản hóa.
- **An toàn:** cảnh báo nổi bật: không mở vỏ lò, tụ cao áp có thể gây chết người cả khi đã rút điện.

## 4. Phần dùng chung cần tách trước

Bài quạt có khoảng 1.450 dòng, trong đó khung cảnh 3D không gắn với cái quạt. Tách phần này trước Đợt 1, nếu không 14 bài sẽ chép lại 14 lần.

| Từ bài quạt | Chuyển thành | Dùng cho |
|---|---|---|
| `camera.tsx` | Máy quay lướt giữa các góc nhìn | Mọi bài |
| `scene.tsx` (`Look`, `Slot`, `Studio`) | Làm mờ và chọn bộ phận, tách rời, ánh sáng | Mọi bài |
| `live.tsx` | Đọc trạng thái mô phỏng trong từng khung hình | Mọi bài |
| `index.tsx` | Khung giao diện: góc nhìn, danh sách bộ phận, mô tả, điều khiển | Mọi bài |
| `geometry.ts` | Ống cong, khối tròn xoay, bánh răng, cuộn dây | Mọi bài |
| `wiring.tsx` | Dây và hạt điện | Các bài có điện |

Phần mới, viết ở bài đầu tiên cần đến:

- **Dòng hạt theo đường ống** (nước, gió, gas, môi chất), đổi màu theo nhiệt độ: bắt đầu từ ấm siêu tốc.
- **Mặt cắt** bằng mặt phẳng cắt của three.js: bắt đầu từ ấm siêu tốc.
- **Mặt nước dâng và hạ:** ấm siêu tốc, dùng lại ở bồn cầu, máy giặt.
- **Đồ thị theo thời gian** có con trỏ: nồi cơm điện.

Nơi đặt: `packages/renderer-3d/src/core/`. Package `@htw/content` chưa phụ thuộc `@htw/renderer-3d`, nên host cần chạy:

`pnpm --filter @htw/content add "@htw/renderer-3d@workspace:*"`

Sau khi tách, bài quạt phải chạy và trông như cũ. Đây là phép thử cho phần dùng chung.

## 5. Các task thực hiện

| # | Task | Phụ thuộc | Xong khi |
|---|---|---|---|
| H0 | Tách phần dùng chung, chuyển bài quạt sang dùng | — | Test bài quạt đạt, ảnh chụp năm góc nhìn giống trước |
| H1 | Tạo khóa học và nhóm bài (mục 6) | Quyết định 1 | `pnpm content:validate` đạt |
| H2 | Ấm siêu tốc | H0, H1 | Theo danh sách kiểm tra bên dưới |
| H3 | Nồi cơm, bồn cầu, ổ khóa | H2 | Như trên |
| — | **Dừng để bạn xem Đợt 1 và góp ý** | H3 | Bạn đồng ý đi tiếp |
| H4 | Đợt 2: bốn bài | Đợt 1 được duyệt | Như trên |
| H5 | Đợt 3: tủ lạnh trước, rồi ba bài còn lại | H4 | Như trên |
| H6 | Đợt 4: điều hòa, lò vi sóng | Tủ lạnh | Như trên |

Danh sách kiểm tra cho mỗi bài:

- [ ] Đủ `lesson.json`, `vi.mdx`, `en.mdx`, `quiz.json`, `model/`, `view/` và một dòng trong registry.
- [ ] Mọi bộ phận bấm được đều có mô tả tiếng Việt và tiếng Anh.
- [ ] Test model kiểm tra đúng nguyên lý chính, không chỉ kiểm tra chạy được.
- [ ] Xem ảnh từng góc nhìn trên trình duyệt thật, ở máy tính và điện thoại.
- [ ] Có sơ đồ 2D khi máy không hỗ trợ WebGL.
- [ ] Đã đọc toàn văn nguồn dùng trong bài và cập nhật cột trạng thái trong tài liệu nguồn.
- [ ] Có mục "An toàn" và "Giới hạn mô hình".
- [ ] Giữ `reviewStatus: "draft"` cho tới khi có người chuyên môn duyệt.

## 6. Cần bạn quyết định

1. **Xếp các bài vào đâu?** Đề xuất tạo khóa mới "Đồ vật trong nhà" (`household`) và chuyển bài quạt sang đó, vì tủ lạnh hay đèn LED không hợp với khóa Cơ học. Đường dẫn bài quạt vẫn giữ nguyên. Chia nhóm: Nhà bếp, Phòng khách, Phòng tắm và giặt, Điện và cửa.
2. **Danh sách và thứ tự ở mục 1 đã đúng ý chưa?** Bạn có thể đổi với nhóm dự phòng.
3. **Mẫu cụ thể:** nếu bạn có ảnh hoặc video thích như ảnh quạt lần trước, gửi kèm trước mỗi bài sẽ giúp vẽ sát ý hơn. Ảnh chỉ dùng để tham khảo cách trình bày, không sao chép.
