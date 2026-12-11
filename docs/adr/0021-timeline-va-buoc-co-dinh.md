# ADR 0021 — Timeline và bước thời gian cố định

Trạng thái · Accepted

Các màn hình có tốc độ làm tươi khác nhau cần đạt cùng trạng thái tại cùng một bước mô phỏng. Phát tự động tích lũy thời gian thực và gọi model ở bước cố định. Timeline dùng cùng thao tác phát, tạm dừng, tiến, lùi, tua, phát lại và đổi tốc độ cho cả hai loại model.

Timeline giữ một snapshot tại mốc tua đầu và tái tính toán khi tua lùi. Giải pháp dùng bộ nhớ cho một snapshot. Thời gian tua lùi của model liên tục tăng theo khoảng cách từ mốc đến đích. Model theo bước có thể tự tối ưu `stepTo(n)`. Các mô phỏng dài có thể bổ sung checkpoint định kỳ khi chi phí tái tính toán vượt giới hạn của bài.

Thay đổi tham số hợp lệ giữ vị trí hiện tại và tạo mốc tua mới. Cách này cho phép cập nhật các tham số như trạng thái công tắc khi đang chạy mô phỏng. Tua lại dùng tham số của mốc mới. Reset khởi động lại từ bước 0 với tham số hiện hành và seed ban đầu.
