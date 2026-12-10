/**
 * TỰ ĐỘNG TẠO GOOGLE FORM BÀI ĐÁNH GIÁ CUỐI KHÓA (30 CÂU TRẮC NGHIỆM)
 * ------------------------------------------------------------------------
 * Sinh tự động bởi quiz/tao-de-ngau-nhien.py lúc 2026-12-11 05:25 (seed: 994760)
 * Cơ cấu đề: 18 câu Ứng dụng AI cơ bản + 12 câu An toàn thông tin = 30 câu
 *
 * CÁCH DÙNG NHANH (3 BƯỚC):
 *   1. Mở https://script.new bằng tài khoản Google của giảng viên.
 *   2. Xóa mã mẫu, dán toàn bộ nội dung tệp này vào và bấm Lưu (Ctrl+S).
 *   3. Chọn hàm `taoGoogleForm` ở thanh công cụ phía trên rồi bấm Chạy (Run).
 *      - Cấp quyền truy cập lần đầu (nếu báo chưa xác minh -> Nâng cao -> Đi tới dự án).
 *      - Xem Nhật ký thực thi (Execution log) bên dưới để lấy:
 *          + Link làm bài (gửi học viên / tạo mã QR)
 *          + Link chỉnh sửa Google Form
 *          + Link Google Sheet lưu kết quả & bảng đáp án
 *
 * MẸO: Nếu muốn bốc ngẫu nhiên một bộ 30 câu KHÁC cho đợt tập huấn sau ngay trên
 * Apps Script mà không cần chạy lại Python, hãy chọn hàm `taoGoogleFormBocMoiNgauNhien`
 * và bấm Chạy.
 */

const CONFIG = {
  tieuDe: "Bài đánh giá cuối khóa – Tập huấn cho cán bộ, công chức, viên chức địa bàn xã Phú Lâm",
  moTa: "Đơn vị tổ chức: ỦY BAN NHÂN DÂN XÃ PHÚ LÂM\nĐơn vị tập huấn: Khoa CNTT – Trường Đại học Lạc Hồng\n\nBài đánh giá gồm 30 câu hỏi trắc nghiệm (18 câu Ứng dụng AI cơ bản + 12 câu An toàn thông tin), mỗi câu 1 điểm (tổng 30 điểm).\nVui lòng điền đầy đủ thông tin học viên ở Trang 1, sau đó bấm Tiếp để làm bài.",
  diemMoiCau: 1,
  soCauAI: 18,
  soCauATTT: 12,
  // Trộn ngẫu nhiên thứ tự câu hỏi trên Google Form (Trang 1 chứa thông tin học viên
  // được tách riêng khỏi Trang 2 chứa 30 câu trắc nghiệm nên không bị trộn lẫn).
  tronThuTuCauHoi: true,
  // false: học viên làm ngay trên điện thoại không cần đăng nhập Google.
  // Đổi thành true nếu muốn bắt buộc đăng nhập Google và giới hạn 1 lần nộp/tài khoản.
  gioiHanMotLanNop: false,
  // Tự động tạo và liên kết một Google Sheet lưu câu trả lời + tab ThongTinForm.
  taoSheetKetQua: true,
  thongBaoSauKhiNop:
    "Cảm ơn anh/chị đã hoàn thành bài đánh giá cuối khóa tập huấn! " +
    "Hãy bấm nút 'Xem điểm số' bên dưới để kiểm tra kết quả và đáp án chi tiết."
};

/**
 * HÀM MẶC ĐỊNH: Tạo Google Form từ đúng bộ 30 câu đã bốc ngẫu nhiên
 * (khớp 100% với tệp quiz/de-30-cau-da-chon.md).
 */
function taoGoogleForm() {
  return xayDungForm_(DE_30_CAU_DA_CHON, "Đề 30 câu cố định (seed 994760)");
}

/**
 * HÀM TÙY CHỌN: Bốc ngẫu nhiên mới 18 câu AI + 12 câu ATTT trực tiếp
 * từ toàn bộ ngân hàng 77 câu và tạo Google Form mới.
 */
function taoGoogleFormBocMoiNgauNhien() {
  const danhSachMoi = bocNgauNhienTuNganHang_(CONFIG.soCauAI, CONFIG.soCauATTT);
  return xayDungForm_(danhSachMoi, "Đề 30 câu bốc ngẫu nhiên mới");
}

/**
 * Dựng Google Form bài kiểm tra trắc nghiệm và liên kết Google Sheet.
 */
function xayDungForm_(danhSachCauHoi, ghiChuCheDo) {
  const form = FormApp.create(CONFIG.tieuDe);
  form
    .setTitle(CONFIG.tieuDe)
    .setDescription(CONFIG.moTa)
    .setIsQuiz(true)
    .setShuffleQuestions(CONFIG.tronThuTuCauHoi)
    .setProgressBar(true)
    .setShowLinkToRespondAgain(false)
    .setLimitOneResponsePerUser(CONFIG.gioiHanMotLanNop)
    .setConfirmationMessage(CONFIG.thongBaoSauKhiNop);

  // --- TRANG 1: THÔNG TIN HỌC VIÊN ---
  form.addTextItem()
    .setTitle("Họ và tên")
    .setHelpText("Nhập đầy đủ họ và tên có dấu (ví dụ: Nguyễn Văn An).")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Đơn vị công tác (Phòng / Ban / Trường / Ấp)")
    .setHelpText("Ghi rõ tên phòng ban, đơn vị, trường học hoặc ấp/khu phố đang công tác.")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Chức vụ")
    .setHelpText("Ví dụ: Công chức Tư pháp, Giáo viên, Trưởng ấp, Chuyên viên...")
    .setRequired(true);

  // --- TRANG 2: BÀI ĐÁNH GIÁ TRẮC NGHIỆM ---
  const tongDiem = danhSachCauHoi.length * CONFIG.diemMoiCau;
  form.addPageBreakItem()
    .setTitle("Phần 2: Bài đánh giá trắc nghiệm (" + danhSachCauHoi.length + " câu hỏi)")
    .setHelpText(
      "Mỗi câu trả lời đúng được " + CONFIG.diemMoiCau + " điểm (tổng " + tongDiem + " điểm). " +
      "Anh/chị chọn 1 đáp án đúng nhất cho từng câu hỏi. Điểm số và đáp án sẽ hiển thị ngay sau khi nộp bài."
    );

  danhSachCauHoi.forEach(function (q) {
    const item = form.addMultipleChoiceItem();
    item.setTitle(q.question);
    item.setPoints(CONFIG.diemMoiCau);
    item.setRequired(true);

    const choices = q.options.map(function (opt) {
      return item.createChoice(opt.text, opt.isCorrect === true);
    });
    item.setChoices(choices);
  });

  const editUrl = form.getEditUrl();
  const publishedUrl = form.getPublishedUrl();
  let shortUrl = publishedUrl;
  try {
    shortUrl = form.shortenFormUrl(publishedUrl);
  } catch (err) {
    shortUrl = publishedUrl;
  }

  let sheetUrl = "(Không tạo Google Sheet)";
  if (CONFIG.taoSheetKetQua) {
    const ss = SpreadsheetApp.create(CONFIG.tieuDe + " – Kết quả");
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    sheetUrl = ss.getUrl();

    // Ghi tab ThongTinForm để lưu đường dẫn Form và bảng đáp án 30 câu đã bốc
    const infoSheet = ss.insertSheet("ThongTinForm");
    const thoiGianTao = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "dd/MM/yyyy HH:mm:ss"
    );

    const metaRows = [
      ["Thông tin", "Giá trị"],
      ["Tiêu đề Form", CONFIG.tieuDe],
      ["Chế độ sinh đề", ghiChuCheDo],
      ["Thời gian tạo", thoiGianTao],
      ["Tổng số câu / Tổng điểm", danhSachCauHoi.length + " câu / " + tongDiem + " điểm"],
      ["Link làm bài (rút gọn)", shortUrl],
      ["Link làm bài (đầy đủ)", publishedUrl],
      ["Link chỉnh sửa Form", editUrl],
      ["Link Google Sheet", sheetUrl]
    ];
    infoSheet.getRange(1, 1, metaRows.length, 2).setValues(metaRows);
    infoSheet.getRange(1, 1, 1, 2).setFontWeight("bold").setBackground("#E8EEF9");

    const startRow = metaRows.length + 2;
    const header = ["STT", "Mã nguồn", "Chủ đề", "Nội dung câu hỏi", "Đáp án đúng"];
    infoSheet.getRange(startRow, 1, 1, header.length)
      .setValues([header])
      .setFontWeight("bold")
      .setBackground("#E8EEF9");

    const qRows = danhSachCauHoi.map(function (q, idx) {
      const dapAnDung = q.options.filter(function (o) { return o.isCorrect; })[0];
      return [idx + 1, q.id, q.topic, q.question, dapAnDung ? dapAnDung.text : ""];
    });
    infoSheet.getRange(startRow + 1, 1, qRows.length, header.length).setValues(qRows);
    infoSheet.autoResizeColumns(1, 3);
    infoSheet.setColumnWidth(4, 480);
    infoSheet.setColumnWidth(5, 360);
  }

  const soAI = danhSachCauHoi.filter(function (q) { return q.topicCode === "AI"; }).length;
  const soATTT = danhSachCauHoi.filter(function (q) { return q.topicCode === "ATTT"; }).length;

  Logger.log("============================================================");
  Logger.log("ĐÃ TẠO GOOGLE FORM THÀNH CÔNG!");
  Logger.log("Cơ cấu đề      : " + soAI + " câu AI + " + soATTT + " câu ATTT = " + danhSachCauHoi.length + " câu (" + tongDiem + " điểm)");
  Logger.log("Link làm bài   : " + shortUrl);
  Logger.log("Link đầy đủ    : " + publishedUrl);
  Logger.log("Link chỉnh sửa : " + editUrl);
  Logger.log("Link Sheet KQ  : " + sheetUrl);
  Logger.log("============================================================");

  return {
    shortUrl: shortUrl,
    publishedUrl: publishedUrl,
    editUrl: editUrl,
    sheetUrl: sheetUrl
  };
}

function xaoTronMang_(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function bocNgauNhienTuNganHang_(soAI, soATTT) {
  const aiDaTron = xaoTronMang_(NGAN_HANG_CAU_HOI.ai);
  const chonAI = aiDaTron.slice(0, soAI);
  const idAIDaChon = {};
  chonAI.forEach(function (q) { idAIDaChon[q.id] = true; });

  const biChan = {};
  CAP_CAU_TRUNG.forEach(function (pair) {
    if (idAIDaChon[pair[0]]) biChan[pair[1]] = true;
    if (idAIDaChon[pair[1]]) biChan[pair[0]] = true;
  });

  const atttHopLe = NGAN_HANG_CAU_HOI.attt.filter(function (q) {
    return !biChan[q.id];
  });
  const chonATTT = xaoTronMang_(atttHopLe).slice(0, soATTT);

  return xaoTronMang_(chonAI.concat(chonATTT)).map(function (q) {
    return {
      id: q.id,
      topicCode: q.topicCode,
      topic: q.topic,
      question: q.question,
      options: xaoTronMang_(q.options)
    };
  });
}

// Các cặp câu trùng nội dung giữa 2 ngân hàng (không bốc cùng lúc)
const CAP_CAU_TRUNG = [["AI-38", "ATTT-32"]];

// Bộ 30 câu đã được bốc ngẫu nhiên sẵn (18 AI + 12 ATTT)
const DE_30_CAU_DA_CHON = [
  {
    "id": "ATTT-24",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "\"Toàn vẹn\" (ĐÚNG) trong an toàn thông tin nghĩa là gì?",
    "options": [
      {
        "text": "Thông tin không bị sửa sai hoặc sửa lén",
        "isCorrect": true
      },
      {
        "text": "Thông tin lúc nào cũng mở ra dùng được",
        "isCorrect": false
      },
      {
        "text": "Thông tin luôn được giữ bí mật tuyệt đối",
        "isCorrect": false
      },
      {
        "text": "Thông tin được in ra giấy đầy đủ",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-38",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 có hiệu lực từ ngày nào?",
    "options": [
      {
        "text": "01/01/2026.",
        "isCorrect": true
      },
      {
        "text": "01/7/2026.",
        "isCorrect": false
      },
      {
        "text": "01/3/2026.",
        "isCorrect": false
      },
      {
        "text": "19/8/2026.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-23",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Quý II xã tiếp nhận 448 hồ sơ, trong đó 135 hồ sơ hộ tịch. Tỷ lệ hồ sơ hộ tịch khoảng bao nhiêu?",
    "options": [
      {
        "text": "33,2%.",
        "isCorrect": false
      },
      {
        "text": "13,5%.",
        "isCorrect": false
      },
      {
        "text": "30,1%.",
        "isCorrect": true
      },
      {
        "text": "3,3%.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-14",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Khi chạm vào số trích dẫn, điều nào không thuộc 3 câu hỏi cần tự kiểm?",
    "options": [
      {
        "text": "AI có bỏ sót điều kiện nào không?",
        "isCorrect": false
      },
      {
        "text": "Câu trả lời đã đủ dài chưa?",
        "isCorrect": true
      },
      {
        "text": "Số liệu, ngày tháng có khớp từng chữ số với đoạn gốc không?",
        "isCorrect": false
      },
      {
        "text": "Đoạn gốc có thật sự nói điều mà AI viết không?",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-10",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Hồ sơ cá nhân và Gem khác nhau ở điểm nào?",
    "options": [
      {
        "text": "Hồ sơ cá nhân phải trả phí, Gem miễn phí.",
        "isCorrect": false
      },
      {
        "text": "Hồ sơ cá nhân áp dụng cho mọi cuộc trò chuyện; Gem chỉ áp dụng khi mở đúng Gem đó.",
        "isCorrect": true
      },
      {
        "text": "Không khác nhau, chỉ là hai tên gọi.",
        "isCorrect": false
      },
      {
        "text": "Hồ sơ cá nhân chỉ dùng trên máy tính, Gem chỉ dùng trên điện thoại.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-09",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Hình ảnh \"tủ hồ sơ có khóa\" dùng để nhớ tính chất nào của an toàn thông tin?",
    "options": [
      {
        "text": "Toàn vẹn (ĐÚNG)",
        "isCorrect": false
      },
      {
        "text": "Bí mật (KÍN)",
        "isCorrect": true
      },
      {
        "text": "Sẵn sàng (SẴN)",
        "isCorrect": false
      },
      {
        "text": "Minh bạch (CÔNG KHAI)",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-29",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Ảnh do Gemini tạo đã có hình mờ SynthID. Khi đăng lên trang của trường, cần làm gì?",
    "options": [
      {
        "text": "Vẫn ghi nhãn bằng lời, ví dụ “Ảnh minh họa do AI tạo”.",
        "isCorrect": true
      },
      {
        "text": "Không cần làm gì thêm.",
        "isCorrect": false
      },
      {
        "text": "Chỉ cần giữ nguyên hình mờ.",
        "isCorrect": false
      },
      {
        "text": "Chỉ ghi nhãn khi ảnh có hình người.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-34",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Gemini có thể giúp gì khi kiểm một tấm ảnh nghi do AI tạo?",
    "options": [
      {
        "text": "Chỉ kiểm được ảnh có hình mờ SynthID, tức ảnh do công cụ AI của Google tạo.",
        "isCorrect": true
      },
      {
        "text": "Xóa hình mờ khỏi ảnh.",
        "isCorrect": false
      },
      {
        "text": "Phát hiện được mọi ảnh, video giả.",
        "isCorrect": false
      },
      {
        "text": "Cho biết chính xác ai đã tạo ra ảnh.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-28",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Vì sao nên yêu cầu “không có chữ trong hình” khi nhờ AI vẽ minh họa?",
    "options": [
      {
        "text": "Để tệp hình nhẹ hơn.",
        "isCorrect": false
      },
      {
        "text": "Để hình có màu đẹp hơn.",
        "isCorrect": false
      },
      {
        "text": "Vì pháp luật cấm chữ trong hình do AI tạo.",
        "isCorrect": false
      },
      {
        "text": "Vì AI thường viết sai chữ tiếng Việt trong hình.",
        "isCorrect": true
      }
    ]
  },
  {
    "id": "AI-39",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Với tài liệu có đóng dấu độ mật, cách làm đúng là gì?",
    "options": [
      {
        "text": "Được chụp ảnh gửi AI nếu che số hiệu văn bản.",
        "isCorrect": false
      },
      {
        "text": "Tuyệt đối không đưa lên dịch vụ AI công cộng, kể cả chụp ảnh hay ghi âm.",
        "isCorrect": true
      },
      {
        "text": "Được dán từng đoạn ngắn.",
        "isCorrect": false
      },
      {
        "text": "Được đưa lên AI nếu xóa cuộc trò chuyện ngay sau đó.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-17",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Biện pháp nào giúp bộ phận một cửa không bị mất trắng dữ liệu khi máy tính bị mã độc tống tiền?",
    "options": [
      {
        "text": "Trả tiền chuộc ngay khi có thông báo",
        "isCorrect": false
      },
      {
        "text": "Đặt mật khẩu màn hình khóa dài hơn",
        "isCorrect": false
      },
      {
        "text": "Có bản sao lưu dữ liệu ở nơi khác, tách khỏi máy tính đang dùng",
        "isCorrect": true
      },
      {
        "text": "Tắt màn hình máy tính khi không dùng",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-03",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Việc nào dưới đây AI tạo sinh làm chưa tốt?",
    "options": [
      {
        "text": "Đưa ra số dân chính xác của một xã.",
        "isCorrect": true
      },
      {
        "text": "Soạn nháp thư mời họp phụ huynh.",
        "isCorrect": false
      },
      {
        "text": "Tóm tắt một văn bản dài thành vài ý.",
        "isCorrect": false
      },
      {
        "text": "Gợi ý trò chơi cho trẻ theo chủ đề.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-36",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Bản nháp do AI soạn dẫn “Luật Bảo vệ bí mật nhà nước số 29/2018/QH14”. Nên làm gì?",
    "options": [
      {
        "text": "Xóa phần căn cứ cho gọn.",
        "isCorrect": false
      },
      {
        "text": "Tra trên cổng văn bản pháp luật để kiểm hiệu lực; luật này đã được thay thế bởi Luật số 117/2025/QH15.",
        "isCorrect": true
      },
      {
        "text": "Dùng luôn vì số hiệu nghe rất cụ thể.",
        "isCorrect": false
      },
      {
        "text": "Hỏi lại AI “có chắc không” rồi dùng.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-21",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Quỹ phúc lợi năm trước 55,0 triệu đồng, năm nay 59,6 triệu đồng. Kết luận nào đúng?",
    "options": [
      {
        "text": "Tăng 4,6 triệu đồng, khoảng 8,4%.",
        "isCorrect": true
      },
      {
        "text": "Tăng 8,4 triệu đồng, khoảng 8,4%.",
        "isCorrect": false
      },
      {
        "text": "Tăng 4,6 triệu đồng, khoảng 7,7%.",
        "isCorrect": false
      },
      {
        "text": "Tăng 4,6 triệu đồng, khoảng 4,6%.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-11",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Ngoài tủ hồ sơ ở trụ sở, dữ liệu của dân thường còn nằm ở đâu trong tay cán bộ?",
    "options": [
      {
        "text": "Không ở đâu khác, vì mọi hồ sơ đều được cất trong tủ",
        "isCorrect": false
      },
      {
        "text": "Trong điện thoại (ảnh chụp, tin nhắn Zalo), máy tính, USB và trên bàn làm việc",
        "isCorrect": true
      },
      {
        "text": "Chỉ trong sổ sách viết tay",
        "isCorrect": false
      },
      {
        "text": "Chỉ trên máy chủ của Ủy ban nhân dân tỉnh",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-19",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Đặc điểm nào sau đây KHÔNG phải là dấu hiệu thường gặp của tin nhắn lừa đảo?",
    "options": [
      {
        "text": "Hối thúc phải làm ngay, \"tài khoản sắp bị khóa\"",
        "isCorrect": false
      },
      {
        "text": "Đòi chuyển tiền, gửi mã OTP hoặc gửi danh sách",
        "isCorrect": false
      },
      {
        "text": "Dặn \"anh đang họp, đừng gọi\", \"đừng báo ai\"",
        "isCorrect": false
      },
      {
        "text": "Gửi qua kênh công việc chính thức của phường, có văn bản kèm theo",
        "isCorrect": true
      }
    ]
  },
  {
    "id": "ATTT-29",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Thông tin nào sau đây được phép đăng vào nhóm Zalo chung của khu phố?",
    "options": [
      {
        "text": "Thông báo lịch họp tổ dân phố",
        "isCorrect": true
      },
      {
        "text": "Danh sách người đang điều trị bệnh",
        "isCorrect": false
      },
      {
        "text": "Danh sách hộ nghèo kèm số điện thoại",
        "isCorrect": false
      },
      {
        "text": "Ảnh CCCD của người dân đến làm hồ sơ",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-32",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Cách an toàn nhất để biết một cuộc gọi video nhờ chuyển tiền gấp có thật hay không là gì?",
    "options": [
      {
        "text": "Hỏi Gemini xem cuộc gọi có phải deepfake không.",
        "isCorrect": false
      },
      {
        "text": "Nhìn kỹ khuôn mặt, nghe kỹ giọng nói.",
        "isCorrect": false
      },
      {
        "text": "Kiểm bằng một kênh khác: gác máy, gọi lại vào số quen đã lưu.",
        "isCorrect": true
      },
      {
        "text": "Gọi video lại ngay vào tài khoản vừa gọi.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-12",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Thông tin nào phù hợp để lưu vào hồ sơ cá nhân trong Gemini?",
    "options": [
      {
        "text": "Nghề nghiệp và cách viết mình thích, ví dụ “ngắn gọn, để gửi Zalo”.",
        "isCorrect": true
      },
      {
        "text": "Số CCCD và ngày sinh của mình.",
        "isCorrect": false
      },
      {
        "text": "Danh sách số điện thoại phụ huynh.",
        "isCorrect": false
      },
      {
        "text": "Mật khẩu tài khoản Zalo.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-15",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Vì sao mang USB ra tiệm photo in rồi cắm lại vào máy cơ quan là nguy hiểm?",
    "options": [
      {
        "text": "Vì máy ở tiệm photo dùng chung cho nhiều người, USB dễ nhiễm mã độc rồi lây sang máy cơ quan",
        "isCorrect": true
      },
      {
        "text": "Vì USB sẽ bị hỏng sau khi in",
        "isCorrect": false
      },
      {
        "text": "Vì tiệm photo sẽ giữ lại USB",
        "isCorrect": false
      },
      {
        "text": "Vì máy cơ quan không đọc được USB đã cắm ở nơi khác",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-17",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Một văn bản trong sổ tay vừa bị thay thế bởi văn bản mới. Nên làm gì?",
    "options": [
      {
        "text": "Giữ cả hai để AI tự chọn.",
        "isCorrect": false
      },
      {
        "text": "Tạo một sổ tay mới và giữ nguyên sổ tay cũ.",
        "isCorrect": false
      },
      {
        "text": "Bỏ chọn hoặc xóa nguồn cũ, rồi nạp văn bản mới.",
        "isCorrect": true
      },
      {
        "text": "Không cần làm gì, AI tự biết văn bản nào còn hiệu lực.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-21",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Cả phòng dùng chung một tài khoản và mật khẩu dán ngay trên màn hình. Hậu quả nào dễ xảy ra nhất?",
    "options": [
      {
        "text": "Ai vào phòng cũng đăng nhập được, và khi file bị sửa sai thì không biết ai đã sửa",
        "isCorrect": true
      },
      {
        "text": "Mật khẩu sẽ tự đổi mỗi tuần",
        "isCorrect": false
      },
      {
        "text": "Máy tính sẽ tự khóa sau 5 phút",
        "isCorrect": false
      },
      {
        "text": "Không có hậu quả gì vì chỉ người trong phòng nhìn thấy",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-27",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Ai chịu trách nhiệm về nội dung biên bản được làm với sự hỗ trợ của AI?",
    "options": [
      {
        "text": "Người ký biên bản.",
        "isCorrect": true
      },
      {
        "text": "Công ty cung cấp dịch vụ AI.",
        "isCorrect": false
      },
      {
        "text": "Người phát biểu nhiều nhất trong cuộc họp.",
        "isCorrect": false
      },
      {
        "text": "Ứng dụng AI.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-04",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Thông tin nào sau đây là dữ liệu nhạy cảm?",
    "options": [
      {
        "text": "Lịch họp tổ dân phố tối thứ Bảy",
        "isCorrect": false
      },
      {
        "text": "Tình trạng bệnh tật của một người dân",
        "isCorrect": true
      },
      {
        "text": "Thông báo lịch tiêm chủng chung",
        "isCorrect": false
      },
      {
        "text": "Thông báo cắt điện khu vực",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-25",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Trước khi ghi âm cuộc họp để làm biên bản bằng AI, cần làm gì?",
    "options": [
      {
        "text": "Xin phép người dự họp, nói rõ mục đích và thời điểm xóa bản ghi.",
        "isCorrect": true
      },
      {
        "text": "Ghi âm kín đáo để mọi người nói tự nhiên.",
        "isCorrect": false
      },
      {
        "text": "Chỉ cần báo cho người chủ trì.",
        "isCorrect": false
      },
      {
        "text": "Không cần làm gì nếu cuộc họp đông người.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-44",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Trong bảng theo dõi 30 ngày, cột “Thời gian với AI” cần tính thế nào?",
    "options": [
      {
        "text": "Tính cả thời gian kiểm chứng và sửa.",
        "isCorrect": true
      },
      {
        "text": "Chỉ tính thời gian AI trả lời.",
        "isCorrect": false
      },
      {
        "text": "Không cần ghi, chỉ ghi việc đã làm.",
        "isCorrect": false
      },
      {
        "text": "Chỉ tính thời gian gõ câu lệnh.",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-03",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Một người sửa file Excel, đổi tên người nhận trợ cấp khiến tiền về nhầm người. Tính chất nào bị vi phạm?",
    "options": [
      {
        "text": "Toàn vẹn (ĐÚNG)",
        "isCorrect": true
      },
      {
        "text": "Sẵn sàng (SẴN)",
        "isCorrect": false
      },
      {
        "text": "Không vi phạm tính chất nào",
        "isCorrect": false
      },
      {
        "text": "Bí mật (KÍN)",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "AI-20",
    "topicCode": "AI",
    "topic": "Ứng dụng AI cơ bản",
    "question": "Kỳ trước 40, kỳ này 50. Phần trăm tăng là bao nhiêu?",
    "options": [
      {
        "text": "20%.",
        "isCorrect": false
      },
      {
        "text": "50%.",
        "isCorrect": false
      },
      {
        "text": "10%.",
        "isCorrect": false
      },
      {
        "text": "25%.",
        "isCorrect": true
      }
    ]
  },
  {
    "id": "ATTT-08",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Ông Ba gửi ảnh CCCD cho cán bộ khu phố để làm hồ sơ. Cán bộ có được đăng ảnh này vào nhóm Zalo khu phố để nhờ mọi người kiểm tra giúp không?",
    "options": [
      {
        "text": "Không, vì đây là dữ liệu cá nhân chỉ người có trách nhiệm mới được xem",
        "isCorrect": true
      },
      {
        "text": "Được, nếu xóa ảnh sau khi kiểm tra xong",
        "isCorrect": false
      },
      {
        "text": "Được, nếu nhóm Zalo chỉ có người trong khu phố",
        "isCorrect": false
      },
      {
        "text": "Được, vì ông Ba đã đồng ý gửi ảnh cho cán bộ",
        "isCorrect": false
      }
    ]
  },
  {
    "id": "ATTT-31",
    "topicCode": "ATTT",
    "topic": "An toàn thông tin",
    "question": "Vì sao không nên dùng wifi miễn phí ở quán cà phê để làm việc với hồ sơ của cơ quan?",
    "options": [
      {
        "text": "Vì tốn pin điện thoại",
        "isCorrect": false
      },
      {
        "text": "Vì quán không cho phép",
        "isCorrect": false
      },
      {
        "text": "Vì wifi quán thường chậm",
        "isCorrect": false
      },
      {
        "text": "Vì kẻ gian có thể theo dõi, đánh cắp thông tin truyền qua mạng",
        "isCorrect": true
      }
    ]
  }
];

// Toàn bộ ngân hàng 77 câu (45 AI + 32 ATTT)
const NGAN_HANG_CAU_HOI = {
  "ai": [
    {
      "id": "AI-01",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "AI tạo sinh tạo ra câu trả lời bằng cách nào?",
      "options": [
        {
          "text": "Tra cứu trong cơ sở dữ liệu của cơ quan nhà nước.",
          "isCorrect": false
        },
        {
          "text": "Tìm một trang web có sẵn rồi chép nguyên văn.",
          "isCorrect": false
        },
        {
          "text": "Đoán những chữ nào nên viết tiếp để câu trả lời nghe hợp lý nhất.",
          "isCorrect": true
        },
        {
          "text": "Chuyển câu hỏi cho một chuyên gia trả lời.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-02",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "“Ảo giác” (hallucination) của AI là gì?",
      "options": [
        {
          "text": "AI trả lời chậm khi mạng yếu.",
          "isCorrect": false
        },
        {
          "text": "AI bịa ra thông tin không có thật nhưng trình bày rất tự tin.",
          "isCorrect": true
        },
        {
          "text": "AI từ chối trả lời câu hỏi.",
          "isCorrect": false
        },
        {
          "text": "AI nghe nhầm giọng nói địa phương.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-03",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Việc nào dưới đây AI tạo sinh làm chưa tốt?",
      "options": [
        {
          "text": "Soạn nháp thư mời họp phụ huynh.",
          "isCorrect": false
        },
        {
          "text": "Tóm tắt một văn bản dài thành vài ý.",
          "isCorrect": false
        },
        {
          "text": "Gợi ý trò chơi cho trẻ theo chủ đề.",
          "isCorrect": false
        },
        {
          "text": "Đưa ra số dân chính xác của một xã.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-04",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Thông tin nào dưới đây có thể đưa lên AI?",
      "options": [
        {
          "text": "“Ấp 3 có 12 hộ nghèo, năm trước 15 hộ.”",
          "isCorrect": true
        },
        {
          "text": "Danh sách hộ nghèo kèm số CCCD.",
          "isCorrect": false
        },
        {
          "text": "Hồ sơ sức khỏe của một bé kèm họ tên.",
          "isCorrect": false
        },
        {
          "text": "Dự thảo văn bản nội bộ chưa ban hành.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-05",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Kiểm chứng kết quả của AI theo 3 bước gồm những bước nào?",
      "options": [
        {
          "text": "Hỏi lại AI ba lần xem câu trả lời có giống nhau không.",
          "isCorrect": false
        },
        {
          "text": "Đối chiếu với nguồn chính thống; tính lại các con số quan trọng; đọc kỹ toàn bộ trước khi gửi.",
          "isCorrect": true
        },
        {
          "text": "Hỏi đồng nghiệp, hỏi lãnh đạo, hỏi một AI khác.",
          "isCorrect": false
        },
        {
          "text": "Đọc lướt, sửa lỗi chính tả, gửi đi.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-06",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "“Nguyên tắc vàng” của tài liệu là gì?",
      "options": [
        {
          "text": "AI chịu trách nhiệm về kết quả nó tạo ra.",
          "isCorrect": false
        },
        {
          "text": "Chỉ dùng bản AI trả phí cho công việc.",
          "isCorrect": false
        },
        {
          "text": "Không bao giờ dùng AI cho văn bản gửi ra ngoài.",
          "isCorrect": false
        },
        {
          "text": "AI là trợ lý, người dùng chịu trách nhiệm.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-07",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Công thức 4 bước viết câu lệnh gồm những phần nào?",
      "options": [
        {
          "text": "Vai – Việc – Bối cảnh – Yêu cầu đầu ra.",
          "isCorrect": true
        },
        {
          "text": "Chào hỏi – Câu hỏi – Cảm ơn – Kết thúc.",
          "isCorrect": false
        },
        {
          "text": "Tên – Tuổi – Địa chỉ – Nghề nghiệp.",
          "isCorrect": false
        },
        {
          "text": "Mở bài – Thân bài – Kết bài – Ký tên.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-08",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Trong câu lệnh “Tôi là… Hãy… Chuyện là… Viết ra…”, phần “Chuyện là…” thuộc bước nào?",
      "options": [
        {
          "text": "Vai.",
          "isCorrect": false
        },
        {
          "text": "Việc.",
          "isCorrect": false
        },
        {
          "text": "Bối cảnh.",
          "isCorrect": true
        },
        {
          "text": "Yêu cầu đầu ra.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-09",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Gemini viết tin nhắn quá dài. Cách làm nhanh nhất là gì?",
      "options": [
        {
          "text": "Xóa cuộc trò chuyện và gõ lại câu lệnh từ đầu.",
          "isCorrect": false
        },
        {
          "text": "Hỏi tiếp trong cùng cuộc trò chuyện: “Ngắn lại còn 50 chữ.”",
          "isCorrect": true
        },
        {
          "text": "Chuyển sang dùng một ứng dụng AI khác.",
          "isCorrect": false
        },
        {
          "text": "Chép tin nhắn ra giấy rồi tự rút gọn.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-10",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Hồ sơ cá nhân và Gem khác nhau ở điểm nào?",
      "options": [
        {
          "text": "Hồ sơ cá nhân chỉ dùng trên máy tính, Gem chỉ dùng trên điện thoại.",
          "isCorrect": false
        },
        {
          "text": "Hồ sơ cá nhân phải trả phí, Gem miễn phí.",
          "isCorrect": false
        },
        {
          "text": "Không khác nhau, chỉ là hai tên gọi.",
          "isCorrect": false
        },
        {
          "text": "Hồ sơ cá nhân áp dụng cho mọi cuộc trò chuyện; Gem chỉ áp dụng khi mở đúng Gem đó.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-11",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Khi nhờ AI soạn nháp văn bản hành chính, nên dặn AI điều gì?",
      "options": [
        {
          "text": "Tự đặt số, ký hiệu văn bản cho đúng thể thức.",
          "isCorrect": false
        },
        {
          "text": "Tự thêm căn cứ pháp lý cho đầy đủ.",
          "isCorrect": false
        },
        {
          "text": "Không tự đặt số, ký hiệu và không tự thêm căn cứ khi mình chưa cung cấp.",
          "isCorrect": true
        },
        {
          "text": "Viết càng dài càng tốt để văn bản trang trọng.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-12",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Thông tin nào phù hợp để lưu vào hồ sơ cá nhân trong Gemini?",
      "options": [
        {
          "text": "Số CCCD và ngày sinh của mình.",
          "isCorrect": false
        },
        {
          "text": "Nghề nghiệp và cách viết mình thích, ví dụ “ngắn gọn, để gửi Zalo”.",
          "isCorrect": true
        },
        {
          "text": "Danh sách số điện thoại phụ huynh.",
          "isCorrect": false
        },
        {
          "text": "Mật khẩu tài khoản Zalo.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-13",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Điểm khác biệt quan trọng nhất giữa NotebookLM và chatbot thông thường là gì?",
      "options": [
        {
          "text": "NotebookLM vẽ hình đẹp hơn.",
          "isCorrect": false
        },
        {
          "text": "NotebookLM trả lời dựa trên tài liệu mình nạp vào và có trích dẫn tới đoạn gốc.",
          "isCorrect": true
        },
        {
          "text": "NotebookLM không cần tài khoản Google.",
          "isCorrect": false
        },
        {
          "text": "NotebookLM không bao giờ trả lời sai.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-14",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Khi chạm vào số trích dẫn, điều nào không thuộc 3 câu hỏi cần tự kiểm?",
      "options": [
        {
          "text": "Đoạn gốc có thật sự nói điều mà AI viết không?",
          "isCorrect": false
        },
        {
          "text": "AI có bỏ sót điều kiện nào không?",
          "isCorrect": false
        },
        {
          "text": "Số liệu, ngày tháng có khớp từng chữ số với đoạn gốc không?",
          "isCorrect": false
        },
        {
          "text": "Câu trả lời đã đủ dài chưa?",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-15",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Hỏi NotebookLM một điều mà tài liệu không nhắc tới. Cách trả lời đúng mong đợi là gì?",
      "options": [
        {
          "text": "Báo rằng các nguồn không có thông tin đó.",
          "isCorrect": true
        },
        {
          "text": "Tự trả lời dựa trên hiểu biết chung, không cần nói rõ.",
          "isCorrect": false
        },
        {
          "text": "Đưa ra một con số gần đúng.",
          "isCorrect": false
        },
        {
          "text": "Tự tìm trên mạng rồi trả lời.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-16",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Tài liệu nào phù hợp để nạp vào NotebookLM?",
      "options": [
        {
          "text": "Danh sách hộ nghèo kèm số CCCD.",
          "isCorrect": false
        },
        {
          "text": "Dự thảo quyết định chưa ban hành.",
          "isCorrect": false
        },
        {
          "text": "Văn bản hướng dẫn thủ tục đã công khai.",
          "isCorrect": true
        },
        {
          "text": "Hồ sơ sức khỏe của trẻ trong lớp.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-17",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Một văn bản trong sổ tay vừa bị thay thế bởi văn bản mới. Nên làm gì?",
      "options": [
        {
          "text": "Giữ cả hai để AI tự chọn.",
          "isCorrect": false
        },
        {
          "text": "Không cần làm gì, AI tự biết văn bản nào còn hiệu lực.",
          "isCorrect": false
        },
        {
          "text": "Tạo một sổ tay mới và giữ nguyên sổ tay cũ.",
          "isCorrect": false
        },
        {
          "text": "Bỏ chọn hoặc xóa nguồn cũ, rồi nạp văn bản mới.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-18",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "“Tổng quan âm thanh” (Audio Overview) trong NotebookLM là gì?",
      "options": [
        {
          "text": "Một bản nghe như chương trình phát thanh, hai người trò chuyện về nội dung tài liệu.",
          "isCorrect": true
        },
        {
          "text": "Bản ghi âm cuộc họp do người dùng tải lên.",
          "isCorrect": false
        },
        {
          "text": "Giọng đọc to từng chữ của tài liệu.",
          "isCorrect": false
        },
        {
          "text": "Nhạc nền để nghe khi đọc tài liệu.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-19",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Khi gửi ảnh chụp bảng số cho Gemini, việc đầu tiên nên yêu cầu là gì?",
      "options": [
        {
          "text": "Tính tổng ngay để tiết kiệm thời gian.",
          "isCorrect": false
        },
        {
          "text": "Chép lại thành bảng, chưa tính gì, rồi dò từng con số với bản giấy.",
          "isCorrect": true
        },
        {
          "text": "Viết luôn tin nhắn báo cáo.",
          "isCorrect": false
        },
        {
          "text": "Vẽ biểu đồ từ ảnh.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-20",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Kỳ trước 40, kỳ này 50. Phần trăm tăng là bao nhiêu?",
      "options": [
        {
          "text": "10%.",
          "isCorrect": false
        },
        {
          "text": "20%.",
          "isCorrect": false
        },
        {
          "text": "25%.",
          "isCorrect": true
        },
        {
          "text": "50%.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-21",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Quỹ phúc lợi năm trước 55,0 triệu đồng, năm nay 59,6 triệu đồng. Kết luận nào đúng?",
      "options": [
        {
          "text": "Tăng 4,6 triệu đồng, khoảng 7,7%.",
          "isCorrect": false
        },
        {
          "text": "Tăng 4,6 triệu đồng, khoảng 4,6%.",
          "isCorrect": false
        },
        {
          "text": "Tăng 8,4 triệu đồng, khoảng 8,4%.",
          "isCorrect": false
        },
        {
          "text": "Tăng 4,6 triệu đồng, khoảng 8,4%.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-22",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Tỷ lệ chuyên cần tăng từ 88,0% lên 91,2%. Cách nói nào chính xác nhất?",
      "options": [
        {
          "text": "Tăng 3,2%.",
          "isCorrect": false
        },
        {
          "text": "Tăng 3,2 điểm phần trăm.",
          "isCorrect": true
        },
        {
          "text": "Tăng 91,2%.",
          "isCorrect": false
        },
        {
          "text": "Tăng 3,6 điểm phần trăm.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-23",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Quý II xã tiếp nhận 448 hồ sơ, trong đó 135 hồ sơ hộ tịch. Tỷ lệ hồ sơ hộ tịch khoảng bao nhiêu?",
      "options": [
        {
          "text": "30,1%.",
          "isCorrect": true
        },
        {
          "text": "33,2%.",
          "isCorrect": false
        },
        {
          "text": "13,5%.",
          "isCorrect": false
        },
        {
          "text": "3,3%.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-24",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Nhận qua Zalo một tệp Excel có cột họ tên, số điện thoại. Trước khi gửi cho AI, nên làm gì?",
      "options": [
        {
          "text": "Gửi nguyên tệp để AI có đủ thông tin.",
          "isCorrect": false
        },
        {
          "text": "Chỉ cần đổi tên tệp.",
          "isCorrect": false
        },
        {
          "text": "Tạo bản sao, xóa các cột thông tin cá nhân trong bản sao rồi mới gửi.",
          "isCorrect": true
        },
        {
          "text": "Chụp màn hình tệp rồi gửi ảnh.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-25",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Trước khi ghi âm cuộc họp để làm biên bản bằng AI, cần làm gì?",
      "options": [
        {
          "text": "Ghi âm kín đáo để mọi người nói tự nhiên.",
          "isCorrect": false
        },
        {
          "text": "Chỉ cần báo cho người chủ trì.",
          "isCorrect": false
        },
        {
          "text": "Không cần làm gì nếu cuộc họp đông người.",
          "isCorrect": false
        },
        {
          "text": "Xin phép người dự họp, nói rõ mục đích và thời điểm xóa bản ghi.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-26",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Câu nào nên có trong câu lệnh làm biên bản nháp từ ghi âm?",
      "options": [
        {
          "text": "“Chỗ nào nghe không rõ thì ghi [không nghe rõ], không tự đoán.”",
          "isCorrect": true
        },
        {
          "text": "“Nếu thiếu ý thì tự thêm cho đầy đủ.”",
          "isCorrect": false
        },
        {
          "text": "“Viết kết luận theo ý của bạn.”",
          "isCorrect": false
        },
        {
          "text": "“Bỏ qua các ý kiến khác số đông.”",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-27",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Ai chịu trách nhiệm về nội dung biên bản được làm với sự hỗ trợ của AI?",
      "options": [
        {
          "text": "Ứng dụng AI.",
          "isCorrect": false
        },
        {
          "text": "Công ty cung cấp dịch vụ AI.",
          "isCorrect": false
        },
        {
          "text": "Người ký biên bản.",
          "isCorrect": true
        },
        {
          "text": "Người phát biểu nhiều nhất trong cuộc họp.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-28",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Vì sao nên yêu cầu “không có chữ trong hình” khi nhờ AI vẽ minh họa?",
      "options": [
        {
          "text": "Để hình có màu đẹp hơn.",
          "isCorrect": false
        },
        {
          "text": "Vì AI thường viết sai chữ tiếng Việt trong hình.",
          "isCorrect": true
        },
        {
          "text": "Vì pháp luật cấm chữ trong hình do AI tạo.",
          "isCorrect": false
        },
        {
          "text": "Để tệp hình nhẹ hơn.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-29",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Ảnh do Gemini tạo đã có hình mờ SynthID. Khi đăng lên trang của trường, cần làm gì?",
      "options": [
        {
          "text": "Không cần làm gì thêm.",
          "isCorrect": false
        },
        {
          "text": "Chỉ cần giữ nguyên hình mờ.",
          "isCorrect": false
        },
        {
          "text": "Chỉ ghi nhãn khi ảnh có hình người.",
          "isCorrect": false
        },
        {
          "text": "Vẫn ghi nhãn bằng lời, ví dụ “Ảnh minh họa do AI tạo”.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-30",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Theo trang trợ giúp của Google, người dùng Gemini Live phải từ bao nhiêu tuổi trở lên?",
      "options": [
        {
          "text": "13 tuổi.",
          "isCorrect": false
        },
        {
          "text": "16 tuổi.",
          "isCorrect": false
        },
        {
          "text": "18 tuổi.",
          "isCorrect": true
        },
        {
          "text": "Không giới hạn tuổi.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-31",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Văn bản nào chắc chắn có vấn đề về tên loại?",
      "options": [
        {
          "text": "Quyết định của Ủy ban nhân dân tỉnh.",
          "isCorrect": false
        },
        {
          "text": "Thông tư của Bộ Giáo dục và Đào tạo.",
          "isCorrect": false
        },
        {
          "text": "Nghị định của Chính phủ.",
          "isCorrect": false
        },
        {
          "text": "Thông tư của Ủy ban nhân dân tỉnh.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-32",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Cách an toàn nhất để biết một cuộc gọi video nhờ chuyển tiền gấp có thật hay không là gì?",
      "options": [
        {
          "text": "Nhìn kỹ khuôn mặt, nghe kỹ giọng nói.",
          "isCorrect": false
        },
        {
          "text": "Hỏi Gemini xem cuộc gọi có phải deepfake không.",
          "isCorrect": false
        },
        {
          "text": "Kiểm bằng một kênh khác: gác máy, gọi lại vào số quen đã lưu.",
          "isCorrect": true
        },
        {
          "text": "Gọi video lại ngay vào tài khoản vừa gọi.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-33",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Thứ tự đúng của 3 bước tự vệ khi bị nhờ chuyển tiền gấp là gì?",
      "options": [
        {
          "text": "Gác máy, không chuyển tiền ngay → gọi lại vào số quen → hỏi một câu chỉ người thật mới biết.",
          "isCorrect": true
        },
        {
          "text": "Chuyển trước một nửa → gọi lại → chuyển nốt.",
          "isCorrect": false
        },
        {
          "text": "Gọi lại qua tài khoản vừa gọi → hỏi tên → chuyển tiền.",
          "isCorrect": false
        },
        {
          "text": "Hỏi số tài khoản → kiểm tên chủ tài khoản → chuyển tiền.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-34",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Gemini có thể giúp gì khi kiểm một tấm ảnh nghi do AI tạo?",
      "options": [
        {
          "text": "Phát hiện được mọi ảnh, video giả.",
          "isCorrect": false
        },
        {
          "text": "Chỉ kiểm được ảnh có hình mờ SynthID, tức ảnh do công cụ AI của Google tạo.",
          "isCorrect": true
        },
        {
          "text": "Cho biết chính xác ai đã tạo ra ảnh.",
          "isCorrect": false
        },
        {
          "text": "Xóa hình mờ khỏi ảnh.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-35",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Một người gọi điện xưng là nhân viên ngân hàng, nhờ đọc giúp mã OTP vừa gửi về máy. Nên làm gì?",
      "options": [
        {
          "text": "Đọc mã vì người gọi biết tên mình.",
          "isCorrect": false
        },
        {
          "text": "Đọc mã nếu người gọi nói đúng số tài khoản.",
          "isCorrect": false
        },
        {
          "text": "Nhắn mã qua Zalo thay vì đọc.",
          "isCorrect": false
        },
        {
          "text": "Không đọc mã OTP cho bất kỳ ai; tự gọi tổng đài in sau thẻ để kiểm.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-36",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Bản nháp do AI soạn dẫn “Luật Bảo vệ bí mật nhà nước số 29/2018/QH14”. Nên làm gì?",
      "options": [
        {
          "text": "Tra trên cổng văn bản pháp luật để kiểm hiệu lực; luật này đã được thay thế bởi Luật số 117/2025/QH15.",
          "isCorrect": true
        },
        {
          "text": "Dùng luôn vì số hiệu nghe rất cụ thể.",
          "isCorrect": false
        },
        {
          "text": "Hỏi lại AI “có chắc không” rồi dùng.",
          "isCorrect": false
        },
        {
          "text": "Xóa phần căn cứ cho gọn.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-37",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Luật Trí tuệ nhân tạo có số hiệu nào?",
      "options": [
        {
          "text": "91/2025/QH15.",
          "isCorrect": false
        },
        {
          "text": "134/2025/QH15.",
          "isCorrect": true
        },
        {
          "text": "116/2025/QH15.",
          "isCorrect": false
        },
        {
          "text": "117/2025/QH15.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-38",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 có hiệu lực từ ngày nào?",
      "options": [
        {
          "text": "01/01/2026.",
          "isCorrect": true
        },
        {
          "text": "01/3/2026.",
          "isCorrect": false
        },
        {
          "text": "01/7/2026.",
          "isCorrect": false
        },
        {
          "text": "19/8/2026.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-39",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Với tài liệu có đóng dấu độ mật, cách làm đúng là gì?",
      "options": [
        {
          "text": "Được đưa lên AI nếu xóa cuộc trò chuyện ngay sau đó.",
          "isCorrect": false
        },
        {
          "text": "Được chụp ảnh gửi AI nếu che số hiệu văn bản.",
          "isCorrect": false
        },
        {
          "text": "Tuyệt đối không đưa lên dịch vụ AI công cộng, kể cả chụp ảnh hay ghi âm.",
          "isCorrect": true
        },
        {
          "text": "Được dán từng đoạn ngắn.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-40",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Theo Luật An ninh mạng số 116/2025/QH15, khi trẻ em dùng mạng xã hội thì tài khoản được đăng ký thế nào?",
      "options": [
        {
          "text": "Trẻ tự đăng ký bằng thông tin của mình.",
          "isCorrect": false
        },
        {
          "text": "Giáo viên chủ nhiệm đăng ký thay.",
          "isCorrect": false
        },
        {
          "text": "Không có quy định.",
          "isCorrect": false
        },
        {
          "text": "Cha, mẹ hoặc người giám hộ đăng ký bằng thông tin của mình và theo dõi trẻ.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-41",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Văn bản nào quy định thể thức và kỹ thuật trình bày văn bản hành chính?",
      "options": [
        {
          "text": "Nghị định 356/2025/NĐ-CP.",
          "isCorrect": false
        },
        {
          "text": "Nghị định 142/2026/NĐ-CP.",
          "isCorrect": false
        },
        {
          "text": "Nghị định 30/2020/NĐ-CP.",
          "isCorrect": true
        },
        {
          "text": "Nghị định 330/2026/NĐ-CP.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-42",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Thầy giáo nhờ AI tạo hình một đồng nghiệp đang “múa vui” để đùa trong nhóm Zalo. Nhận định nào đúng?",
      "options": [
        {
          "text": "Được, vì chỉ là đùa trong nhóm kín.",
          "isCorrect": false
        },
        {
          "text": "Được, nếu ghi “ảnh do AI tạo”.",
          "isCorrect": false
        },
        {
          "text": "Được, nếu xóa sau một ngày.",
          "isCorrect": false
        },
        {
          "text": "Sai: dùng AI tạo hình giả người thật, ảnh hưởng quyền và lợi ích hợp pháp của người khác.",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "AI-43",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Kế hoạch áp dụng 3 dòng gồm những gì?",
      "options": [
        {
          "text": "Mục tiêu – Ngân sách – Người duyệt.",
          "isCorrect": false
        },
        {
          "text": "Việc – Ngày làm – Ứng dụng và câu lệnh.",
          "isCorrect": true
        },
        {
          "text": "Tên – Chức vụ – Đơn vị.",
          "isCorrect": false
        },
        {
          "text": "Ưu điểm – Nhược điểm – Kết luận.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-44",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Trong bảng theo dõi 30 ngày, cột “Thời gian với AI” cần tính thế nào?",
      "options": [
        {
          "text": "Chỉ tính thời gian AI trả lời.",
          "isCorrect": false
        },
        {
          "text": "Chỉ tính thời gian gõ câu lệnh.",
          "isCorrect": false
        },
        {
          "text": "Tính cả thời gian kiểm chứng và sửa.",
          "isCorrect": true
        },
        {
          "text": "Không cần ghi, chỉ ghi việc đã làm.",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "AI-45",
      "topicCode": "AI",
      "topic": "Ứng dụng AI cơ bản",
      "question": "Nhận định nào đúng về “đầu mối AI” của đơn vị?",
      "options": [
        {
          "text": "Không cần là chuyên gia tin học; cần dùng thành thạo các bài trong tài liệu và nắm vững quy tắc an toàn.",
          "isCorrect": true
        },
        {
          "text": "Phải có bằng kỹ sư công nghệ thông tin.",
          "isCorrect": false
        },
        {
          "text": "Được đăng nhập tài khoản Google của mình trên máy đồng nghiệp để làm hộ.",
          "isCorrect": false
        },
        {
          "text": "Chịu trách nhiệm thay đồng nghiệp về các văn bản họ soạn bằng AI.",
          "isCorrect": false
        }
      ]
    }
  ],
  "attt": [
    {
      "id": "ATTT-01",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Tình huống nào sau đây cho thấy tính \"Sẵn sàng\" (SẴN) của thông tin bị vi phạm?",
      "options": [
        {
          "text": "Danh sách hộ nghèo bị đăng lên nhóm Zalo chung của khu phố",
          "isCorrect": false
        },
        {
          "text": "Máy tính bị mã độc khóa hết file, dân đến làm khai sinh mà không tra cứu được",
          "isCorrect": true
        },
        {
          "text": "File danh sách trợ cấp bị sửa lén tên người nhận",
          "isCorrect": false
        },
        {
          "text": "Cán bộ khóa tủ hồ sơ trước khi ra về",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-02",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Chị Lan gửi danh sách hộ nghèo kèm số CCCD cho một tài khoản Zalo giả danh Chủ tịch phường. Tính chất nào của thông tin bị vi phạm trực tiếp?",
      "options": [
        {
          "text": "Không tính chất nào, vì chị Lan chỉ gửi một bản sao",
          "isCorrect": false
        },
        {
          "text": "Toàn vẹn (ĐÚNG), vì danh sách đã bị sửa sai nội dung",
          "isCorrect": false
        },
        {
          "text": "Sẵn sàng (SẴN), vì phường không còn mở được danh sách",
          "isCorrect": false
        },
        {
          "text": "Bí mật (KÍN), vì dữ liệu đã rơi vào tay người không có trách nhiệm",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-03",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Một người sửa file Excel, đổi tên người nhận trợ cấp khiến tiền về nhầm người. Tính chất nào bị vi phạm?",
      "options": [
        {
          "text": "Bí mật (KÍN)",
          "isCorrect": false
        },
        {
          "text": "Sẵn sàng (SẴN)",
          "isCorrect": false
        },
        {
          "text": "Toàn vẹn (ĐÚNG)",
          "isCorrect": true
        },
        {
          "text": "Không vi phạm tính chất nào",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-04",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Thông tin nào sau đây là dữ liệu nhạy cảm?",
      "options": [
        {
          "text": "Lịch họp tổ dân phố tối thứ Bảy",
          "isCorrect": false
        },
        {
          "text": "Thông báo cắt điện khu vực",
          "isCorrect": false
        },
        {
          "text": "Thông báo lịch tiêm chủng chung",
          "isCorrect": false
        },
        {
          "text": "Tình trạng bệnh tật của một người dân",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-05",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Theo nội dung tập huấn, \"dữ liệu cá nhân\" là gì?",
      "options": [
        {
          "text": "Chỉ những giấy tờ có đóng dấu của cơ quan nhà nước",
          "isCorrect": false
        },
        {
          "text": "Những thông tin người dân tự đăng lên mạng xã hội",
          "isCorrect": false
        },
        {
          "text": "Chỉ thông tin về bệnh tật, tiền án và tôn giáo",
          "isCorrect": false
        },
        {
          "text": "Bất cứ thông tin nào giúp nhận ra một người cụ thể, như họ tên, ảnh CCCD, số điện thoại, địa chỉ",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-06",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Luật An ninh mạng 2025 có số hiệu và ngày hiệu lực nào?",
      "options": [
        {
          "text": "Số 91/2025/QH15, hiệu lực từ 01/01/2026",
          "isCorrect": false
        },
        {
          "text": "Số 116/2025/QH15, hiệu lực từ 01/7/2026",
          "isCorrect": true
        },
        {
          "text": "Số 330/2026/NĐ-CP, hiệu lực từ 19/8/2026",
          "isCorrect": false
        },
        {
          "text": "Số 116/2025/QH15, hiệu lực từ 01/01/2025",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-07",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Nghị định 330/2026/NĐ-CP quy định về nội dung gì?",
      "options": [
        {
          "text": "Tiêu chuẩn bình xét hộ nghèo, cận nghèo",
          "isCorrect": false
        },
        {
          "text": "Thủ tục cấp căn cước công dân cho người dân",
          "isCorrect": false
        },
        {
          "text": "Xử phạt vi phạm hành chính về an ninh mạng và bảo vệ dữ liệu cá nhân",
          "isCorrect": true
        },
        {
          "text": "Quy chế hoạt động của nhóm Zalo khu phố",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-08",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Ông Ba gửi ảnh CCCD cho cán bộ khu phố để làm hồ sơ. Cán bộ có được đăng ảnh này vào nhóm Zalo khu phố để nhờ mọi người kiểm tra giúp không?",
      "options": [
        {
          "text": "Được, vì ông Ba đã đồng ý gửi ảnh cho cán bộ",
          "isCorrect": false
        },
        {
          "text": "Được, nếu nhóm Zalo chỉ có người trong khu phố",
          "isCorrect": false
        },
        {
          "text": "Không, vì đây là dữ liệu cá nhân chỉ người có trách nhiệm mới được xem",
          "isCorrect": true
        },
        {
          "text": "Được, nếu xóa ảnh sau khi kiểm tra xong",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-09",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Hình ảnh \"tủ hồ sơ có khóa\" dùng để nhớ tính chất nào của an toàn thông tin?",
      "options": [
        {
          "text": "Bí mật (KÍN)",
          "isCorrect": true
        },
        {
          "text": "Toàn vẹn (ĐÚNG)",
          "isCorrect": false
        },
        {
          "text": "Sẵn sàng (SẴN)",
          "isCorrect": false
        },
        {
          "text": "Minh bạch (CÔNG KHAI)",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-10",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Vì sao làm lộ một file Excel danh sách của khu phố nghiêm trọng hơn nhiều so với làm lộ một tờ giấy của một hộ dân?",
      "options": [
        {
          "text": "Vì file Excel khó xóa hơn tờ giấy",
          "isCorrect": false
        },
        {
          "text": "Vì file đó chứa dữ liệu của hàng trăm gia đình cùng lúc và có thể bị sao chép, lan truyền rất nhanh",
          "isCorrect": true
        },
        {
          "text": "Vì file Excel luôn có mật khẩu bảo vệ",
          "isCorrect": false
        },
        {
          "text": "Vì tờ giấy không chứa dữ liệu cá nhân",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-11",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Ngoài tủ hồ sơ ở trụ sở, dữ liệu của dân thường còn nằm ở đâu trong tay cán bộ?",
      "options": [
        {
          "text": "Trong điện thoại (ảnh chụp, tin nhắn Zalo), máy tính, USB và trên bàn làm việc",
          "isCorrect": true
        },
        {
          "text": "Chỉ trên máy chủ của Ủy ban nhân dân tỉnh",
          "isCorrect": false
        },
        {
          "text": "Không ở đâu khác, vì mọi hồ sơ đều được cất trong tủ",
          "isCorrect": false
        },
        {
          "text": "Chỉ trong sổ sách viết tay",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-12",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Anh/chị nhận qua Zalo một file tên \"Cong-van-moi.apk\" kèm lời nhắn \"tải về đọc gấp\". Nhận định nào đúng?",
      "options": [
        {
          "text": "Đây là công văn điện tử định dạng mới, cần tải ngay",
          "isCorrect": false
        },
        {
          "text": "Có thể mở nếu người gửi có ảnh đại diện của lãnh đạo",
          "isCorrect": false
        },
        {
          "text": "Đây là file cài ứng dụng Android; công văn thật không bao giờ là file .apk, không được mở",
          "isCorrect": true
        },
        {
          "text": "Có thể mở nếu điện thoại đã cài phần mềm diệt virus",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-13",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Nhận tin nhắn Zalo đáng ngờ từ tài khoản mang tên lãnh đạo, vì sao nhắn lại \"Có phải anh không?\" vào chính tài khoản đó không xác minh được gì?",
      "options": [
        {
          "text": "Vì người trả lời vẫn là kẻ gian, họ sẽ nhắn \"Đúng anh đây\"",
          "isCorrect": true
        },
        {
          "text": "Vì Zalo không cho phép nhắn lại tài khoản lạ",
          "isCorrect": false
        },
        {
          "text": "Vì lãnh đạo thật thường không đọc tin nhắn Zalo",
          "isCorrect": false
        },
        {
          "text": "Vì tin nhắn trả lời luôn đến chậm",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-14",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Một người gọi điện tự xưng công an tỉnh, đề nghị cán bộ khu phố đọc danh sách tạm trú trên địa bàn \"để xác minh gấp\". Cách xử lý nào đúng?",
      "options": [
        {
          "text": "Đọc ngay vì công an có thẩm quyền",
          "isCorrect": false
        },
        {
          "text": "Gửi danh sách qua Zalo cho số điện thoại đó để nhanh hơn",
          "isCorrect": false
        },
        {
          "text": "Không cung cấp qua điện thoại, đề nghị làm việc qua kênh chính thức và báo lãnh đạo",
          "isCorrect": true
        },
        {
          "text": "Chỉ đọc họ tên, không đọc số CCCD",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-15",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Vì sao mang USB ra tiệm photo in rồi cắm lại vào máy cơ quan là nguy hiểm?",
      "options": [
        {
          "text": "Vì máy cơ quan không đọc được USB đã cắm ở nơi khác",
          "isCorrect": false
        },
        {
          "text": "Vì tiệm photo sẽ giữ lại USB",
          "isCorrect": false
        },
        {
          "text": "Vì USB sẽ bị hỏng sau khi in",
          "isCorrect": false
        },
        {
          "text": "Vì máy ở tiệm photo dùng chung cho nhiều người, USB dễ nhiễm mã độc rồi lây sang máy cơ quan",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-16",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Mã độc tống tiền (Ransomware) gây ra điều gì?",
      "options": [
        {
          "text": "Làm máy tính chạy nhanh hơn để quảng cáo",
          "isCorrect": false
        },
        {
          "text": "Tự động gửi thư rác cho danh bạ",
          "isCorrect": false
        },
        {
          "text": "Chỉ làm đổi hình nền máy tính",
          "isCorrect": false
        },
        {
          "text": "Mã hóa (khóa) toàn bộ file trên máy rồi đòi tiền chuộc",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-17",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Biện pháp nào giúp bộ phận một cửa không bị mất trắng dữ liệu khi máy tính bị mã độc tống tiền?",
      "options": [
        {
          "text": "Trả tiền chuộc ngay khi có thông báo",
          "isCorrect": false
        },
        {
          "text": "Có bản sao lưu dữ liệu ở nơi khác, tách khỏi máy tính đang dùng",
          "isCorrect": true
        },
        {
          "text": "Đặt mật khẩu màn hình khóa dài hơn",
          "isCorrect": false
        },
        {
          "text": "Tắt màn hình máy tính khi không dùng",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-18",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Một cán bộ đăng ảnh check-in tại phòng làm việc lên Facebook công khai. Rủi ro lớn nhất là gì?",
      "options": [
        {
          "text": "Ảnh làm Facebook chạy chậm",
          "isCorrect": false
        },
        {
          "text": "Ảnh làm tốn dung lượng điện thoại",
          "isCorrect": false
        },
        {
          "text": "Ảnh có thể bị nhiều người bấm thích",
          "isCorrect": false
        },
        {
          "text": "Ảnh có thể lộ văn bản, danh sách của dân ở phía sau, phóng to là đọc được",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-19",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Đặc điểm nào sau đây KHÔNG phải là dấu hiệu thường gặp của tin nhắn lừa đảo?",
      "options": [
        {
          "text": "Gửi qua kênh công việc chính thức của phường, có văn bản kèm theo",
          "isCorrect": true
        },
        {
          "text": "Dặn \"anh đang họp, đừng gọi\", \"đừng báo ai\"",
          "isCorrect": false
        },
        {
          "text": "Đòi chuyển tiền, gửi mã OTP hoặc gửi danh sách",
          "isCorrect": false
        },
        {
          "text": "Hối thúc phải làm ngay, \"tài khoản sắp bị khóa\"",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-20",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Cán bộ lỡ gửi danh sách hộ nghèo vào nhóm Zalo của dân khu phố và đã bấm thu hồi tin nhắn. Như vậy đã đủ chưa?",
      "options": [
        {
          "text": "Chưa, vì người khác có thể đã lưu hoặc chuyển tiếp; cần đề nghị nhóm xóa và báo lãnh đạo ngay",
          "isCorrect": true
        },
        {
          "text": "Đủ, nếu thu hồi trong vòng 1 giờ",
          "isCorrect": false
        },
        {
          "text": "Đủ, vì thu hồi là tin nhắn biến mất hoàn toàn",
          "isCorrect": false
        },
        {
          "text": "Chưa, cần rời khỏi nhóm Zalo để không ai hỏi nữa",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-21",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Cả phòng dùng chung một tài khoản và mật khẩu dán ngay trên màn hình. Hậu quả nào dễ xảy ra nhất?",
      "options": [
        {
          "text": "Máy tính sẽ tự khóa sau 5 phút",
          "isCorrect": false
        },
        {
          "text": "Ai vào phòng cũng đăng nhập được, và khi file bị sửa sai thì không biết ai đã sửa",
          "isCorrect": true
        },
        {
          "text": "Mật khẩu sẽ tự đổi mỗi tuần",
          "isCorrect": false
        },
        {
          "text": "Không có hậu quả gì vì chỉ người trong phòng nhìn thấy",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-22",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Anh/chị nhận cuộc gọi có giọng nói giống hệt lãnh đạo, nhờ chuyển gấp một khoản tiền. Kết luận nào đúng?",
      "options": [
        {
          "text": "Giọng giống hệt nên chắc chắn là lãnh đạo, có thể chuyển",
          "isCorrect": false
        },
        {
          "text": "Giọng nói có thể bị làm giả bằng AI (deepfake), vẫn phải xác minh qua kênh khác trước khi làm",
          "isCorrect": true
        },
        {
          "text": "Chỉ cần hỏi lại tên lãnh đạo là đủ xác minh",
          "isCorrect": false
        },
        {
          "text": "Chuyển một nửa trước, phần còn lại chờ xác minh sau",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-23",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Anh Tư là trưởng khu phố, cần gửi danh sách hộ nghèo (có số CCCD) cho phường. Cách nào đúng?",
      "options": [
        {
          "text": "Gửi vào nhóm Zalo khu phố cho tiện mọi người cùng xem",
          "isCorrect": false
        },
        {
          "text": "Gửi qua Zalo cho bất kỳ ai ở phường",
          "isCorrect": false
        },
        {
          "text": "Đăng lên Facebook cá nhân để công khai minh bạch",
          "isCorrect": false
        },
        {
          "text": "Gửi qua kênh công việc chính thức của phường hoặc nộp trực tiếp cho cán bộ phụ trách",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-24",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "\"Toàn vẹn\" (ĐÚNG) trong an toàn thông tin nghĩa là gì?",
      "options": [
        {
          "text": "Thông tin luôn được giữ bí mật tuyệt đối",
          "isCorrect": false
        },
        {
          "text": "Thông tin không bị sửa sai hoặc sửa lén",
          "isCorrect": true
        },
        {
          "text": "Thông tin lúc nào cũng mở ra dùng được",
          "isCorrect": false
        },
        {
          "text": "Thông tin được in ra giấy đầy đủ",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-25",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Chị Hoa nhận tin nhắn Zalo từ tài khoản có ảnh và tên giống hệt Chủ tịch phường, nhờ chuyển gấp 5 triệu đồng \"ứng trước, chiều anh gửi lại\". Chị nên làm gì?",
      "options": [
        {
          "text": "Gọi điện trực tiếp vào số máy quen của lãnh đạo để xác minh",
          "isCorrect": true
        },
        {
          "text": "Nhắn lại hỏi \"Có phải anh không?\" rồi chuyển",
          "isCorrect": false
        },
        {
          "text": "Chuyển ngay vì là lãnh đạo nhờ",
          "isCorrect": false
        },
        {
          "text": "Chuyển một nửa trước cho chắc",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-26",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Mật khẩu nào an toàn nhất?",
      "options": [
        {
          "text": "TamHiep@KhuPho5-2026!",
          "isCorrect": true
        },
        {
          "text": "Ngày sinh của mình, ví dụ 15081985",
          "isCorrect": false
        },
        {
          "text": "123456",
          "isCorrect": false
        },
        {
          "text": "matkhau",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-27",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Khi rời bàn đi họp, cách nhanh nhất để khóa máy tính Windows là gì?",
      "options": [
        {
          "text": "Tắt màn hình",
          "isCorrect": false
        },
        {
          "text": "Để nguyên, đi một lát rồi về",
          "isCorrect": false
        },
        {
          "text": "Úp bàn phím xuống",
          "isCorrect": false
        },
        {
          "text": "Nhấn phím Windows + L",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-28",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Nhận được tin nhắn \"Tài khoản VNeID của bạn sắp bị khóa, bấm vào link vneid-capnhat.com để cập nhật\". Đây là gì?",
      "options": [
        {
          "text": "Thông báo chính thức, cần làm ngay",
          "isCorrect": false
        },
        {
          "text": "Tin quảng cáo vô hại",
          "isCorrect": false
        },
        {
          "text": "Thông báo của công an phường",
          "isCorrect": false
        },
        {
          "text": "Tin nhắn lừa đảo, không bấm vào link",
          "isCorrect": true
        }
      ]
    },
    {
      "id": "ATTT-29",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Thông tin nào sau đây được phép đăng vào nhóm Zalo chung của khu phố?",
      "options": [
        {
          "text": "Ảnh CCCD của người dân đến làm hồ sơ",
          "isCorrect": false
        },
        {
          "text": "Danh sách người đang điều trị bệnh",
          "isCorrect": false
        },
        {
          "text": "Thông báo lịch họp tổ dân phố",
          "isCorrect": true
        },
        {
          "text": "Danh sách hộ nghèo kèm số điện thoại",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-30",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Lỡ bấm vào link lạ và máy tính có dấu hiệu bất thường, việc làm đúng theo thứ tự là gì?",
      "options": [
        {
          "text": "Báo – Dừng – Ngắt",
          "isCorrect": false
        },
        {
          "text": "Dừng – Ngắt – Báo",
          "isCorrect": true
        },
        {
          "text": "Tắt máy rồi giấu luôn, không báo ai",
          "isCorrect": false
        },
        {
          "text": "Tiếp tục làm việc bình thường",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-31",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Vì sao không nên dùng wifi miễn phí ở quán cà phê để làm việc với hồ sơ của cơ quan?",
      "options": [
        {
          "text": "Vì kẻ gian có thể theo dõi, đánh cắp thông tin truyền qua mạng",
          "isCorrect": true
        },
        {
          "text": "Vì wifi quán thường chậm",
          "isCorrect": false
        },
        {
          "text": "Vì tốn pin điện thoại",
          "isCorrect": false
        },
        {
          "text": "Vì quán không cho phép",
          "isCorrect": false
        }
      ]
    },
    {
      "id": "ATTT-32",
      "topicCode": "ATTT",
      "topic": "An toàn thông tin",
      "question": "Luật Bảo vệ dữ liệu cá nhân 2025 có hiệu lực từ ngày nào?",
      "options": [
        {
          "text": "01/01/2025",
          "isCorrect": false
        },
        {
          "text": "01/7/2025",
          "isCorrect": false
        },
        {
          "text": "01/01/2026",
          "isCorrect": true
        },
        {
          "text": "01/01/2027",
          "isCorrect": false
        }
      ]
    }
  ]
};
