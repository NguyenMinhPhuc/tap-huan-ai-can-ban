/* Cấu hình chế độ trực tuyến (người học quét mã QR trả lời trên điện thoại).
   Để trống endpoint thì slide chạy ngoại tuyến như cũ: trợ giảng nhập số tay.
   Hướng dẫn: xem truc-tuyen/HUONG-DAN.md */
window.AICB_CONFIG = {
  // Địa chỉ Web app của Google Apps Script, dạng https://script.google.com/macros/s/.../exec
  endpoint: '',

  // Địa chỉ GitHub Pages của thư mục Slides, kết thúc bằng dấu /
  // ví dụ https://ten-tai-khoan.github.io/ten-repo/ung-dung-ai-co-ban/Slides/
  pagesUrl: '',

  // ID của Google Sheet (đoạn giữa /d/ và /edit trong địa chỉ Sheet), dùng cho nút "Tải Excel" ở trang Mục lục
  sheetId: '',

  // Mã buổi học. Để trống thì dùng ngày hôm nay (yyyy-mm-dd). Dạy 2 lớp cùng ngày thì đặt khác nhau, ví dụ 'lop-sang'
  session: '',

  // Quiz tổng kết: hỏi mã học viên? 'off' = không hỏi, 'optional' = không bắt buộc, 'required' = bắt buộc
  studentCode: 'optional',

  // Số giây giữa hai lần slide lấy kết quả mới
  pollSeconds: 3
};
