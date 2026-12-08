# Chế độ trực tuyến: người học quét mã QR, kết quả lưu vào Google Sheet

Ở chế độ này, người học quét mã QR trên slide hỏi nhanh và trả lời trên điện thoại. Câu trả lời được ghi vào một Google Sheet của giảng viên, và slide tự vẽ biểu đồ. Cuối buổi, giảng viên tải Sheet về dạng Excel.

Nếu `assets/config.js` để trống `endpoint`, slide chạy ngoại tuyến như cũ: trợ giảng nhập số người chọn bằng tay.

```
Điện thoại học viên ──quét QR──> tra-loi.html (GitHub Pages) ──gửi──> Apps Script ──> Google Sheet
Slide trên máy chiếu <──── số người chọn A/B/C, 3 giây một lần ────────┘
```

## 1. Tạo Google Sheet và máy chủ nhận câu trả lời (10 phút, làm một lần)

1. Mở https://sheets.new bằng tài khoản Google của giảng viên. Đặt tên, ví dụ "Tập huấn AI – câu trả lời".
2. Vào **Tiện ích mở rộng → Apps Script**. Xóa đoạn mã mẫu, dán toàn bộ nội dung tệp `truc-tuyen/Code.gs`, rồi bấm **Lưu**.
3. Bấm **Triển khai → Lần triển khai mới**:
   - Bấm biểu tượng bánh răng, chọn loại **Ứng dụng web**.
   - **Thực thi với tư cách:** Tôi.
   - **Người có quyền truy cập:** Bất kỳ ai.
   - Bấm **Triển khai**, rồi **Cấp quyền truy cập** và chọn tài khoản. Nếu Google báo "ứng dụng chưa được xác minh", bấm **Nâng cao → Đi tới … (không an toàn)**. Đây là mã của chính giảng viên.
4. Sao chép **URL ứng dụng web** (kết thúc bằng `/exec`). Mở URL đó trên trình duyệt: phải thấy dòng "Máy chủ tập huấn AI đang chạy."
5. Quay lại Google Sheet và tải lại trang: menu **Tập huấn AI** xuất hiện.

### Mở URL bị báo "Sorry, unable to open the file at this time"

Lỗi này thường do tài khoản hoặc quyền truy cập, không do mã. Kiểm tra theo thứ tự:

1. **Mở URL trong cửa sổ ẩn danh** (Ctrl+Shift+N).
   - Nếu thấy "Máy chủ tập huấn AI đang chạy." thì máy chủ đã đúng. Lỗi lúc trước chỉ do trình duyệt đăng nhập nhiều tài khoản Google cùng lúc. Điện thoại học viên vào được bình thường.
2. Nếu ẩn danh vẫn lỗi hoặc đòi đăng nhập, vào **Triển khai → Quản lý các lần triển khai → bút chì**.
   - Kiểm tra **Người có quyền truy cập** = **Bất kỳ ai** (không chọn "Chỉ mình tôi" hay "Bất kỳ ai có tài khoản Google").
   - Chọn **Phiên bản mới** rồi bấm Triển khai.
3. **Không có lựa chọn "Bất kỳ ai":** tài khoản email của trường đang bị quản trị viên chặn chia sẻ công khai. Có hai cách:
   - Tạo Sheet bằng tài khoản Gmail cá nhân và làm lại các bước 1.1–1.4.
   - Hoặc nhờ bộ phận CNTT mở quyền.
4. Dùng đúng URL kết thúc bằng **`/exec`**, lấy ở mục **Quản lý các lần triển khai**. Không dùng URL `/dev`.

## 2. Bật GitHub Pages

1. Đẩy repo lên GitHub.
2. Vào **Settings → Pages**, phần Source chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`.
3. Địa chỉ thư mục slide có dạng: `https://<tài-khoản>.github.io/<tên-repo>/ung-dung-ai-co-ban/Slides/`

**Lưu ý:**
- Repo công khai thì ai có đường dẫn cũng xem được toàn bộ slide, kể cả ghi chú giảng viên và đáp án nằm trong slide.
- Trang `tra-loi.html` không chứa đáp án: máy chủ chấm bài.
- Muốn giữ kín slide thì tạo một repo riêng chỉ gồm `tra-loi.html`, `assets/config.js` và `assets/questions.js`. Bộ slide vẫn chạy từ máy giảng viên.

## 3. Điền cấu hình và tạo mã QR

1. Mở `assets/config.js` và điền ba mục:
   - `endpoint`: URL `/exec` ở bước 1.4.
   - `pagesUrl`: địa chỉ thư mục slide ở bước 2.3, kết thúc bằng `/`.
   - `sheetId`: đoạn giữa `/d/` và `/edit` trong địa chỉ Google Sheet. Mục này dùng cho nút "Tải Excel" ở trang Mục lục.
2. Tại thư mục gốc repo, chạy:
   ```
   uv run --with "qrcode[pil]" python ung-dung-ai-co-ban/Slides/truc-tuyen/chuan-bi.py
   ```
   Lệnh này tạo `assets/qr/*.png` gồm 12 mã cho câu hỏi nhanh và 1 mã chung cho 5 câu tổng kết. Nó cũng cập nhật `assets/questions.js` và bảng đáp án trong `Code.gs`.
3. Commit và đẩy `assets/config.js`, `assets/questions.js` và `assets/qr/` lên GitHub.

## 4. Thử trước buổi học

1. Trên điện thoại, mở `…/Slides/tra-loi.html?q=q01`, chọn một đáp án và bấm Gửi. Google Sheet phải có thêm một dòng ở trang `TraLoi`.
2. Trên laptop, mở `04-phan-4.html#13`. Ô dưới mã QR hiện "… người đã gửi" (kết quả của câu 7).
3. Xóa các dòng thử trong trang `TraLoi`, giữ lại dòng tiêu đề.

## 5. Trong buổi học

- Laptop giảng viên **cần có mạng** để slide lấy kết quả. Mở slide từ thư mục máy hoặc từ GitHub Pages đều được.
- Mỗi slide hỏi nhanh có mã QR riêng. Người học quét, chọn và gửi; slide cập nhật 3 giây một lần.
- Mỗi điện thoại chỉ được tính **lần gửi cuối** cho mỗi câu, nên bấm gửi nhiều lần không làm sai số liệu.
- Bấm → để công bố đáp án. Nếu dưới 2/3 trả lời đúng, slide nhắc giải thích lại 2 phút.
- **Mất mạng:** dưới mã QR hiện "Mất kết nối". Mở mục **"Mất mạng? Nhập tay"** để trợ giảng nhập số người chọn như cũ.
- **5 câu tổng kết** dùng chung một mã QR. Người học làm cả 5 câu trên điện thoại, nộp bài là thấy điểm ngay. Mã học viên không bắt buộc; đổi `studentCode` trong `config.js` nếu cần.
- **Mã buổi học** mặc định là ngày hôm nay. Nếu dạy 2 lớp trong cùng một ngày, đặt `session` khác nhau trong `config.js`, ví dụ `lop-sang` và `lop-chieu`, rồi đẩy lên lại trước mỗi lớp.

## 6. Sau buổi học: xuất Excel

1. Trong Google Sheet, chọn menu **Tập huấn AI → Tạo bảng tổng hợp**. Trang `TongHop` được tạo, mỗi dòng là một câu hỏi của một buổi, gồm số chọn A/B/C, số đúng và tỷ lệ đúng.
2. Chọn **Tệp → Tải xuống → Microsoft Excel (.xlsx)**. Cách khác: bấm **"Tải Excel câu trả lời"** ở trang Mục lục (`index.html`).
3. Thời gian từng chặng và tỷ lệ lý thuyết/thực hành vẫn xuất bằng nút **Xuất CSV** ở trang Mục lục, vì phần này ghi trên máy giảng viên.

## 7. Khi sửa câu hỏi

1. Sửa câu hỏi trong các tệp slide, rồi chạy lại `chuan-bi.py` (mục 3.2).
2. Dán lại `Code.gs` vào Apps Script và bấm Lưu.
3. Vào **Triển khai → Quản lý các lần triển khai → biểu tượng bút chì**. Ở mục Phiên bản, chọn **Phiên bản mới**, rồi bấm Triển khai. URL `/exec` giữ nguyên.
4. Đẩy `assets/questions.js` lên GitHub.

## Dữ liệu và quyền riêng tư

- Mỗi dòng trong Sheet gồm: thời điểm, buổi, câu, lựa chọn, đúng/sai, mã ngẫu nhiên của điện thoại, mã học viên (nếu có). **Không có họ tên, số điện thoại.**
- Mã học viên là mã do ban tổ chức phát. Không dùng số CCCD hay số điện thoại làm mã.
- Dữ liệu nằm trong Google Drive của giảng viên. Khi khóa tập huấn kết thúc và đã lưu báo cáo, nên xóa trang `TraLoi`.
- Apps Script giới hạn số lượt xử lý cùng lúc. Nếu cả lớp đông bấm gửi trong cùng một giây, vài người có thể thấy "Chưa gửi được". Khi đó chỉ cần bấm Gửi lại.
