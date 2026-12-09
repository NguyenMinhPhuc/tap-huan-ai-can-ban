// CẤU HÌNH THÔNG TIN DÙNG CHUNG CHO TẤT CẢ CÁC TRANG TẬP HUẤN
// Bạn chỉ cần chỉnh sửa tại file này, toàn bộ trang chủ và các bài giảng sẽ tự động đồng bộ.
window.PORTAL_CONFIG = {
  // 1. Tên đơn vị / địa phương tổ chức tập huấn (VD: "ỦY BAN NHÂN DÂN XÃ PHÚ LÂM", "UBND phường Tam Hiệp", ...)
  organizationName: "ỦY BAN NHÂN DÂN XÃ PHÚ LÂM",

  // 2. Tiêu đề chung của chương trình tập huấn
  trainingTitle: "Tập huấn cho cán bộ, công chức, viên chức địa bàn xã Phú Lâm",

  // 3. Thông tin báo cáo viên & đơn vị thực hiện (Đại học Lạc Hồng)
  speaker: "NGUYỄN MINH PHÚC",
  speakerTitle: "Trưởng ngành Công nghệ thông tin",
  faculty: "Khoa Công nghệ thông tin",
  institution: "Trường Đại học Lạc Hồng",
  speakerEmail: "phuc@lhu.edu.vn",

  // 4. Chuỗi hiển thị đơn vị rút gọn / đầy đủ
  unitShort: "Khoa CNTT – Trường Đại học Lạc Hồng",
  unitFull: "Khoa Công nghệ thông tin · Trường Đại học Lạc Hồng",

  // 5. Chân trang bản quyền
  footerText: "Khoa Công nghệ thông tin – Trường Đại học Lạc Hồng"
};

// Hàm tự động đồng bộ thông tin cấu hình vào DOM của bất kỳ trang nào nhúng script này
(function () {
  function syncDOM() {
    const cfg = window.PORTAL_CONFIG;
    if (!cfg) return;

    // 1. Tên đơn vị tổ chức
    if (cfg.organizationName) {
      document.querySelectorAll('.cfg-org, #org-name').forEach(el => {
        el.textContent = cfg.organizationName;
      });
      // Tự động nhận diện cụm từ mẫu cũ để thay thế nếu có
      document.querySelectorAll('.kicker').forEach(el => {
        if (el.textContent.includes('UBND phường Tam Hiệp') || el.textContent.includes('Tập huấn ·')) {
          el.innerHTML = 'Tập huấn · <span class="cfg-org">' + cfg.organizationName + '</span>';
        }
      });
    }

    // 2. Tiêu đề chương trình
    if (cfg.trainingTitle) {
      document.querySelectorAll('.cfg-training-title, #training-title').forEach(el => {
        el.textContent = cfg.trainingTitle;
      });
    }

    // 3. Báo cáo viên
    if (cfg.speaker) {
      document.querySelectorAll('.cfg-speaker, #speaker-name').forEach(el => {
        el.textContent = cfg.speaker;
      });
    }

    // 4. Chức vụ báo cáo viên
    if (cfg.speakerTitle) {
      document.querySelectorAll('.cfg-speaker-title').forEach(el => {
        el.textContent = cfg.speakerTitle;
      });
    }

    // 5. Đơn vị công tác (Khoa, Trường)
    const unitText = cfg.unitFull || ((cfg.faculty ? cfg.faculty + ' · ' : '') + (cfg.institution || ''));
    if (unitText) {
      document.querySelectorAll('.cfg-unit').forEach(el => {
        el.textContent = unitText;
      });
      document.querySelectorAll('.cfg-unit-short').forEach(el => {
        el.textContent = cfg.unitShort || unitText;
      });
    }

    // 6. Email báo cáo viên
    if (cfg.speakerEmail) {
      document.querySelectorAll('.cfg-email').forEach(el => {
        el.textContent = cfg.speakerEmail;
      });
    }

    // 7. Chân trang
    if (cfg.footerText) {
      document.querySelectorAll('.cfg-footer, #footer-text').forEach(el => {
        el.textContent = cfg.footerText;
      });
    }

    // 8. Tự động cập nhật tiêu đề tài liệu nếu là trang có đánh dấu
    if (cfg.organizationName && document.title && (document.title.includes('UBND') || document.title.includes('Tập huấn'))) {
      const parts = document.title.split('–');
      if (parts.length > 1) {
        document.title = parts[0].trim() + ' – ' + cfg.organizationName;
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncDOM);
  } else {
    syncDOM();
  }
})();

