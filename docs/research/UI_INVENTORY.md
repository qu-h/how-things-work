# Kiểm kê giao diện học tập

Ngày 24/12/2026. I là [bản ghi của host](../../research/evidence/index.json), đánh số từ 0. W-JS và E-JS dẫn tới [tài nguyên đã khảo sát](SITE_ANALYSIS.md). **Cao** chỉ xác nhận chi tiết nhìn thấy, nhãn DOM hoặc cấu hình tĩnh theo nguồn ghi ở mỗi dòng. **Vừa** là diễn giải mục đích. **Chưa rõ** là hành vi chưa chạy thử.

## Phạm vi ảnh nội bộ

| Trang | 1440 × 900 sáng | 1440 × 900 tối theo môi trường | 390 × 844 sáng |
|---|---|---|---|
| Well-Kept Secrets | [I4](../../research/evidence/well-kept-secrets-home-desktop-light.png) | [I5](../../research/evidence/well-kept-secrets-home-desktop-dark.png) | [I8](../../research/evidence/well-kept-secrets-home-mobile-light.png) |
| Electronics 101 | [I6](../../research/evidence/electronics-101-home-desktop-light.png) | [I7](../../research/evidence/electronics-101-home-desktop-dark.png) | [I10](../../research/evidence/electronics-101-home-mobile-light.png) |

- **Cao, I4–11.** scrollWidth bằng chiều rộng viewport trong từng mẫu. Điều này không kiểm tra được phần tử bị cắt bên trong, vùng chạm hay tràn sau khi mở menu.
- **Cao, I4/5/8.** Cả hai ảnh desktop W đều có nền sáng và DOM mời chuyển sang tối. Thiết lập scheme của host không chứng minh chủ đề thực tế. Chưa có ảnh mobile tối.
- **Cao, I6/7/10.** Ảnh E chỉ hiện logo, thanh tiến độ và trạng thái tải trên nền sáng. DOM phía dưới đã có điều khiển. Chưa rõ bố cục sau tải và khác biệt chủ đề. Không dùng ảnh chờ để kết luận ứng dụng bị treo.

## Well-Kept Secrets

| Thành phần | Quan sát và nguồn | Tin cậy |
|---|---|---|
| Khung desktop | I4/5 có thanh trên cùng với chế độ học, thử thách, sandbox, hồ sơ tình huống, tìm kiếm, ngôn ngữ và chủ đề. Cột trái là cây chương, giữa là cảnh, phải là diễn giải và mục tiêu. DOM có 3 nav, 2 aside, 1 main. | Cao |
| Điều hướng | I4.buttons có 14 nhóm chương kèm số hoàn thành và tổng 0/80. I4.links trỏ tới bước đầu của từng bài. I8 thu gọn thanh trên thành menu, tên, tìm kiếm và chủ đề. DOM vẫn đếm 2 aside dù ảnh không hiện hai cột bên. | Cao |
| Cảnh và thời gian | [Bài mở đầu](https://well-kept-secrets.vercel.app/#/what-runs-on-crypto/1), I4/8 có chỉ số trên cảnh, các nút mạng nối nhau, chú giải và nút phát lại, tạm dừng. Dải 10 bước nằm dưới cảnh, bước đầu được tô nổi. I4.buttons ghi tên từng bước và đích tiếp theo. | Cao |
| Đọc trên điện thoại | I8 xếp tiêu đề, thời lượng, cấp độ, số bước, cảnh, dải số rồi lời giải thích theo chiều dọc. Nút điều khiển cảnh nằm trên mép dưới cảnh. Back và Next nằm ở đáy màn hình trong ảnh. Chưa rõ có cố định khi cuộn. | Cao |
| Bài thứ hai | [Who’s on the Wire](https://well-kept-secrets.vercel.app/#/who-is-on-the-wire/1) có trong I4.links. W-JS khai báo cấp nhập môn, 10 phút, mục tiêu theo bước, chỉ số số chặng, lượt đọc và thay đổi thông điệp. | Cao với cấu hình, vừa với dự đoán các chỉ số cập nhật theo bước |

**Cao, [I9](../../research/evidence/well-kept-secrets-lesson1-mobile-light.png) và [I11](../../research/evidence/well-kept-secrets-lesson2-mobile-light.png).** URL lần lượt có fragment #/ và #/what-runs-on-crypto/1. Cả hai ghi cùng tiêu đề và bước mở đầu như I8. Tên tệp lesson2 không chứng minh đã mở bài thứ hai.

## Electronics 101

| Thành phần | Quan sát và nguồn | Tin cậy |
|---|---|---|
| Khung | I6/7/10 có 1 nav, 1 aside, 1 main, 6 phần tử role=tab. I6.links ghi trang chủ, bài học, linh kiện, thiết lập. I6/7 có nút mở rộng thanh bên và gập biểu đồ, hai nhãn này vắng trong I10.buttons. | Cao với DOM, chưa rõ vị trí sau tải |
| Bài Basics | [Trang gốc](https://electronics-101-six.vercel.app/), I6/10 có nút pin, công tắc, bóng đèn. Nhóm camera có xoay hai hướng, thu/phóng, đặt lại góc nhìn và nhìn từ trên. Nút khôi phục giá trị tách riêng khỏi đặt lại góc nhìn. | Cao với nhãn, chưa rõ trạng thái sau bấm |
| Góc nhìn bài học | I6/10 có tổng quan, linh kiện, mạch, toán, phóng lớn mạch, chọn bài, cuộn hai chiều và bài trước/sau. Không gán cả 6 tab cho 4 nhãn khi thiếu cây DOM đầy đủ. | Cao |
| Bài Ohm | [Đường dẫn riêng](https://electronics-101-six.vercel.app/ohms-law) và E-JS, mục ohms-law. Cấu hình có lựa chọn 1,5 / 3 / 4,5 V, mặc định 2 pin, tham số điện trở và biểu thức tính dòng từ điện áp chia điện trở. | Cao với cấu hình, chưa đo phản hồi 3D |

## Đánh giá và kiểm tra tiếp

**Cao trong I4–11.** Không mẫu nào có input type=range. W có nút bước và điều khiển phát, E có điều hướng bài và camera. Không thấy luồng nộp đáp án và chấm điểm trong mẫu. Mục Challenges ở I4 và cấu hình mục tiêu điện trở trong E-JS chưa đủ xác nhận quiz. **Chưa rõ** có lưu điểm, cho thử lại hay đồng bộ tiến độ.

**Đề xuất kiểm tra trên host**, dùng bốn URL bài ở hai bảng, mỗi bài ở hai chiều rộng và hai chủ đề. Ghi lại URL, tiêu đề, trạng thái trước/sau và ảnh khi lớp chờ biến mất. Nếu lớp chờ còn hiện, ghi thời gian chờ và lỗi công khai.

1. W mở menu, chọn bài thứ hai, xác nhận tiêu đề đổi. Chọn bước, tạm dừng, tiếp tục, phát lại, rồi dùng Back/Next và tải lại. So sánh bước, cảnh và mục tiêu.
2. E thử công tắc, xoay, đặt lại góc nhìn, đổi bài. Trong bài Ohm đổi điện áp khi giữ điện trở, đọc dòng, khôi phục giá trị rồi so sánh với góc nhìn ban đầu.
3. Chuyển chủ đề trong ứng dụng nếu có, kiểm tra lại sau tải trang. Mở thử thách nếu có, tìm luồng trả lời, phản hồi và thử lại. Ghi thiếu bằng chứng nếu không tiếp cận được.

**Đề xuất cho HTW từ I4/8 và I6/10.** Đặt điều khiển phát cạnh cảnh, giữ tên bước tiếp theo khi thu hẹp màn hình và tách đặt lại camera khỏi đặt lại tham số. Kiểm tra trạng thái sẵn sàng bằng nội dung nhìn thấy trước khi chụp ảnh kiểm thử.
