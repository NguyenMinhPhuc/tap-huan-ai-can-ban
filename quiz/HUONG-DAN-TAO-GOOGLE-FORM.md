# Hướng dẫn tạo Google Form bài đánh giá cuối khóa (30 câu)

Tệp `tao-google-form.gs` đã chứa sẵn bộ **30 câu hỏi trắc nghiệm bốc ngẫu nhiên** (**18 câu Ứng dụng AI cơ bản + 12 câu An toàn thông tin**, tự động loại trừ cặp câu trùng nội dung) cùng toàn bộ ngân hàng **77 câu** để giảng viên có thể tạo nhanh Google Form chấm điểm tự động chỉ trong 1 phút.

## Bước 1: Mở Google Apps Script và dán mã

1. Mở đường dẫn **https://script.new** bằng tài khoản Google của giảng viên.
2. Đặt tên dự án (góc trên bên trái), ví dụ: `Tao Form Danh Gia Cuoi Khoa`.
3. Xóa toàn bộ đoạn mã mẫu `function myFunction() {}` trong khung soạn thảo.
4. Mở tệp **`quiz/tao-google-form.gs`**, sao chép toàn bộ nội dung (`Ctrl + A` → `Ctrl + C`) rồi dán vào trình soạn thảo Apps Script (`Ctrl + V`).
5. Bấm **Lưu** (`Ctrl + S`).

*(Tùy chọn: Nếu tổ chức ở đơn vị/địa phương khác, bạn có thể sửa nhanh tên đơn vị và tiêu đề ở mục `const CONFIG = { ... }` ngay đầu tệp.)*

## Bước 2: Chạy hàm để tự động dựng Google Form

1. Ở thanh công cụ phía trên, chọn hàm cần chạy:
   - **`taoGoogleForm`** *(mặc định)*: Tạo Google Form từ đúng bộ **30 câu đã bốc sẵn** (bạn có thể xem trước nội dung và đáp án tại tệp `quiz/de-30-cau-da-chon.md`).
   - **`taoGoogleFormBocMoiNgauNhien`**: Bốc ngẫu nhiên một **bộ 30 câu hoàn toàn mới** (18 AI + 12 ATTT) từ toàn bộ 77 câu rồi tạo Form mới — rất tiện khi dạy nhiều lớp/nhiều đợt khác nhau.
2. Bấm nút **Chạy (Run)**.
3. Lần đầu chạy, Google sẽ yêu cầu cấp quyền tạo Form và Sheet trên Drive của bạn:
   - Bấm **Xem lại quyền (Review permissions)** → chọn tài khoản Google của bạn.
   - Nếu hiện cảnh báo *"Google hasn't verified this app"*, bấm **Nâng cao (Advanced)** → **Đi tới … (không an toàn)** → **Cho phép (Allow)**. *(Đây là mã chạy trực tiếp trên tài khoản Google của chính bạn.)*

## Bước 3: Lấy đường dẫn gửi học viên và kiểm tra Form

Sau khoảng 5–10 giây, mở khung **Nhật ký thực thi (Execution log)** phía dưới để lấy 3 đường dẫn:

1. **Link làm bài (rút gọn / đầy đủ):** Gửi vào nhóm Zalo lớp hoặc tạo mã QR chiếu lên màn hình cho học viên làm bài trên điện thoại.
2. **Link chỉnh sửa Form:** Mở để kiểm tra lại giao diện, thêm ảnh tiêu đề (logo/banner đơn vị) hoặc điều chỉnh cài đặt nếu muốn.
3. **Link Google Sheet kết quả:** Tự động liên kết sẵn với Form để thu thập điểm số của học viên (có thêm tab **`ThongTinForm`** lưu toàn bộ link và bảng đáp án 30 câu đã bốc).

---

## Cài đặt mặc định của Google Form đã được cấu hình sẵn

- **Trang 1 – Thông tin học viên:** `Họ và tên`, `Đơn vị công tác (Phòng / Ban / Trường / Ấp)`, `Chức vụ` (tất cả bắt buộc).
- **Trang 2 – Bài đánh giá trắc nghiệm:** 30 câu hỏi (1 điểm/câu, tổng 30 điểm, bắt buộc chọn đáp án).
- **Chế độ bài kiểm tra (Quiz):** Tự động chấm điểm, hiển thị điểm và đáp án đúng ngay sau khi học viên nộp bài.
- **Trộn thứ tự câu hỏi:** Đã bật sẵn (`setShuffleQuestions(true)`). Trang 1 và Trang 2 được tách bằng ngắt trang nên thông tin học viên không bao giờ trộn lẫn vào câu hỏi trắc nghiệm.
  - *Lưu ý nhỏ:* Khi bật trộn câu hỏi của Google Form, 3 ô thông tin ở Trang 1 cũng có thể đổi vị trí với nhau. Nếu muốn giữ cố định đúng thứ tự *Họ tên → Đơn vị → Chức vụ*, bạn chỉ cần vào **Cài đặt → Bản trình bày → tắt "Xáo trộn thứ tự câu hỏi"** (30 câu ở Trang 2 vốn đã được trộn ngẫu nhiên sẵn khi sinh Form).
- **Không yêu cầu đăng nhập Google:** Mặc định đặt `gioiHanMotLanNop: false` để học viên mở link từ Zalo trên điện thoại làm được ngay. Nếu muốn mỗi tài khoản chỉ nộp 1 lần, sửa thành `true` trong `CONFIG` hoặc bật trực tiếp trong **Cài đặt → Câu trả lời → Giới hạn ở 1 câu trả lời**.

## Khi muốn bốc lại đề mới trên máy tính (tùy chọn)

Nếu bạn sửa hoặc bổ sung câu hỏi trong 2 tệp Aiken (`tong-hop-45-cau-quiz-aiken.txt` / `tong-hop-32-cau-quiz-aiken.txt`), chỉ cần chạy lại lệnh sau ở thư mục gốc dự án:

```powershell
python quiz/tao-de-ngau-nhien.py
```

Tệp `quiz/tao-google-form.gs` và bản xem trước `quiz/de-30-cau-da-chon.md` sẽ tự động cập nhật ngay lập tức.
