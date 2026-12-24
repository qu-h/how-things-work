# R03 — Nguồn và quyền sử dụng

Mỗi liên kết dưới đây trỏ tới HTML đã kiểm tra (HTTP 200). Cả thẻ `meta[name=author]` và trường `author` trong JSON-LD đều ghi cùng tên. [Bằng chứng giao diện](../../research/evidence/index.json) cũng ghi công thiết kế cho [@DilumSanjaya](https://x.com/DilumSanjaya). Tác giả trang chưa xác định được chủ quyền từng tệp. Không thấy điều khoản cấp phép trong HTML đã đọc. Xem thêm [phạm vi tìm kho nguồn](SITE_ANALYSIS.md).

| URL và bằng chứng | Tác giả trang | Mã | Nội dung | Tài sản | Sửa đổi | Phân phối | Ghi công bắt buộc | Quyết định |
|---|---|---|---|---|---|---|---|---|
| [Well-Kept Secrets](https://well-kept-secrets.vercel.app/) | Dilum Sanjaya | unknown | unknown | unknown | unknown | unknown | unknown | reference |
| [Electronics 101](https://electronics-101-six.vercel.app/) | Dilum Sanjaya | unknown | unknown | unknown | unknown | unknown | unknown | reference |
| [Designed to Scale](https://designed-to-scale.vercel.app/) | Dilum Sanjaya | unknown | unknown | unknown | unknown | unknown | unknown | reference; có xác nhận riêng bên dưới |
| [Learn Arduino](https://learn-arduino-red.vercel.app/) | Dilum Sanjaya | unknown | unknown | unknown | unknown | unknown | unknown | reference; có xác nhận riêng bên dưới |
| [Open and closed circuits](https://electronics-101-six.vercel.app/closed-loop) | Dilum Sanjaya | unknown | unknown | unknown | unknown | unknown | unknown | reference |
| [Conductors & insulators](https://electronics-101-six.vercel.app/conductors) | Dilum Sanjaya | unknown | unknown | unknown | unknown | unknown | unknown | reference |
| [Volts, amps & ohms](https://electronics-101-six.vercel.app/ohms-law) | Dilum Sanjaya | unknown | unknown | unknown | unknown | unknown | unknown | reference |

## Xác nhận quyền trong phiên làm việc 2026-12-24

Người dùng xác nhận có quyền đối với cả bốn site và trả lời **“toàn bộ”** khi được hỏi về mã JavaScript, văn bản, hình ảnh/mô hình, quyền sửa đổi/dịch và phân phối trong How Things Work. Đã ghi nguyên văn câu trả lời cùng phạm vi câu hỏi trong [source-permission.json](../../research/source-permission.json). Đây là sự cho phép do người dùng cung cấp, chưa được xác minh độc lập; không phải bằng chứng rằng website có giấy phép mở. Chưa được cung cấp tên giấy phép công khai hay điều kiện ghi công bổ sung. Giữ thông báo gốc và thông tin tác giả quan sát được.

Trên cơ sở xác nhận đó đã tạo bản lưu tài nguyên và dữ liệu tại `research/source-snapshots/`; xem [báo cáo](SOURCE_RECOVERY_REPORT.md) để biết phạm vi và phần không thu thập. Các ô `unknown` trong bảng và catalog tiếp tục mô tả giấy phép **công khai**, không xóa lịch sử khảo sát. Nếu nhập vào ứng dụng, phải mang theo bằng chứng cho phép này, provenance và trạng thái draft; bản lưu nghiên cứu chưa phải một bài học theo schema.

## Nguồn đối chiếu bổ sung của R01

Các trang này nằm ngoài mẫu crawler. Quyết định áp dụng cho MVP. Với mỗi mục ghi unknown, chưa xác minh được quyền sửa, phân phối hay điều kiện ghi công riêng. Lưu URL để truy nguyên, không coi việc dẫn nguồn là giấy phép.

| Nguồn và tác giả | Mã | Nội dung | Tài sản | Sửa, phân phối và ghi công | Quyết định |
|---|---|---|---|---|---|
| [Learn Arduino](https://learn-arduino-red.vercel.app/) · thiết kế @DilumSanjaya, tác giả từng phần unknown | unknown | unknown | unknown | unknown | reference |
| [VisuAlgo](https://visualgo.net/en) · Steven Halim và cộng sự, xem phần điều kiện sử dụng | Không cho fork hoặc lưu trữ lại ứng dụng | Cho dùng trực tiếp khi dạy | Cho dùng ảnh chụp và video có dẫn nguồn | Dẫn https://visualgo.net hoặc công bố được liệt kê khi dùng ảnh/video. Quyền sửa ảnh unknown. Không tạo biến thể ứng dụng. | blocked với bản sao ứng dụng, reference cho UX |
| [PhET](https://phet.colorado.edu/en/licensing) · PhET Interactive Simulations, University of Colorado Boulder | [Kho mẫu](LIBRARY_SURVEY.md) unknown | Tệp mô phỏng HTML thông thường theo [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), nội dung khác unknown | Tệp rời unknown | Chỉ sửa và chia sẻ phi thương mại theo [điều khoản PhET](https://phet.colorado.edu/mg/licensing). Ghi rõ thay đổi, liên kết giấy phép, giữ logo và đặt nguyên mẫu ghi công của PhET sát mô phỏng hoặc ảnh/video. Dùng thương mại cần giấy phép riêng. | reference |
| [Falstad](https://falstad.com/circuit/) · Paul Falstad và Iain Sharp theo [kho CircuitJS1](https://github.com/pfalstad/circuitjs1) | Phiên bản triển khai unknown | unknown | unknown | unknown cho website. Xem [điều kiện mã nguồn](LIBRARY_SURVEY.md) riêng. | reference |
| [507 Mechanical Movements](https://507movements.com/) · Henry T. Brown vẽ bản gốc, tác giả hoạt ảnh unknown | unknown | unknown | unknown | unknown cho bản số và hoạt ảnh | reference |

## Khi bổ sung nguồn

Chỉ chuyển sang **reuse** sau khi ghi nhận tệp và phiên bản cụ thể, chủ thể cấp phép, liên kết tới điều khoản cho phép mục đích dự kiến, thay đổi được phép, cách phân phối và thông báo phải giữ. Đánh dấu **blocked** nếu mục đích xung đột với điều khoản. Kiểm tra riêng từng URL mới, kể cả bài dùng fragment và tài sản của bên thứ ba.
