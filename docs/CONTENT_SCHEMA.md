# Hợp đồng nội dung v1

Chạy `pnpm content:validate` từ gốc kho. Xem ví dụ có kiểu trong
`packages/content-schema/test/fixtures.ts`. Các schema Zod của
`@htw/content-schema` từ chối trường lạ. Mỗi tệp JSON dùng `schemaVersion: 1`.
ID và slug dùng chữ thường ASCII và chữ số, nối bằng dấu gạch ngang đơn.
ID ổn định dùng để liên kết và lưu tiến độ. ID và slug phải duy nhất trong
từng nhóm khóa học hoặc bài học. Văn bản song ngữ có dạng
`{"vi":"Mạch điện","en":"Electric circuit"}`, cả hai bản đều phải có chữ.

## Khóa học

`content/<courseId>/course.json` có id, slug, title song ngữ và modules.
Mỗi mô-đun có id duy nhất trong khóa, title song ngữ và lessonIds theo thứ tự.
Cả hai danh sách đều có ít nhất một phần tử. Mỗi bài xuất hiện đúng một lần.

## Bài học

Trong `content/<courseId>/<id>/lesson.json` khai báo các trường sau.

- id, slug, courseId, moduleId, order (vị trí trong mô-đun tính từ 1),
  contentVersion (số nguyên dương, tăng khi sửa nội dung).
- title song ngữ, difficulty (beginner, intermediate hoặc advanced),
  estimatedMinutes nguyên dương, prerequisites là các ID bài khác đã có.
- renderer (2d, graph hoặc 3d), simulationId là khóa trong
  `apps/web/src/simulations/registry.ts`. Chỉ thêm view tin cậy ở đó.
- steps là danh sách có thứ tự gồm các ID khác nhau, ít nhất một bước.
  learningObjectives có ít nhất một mục gồm id và text song ngữ.
  glossary tùy chọn là danh sách thuật ngữ song ngữ dùng cho tìm kiếm.
- parameters có thể rỗng. Mỗi mục có id riêng, type, default và có thể
  thêm label song ngữ, unit khác rỗng. slider cần min < max và step dương
  tối đa bằng khoảng giá trị, default nằm trên lưới min + n × step trong
  khoảng. toggle dùng boolean. select cần options gồm value dạng ID duy
  nhất và label song ngữ. default phải là một value có trong danh sách.
- assets tùy chọn liệt kê đường dẫn như `assets/diagram.svg` trong bài.
  Dùng dấu /, tránh đường dẫn tuyệt đối, tên thiết bị và đoạn .. hoặc rỗng.
- reviewStatus là draft, auto-reviewed hoặc approved. Chỉ draft được để
  sources rỗng. Mỗi nguồn gồm title, url HTTP(S), accessed (YYYY-MM-DD),
  có thể thêm publisher và license. Kiểm chứng quyền sử dụng trước khi
  sao chép. Đánh giá tự động không thay thế chuyên gia.

Cung cấp cả `vi.mdx` và `en.mdx` khác rỗng. Khi chọn ngôn ngữ, ưu tiên
bản yêu cầu rồi tiếng Việt rồi tiếng Anh. Kiểm tra nội dung vẫn báo lỗi
nếu thiếu bản dịch. Loader chỉ đọc chuỗi. Chỉ biên dịch MDX đã được kiểm
duyệt trong Git. Dữ liệu nhập ngoài phải được làm sạch và không chứa mã.
Dùng `loadContent({ simulationIds: Object.keys(simulationRegistry), includeDrafts: true })`
từ `@htw/learning-engine/server` khi dựng bản xem trước. Mặc định bỏ các
bài draft và mô-đun hoặc khóa trống sau khi kiểm tra toàn bộ kho.
Kết quả có courses và lessons. Mỗi phần tử lessons gồm manifest, quiz và
translations. Dùng `localize(translations, locale)` từ `@htw/learning-engine`
để chọn chuỗi MDX. Thứ tự hiển thị lấy từ modules và lessonIds của khóa.

## Câu hỏi

`quiz.json` cùng thư mục có lessonId khớp với bài và questions không rỗng.
Mỗi câu có id riêng, type, prompt và explanation song ngữ, objectiveIds
tham chiếu ít nhất một mục tiêu, options gồm ít nhất hai mục có id riêng
và label song ngữ. correctAnswers liệt kê ID lựa chọn không trùng.
single-choice có đúng một đáp án, multiple-choice có ít nhất một.
true-false có hai lựa chọn với ID chuỗi true và false và đúng một đáp án.

## Bài thực hành

Trong lesson.json, kind mặc định là `lesson` khi đọc vào danh mục. Tệp cũ
không cần sửa. Chỉ kind `practice` mới khai báo và bắt buộc có practiceType
là incident, spot, drill hoặc quiz. Riêng quiz có thể bỏ renderer,
simulationId và parameters. Loader trả về mảng parameters rỗng nếu bỏ qua.
Nếu cung cấp simulationId, khóa vẫn phải thuộc registry. Không dựng ô mô
phỏng khi thiếu khóa. Mọi bài vẫn cần steps, learningObjectives và quiz.json.
Bài practice/quiz có ít nhất một câu, giữ đủ các câu trong brief. Các bài
khác trong đợt chuyển đổi cần ít nhất ba câu.

Hai bản MDX của practice dùng bốn tiêu đề cấp hai theo thứ tự sau.

| vi | en |
| --- | --- |
| Tình huống | Scenario |
| Nhiệm vụ | Your task |
| Bài học rút ra | Takeaway |
| Xem lại | Review |

Xem lại dẫn đến các bước liên quan. Không kiểm đếm danh sách đánh số
trong practice. Xem ví dụ ở `content/system-design/practice-check-foundations/`.

## Phiếu tra cứu

Đặt tại `content/<courseId>/cheatsheets/<id>.json`. Dùng schemaVersion 1,
id dạng cheatsheet-<tên>, courseId đã tồn tại, title và summary song ngữ,
relatedModule tùy chọn (ID), sources và reviewStatus như bài học.
Không thêm phiếu vào lessonIds. Mỗi phiếu có ít nhất một section trong
sections. Mỗi section có kind, title song ngữ, note song ngữ tùy chọn và
một danh sách khác rỗng theo bảng sau.

| kind | Danh sách | Các trường song ngữ trong từng mục |
| --- | --- | --- |
| path | steps | title, text |
| numbers | rows | label, value, note tùy chọn |
| lookup | rows | when, use, why tùy chọn |
| list | items | text |

Mỗi mục có thể thêm `"see": {"lessonId":"napkin-math","step":"average"}`.
Dùng ID bước có trong steps của bài đích. Giá trị số kèm đơn vị cũng là
chuỗi song ngữ. Xem `content/system-design/cheatsheets/cheatsheet-foundations.json`.

Loader áp dụng includeDrafts cho cả phiếu. Danh mục có thể bỏ cheatsheets
khi rỗng. Dùng `courseCheatsheets(catalog, courseId)` để lấy mảng theo khóa.
Dùng `buildSearchIndex(catalog, locale)` hoặc truyền danh sách phiếu làm
đối số thứ ba sau mảng manifest và locale. Kết quả có kind là lesson,
practice hoặc cheatsheet. Với cheatsheet, slug bằng id và giao diện cần
dùng tuyến trang tham khảo riêng.
