#!/usr/bin/env python3
"""Bốc ngẫu nhiên 30 câu hỏi trắc nghiệm từ 2 file Aiken và sinh mã Google Apps Script
để tự động tạo Google Form đánh giá cuối khóa học.

Cách chạy lại khi muốn bốc bộ 30 câu mới:
    python quiz/tao-de-ngau-nhien.py
    python quiz/tao-de-ngau-nhien.py --so-ai 18 --so-attt 12
    python quiz/tao-de-ngau-nhien.py --seed 2026
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import random
import re
import sys
from pathlib import Path

QUIZ_DIR = Path(__file__).resolve().parent
REPO_ROOT = QUIZ_DIR.parent

FILE_AI = QUIZ_DIR / "tong-hop-45-cau-quiz-aiken.txt"
FILE_ATTT = QUIZ_DIR / "tong-hop-32-cau-quiz-aiken.txt"
FILE_CONFIG_JS = REPO_ROOT / "config.js"

OUT_GS = QUIZ_DIR / "tao-google-form.gs"
OUT_PREVIEW_MD = QUIZ_DIR / "de-30-cau-da-chon.md"

# Các cặp câu hỏi trùng nội dung giữa 2 ngân hàng -> không bốc đồng thời trong cùng 1 đề
CONFLICT_PAIRS = [
    ("AI-38", "ATTT-32"),  # Cùng hỏi ngày hiệu lực Luật Bảo vệ dữ liệu cá nhân 2025
]


def read_portal_config() -> dict[str, str]:
    """Đọc thông tin khóa học từ config.js ở thư mục gốc (nếu có)."""
    defaults = {
        "organizationName": "ỦY BAN NHÂN DÂN XÃ PHÚ LÂM",
        "trainingTitle": "Tập huấn cho cán bộ, công chức, viên chức địa bàn xã Phú Lâm",
        "unitShort": "Khoa CNTT – Trường Đại học Lạc Hồng",
        "speaker": "NGUYỄN MINH PHÚC",
    }
    if not FILE_CONFIG_JS.exists():
        return defaults
    src = FILE_CONFIG_JS.read_text(encoding="utf-8")
    for key in list(defaults.keys()):
        m = re.search(rf'{key}\s*:\s*"([^"]+)"', src)
        if m:
            defaults[key] = m.group(1).strip()
    return defaults


def parse_aiken(path: Path, topic_code: str, topic_label: str) -> list[dict]:
    """Đọc file câu hỏi định dạng Aiken và kiểm tra tính hợp lệ."""
    if not path.exists():
        sys.exit(f"Không tìm thấy tệp: {path}")

    raw = path.read_text(encoding="utf-8-sig").strip()
    blocks = re.split(r"\r?\n\s*\r?\n", raw)
    questions: list[dict] = []

    for idx, block in enumerate(blocks, start=1):
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        if not lines:
            continue

        question_text = lines[0]
        options_map: dict[str, str] = {}
        answer_key: str | None = None

        for line in lines[1:]:
            m_opt = re.match(r"^([A-D])\.\s*(.+)$", line)
            if m_opt:
                options_map[m_opt.group(1)] = m_opt.group(2).strip()
            elif line.upper().startswith("ANSWER:"):
                answer_key = line.split(":", 1)[1].strip().upper()
            else:
                sys.exit(f"Dòng không đúng chuẩn Aiken trong {path.name} (câu {idx}): {line}")

        if len(options_map) != 4 or answer_key not in options_map:
            sys.exit(
                f"Câu {idx} trong {path.name} thiếu phương án hoặc đáp án không hợp lệ: {lines}"
            )

        options = [
            {
                "key": key,
                "text": options_map[key],
                "isCorrect": key == answer_key,
            }
            for key in ("A", "B", "C", "D")
        ]

        questions.append(
            {
                "id": f"{topic_code}-{idx:02d}",
                "topicCode": topic_code,
                "topic": topic_label,
                "question": question_text,
                "options": options,
            }
        )

    return questions


def select_questions(
    ai_pool: list[dict],
    attt_pool: list[dict],
    num_ai: int,
    num_attt: int,
    rng: random.Random,
    shuffle_options: bool = True,
) -> list[dict]:
    """Bốc ngẫu nhiên num_ai câu AI và num_attt câu ATTT, tránh cặp câu trùng nội dung."""
    if num_ai > len(ai_pool):
        sys.exit(f"Yêu cầu {num_ai} câu AI nhưng ngân hàng chỉ có {len(ai_pool)} câu.")
    if num_attt > len(attt_pool):
        sys.exit(f"Yêu cầu {num_attt} câu ATTT nhưng ngân hàng chỉ có {len(attt_pool)} câu.")

    conflict_lookup: dict[str, set[str]] = {}
    for a, b in CONFLICT_PAIRS:
        conflict_lookup.setdefault(a, set()).add(b)
        conflict_lookup.setdefault(b, set()).add(a)

    picked_ai = rng.sample(ai_pool, num_ai)
    picked_ai_ids = {q["id"] for q in picked_ai}

    # Loại khỏi pool ATTT những câu trùng nội dung với các câu AI đã bốc
    blocked_attt_ids = set()
    for qid in picked_ai_ids:
        blocked_attt_ids.update(conflict_lookup.get(qid, set()))

    eligible_attt = [q for q in attt_pool if q["id"] not in blocked_attt_ids]
    if num_attt > len(eligible_attt):
        sys.exit("Không đủ câu ATTT hợp lệ sau khi loại câu trùng nội dung.")

    picked_attt = rng.sample(eligible_attt, num_attt)

    combined = picked_ai + picked_attt
    rng.shuffle(combined)

    result: list[dict] = []
    for q in combined:
        opts = [
            {"text": opt["text"], "isCorrect": opt["isCorrect"]}
            for opt in q["options"]
        ]
        if shuffle_options:
            rng.shuffle(opts)
        result.append(
            {
                "id": q["id"],
                "topicCode": q["topicCode"],
                "topic": q["topic"],
                "question": q["question"],
                "options": opts,
            }
        )
    return result


def compact_pool_for_gs(pool: list[dict]) -> list[dict]:
    """Chuẩn hóa dữ liệu ngân hàng câu hỏi để nhúng gọn vào Apps Script."""
    return [
        {
            "id": q["id"],
            "topicCode": q["topicCode"],
            "topic": q["topic"],
            "question": q["question"],
            "options": [
                {"text": opt["text"], "isCorrect": opt["isCorrect"]}
                for opt in q["options"]
            ],
        }
        for q in pool
    ]


def build_apps_script(
    selected: list[dict],
    ai_pool: list[dict],
    attt_pool: list[dict],
    num_ai: int,
    num_attt: int,
    seed_used: int,
    portal_cfg: dict[str, str],
) -> str:
    """Sinh nội dung tệp Google Apps Script hoàn chỉnh."""
    total = num_ai + num_attt
    now_str = dt.datetime.now().strftime("%Y-%m-%d %H:%M")

    tieu_de = f"Bài đánh giá cuối khóa – {portal_cfg['trainingTitle']}"
    mo_ta = (
        f"Đơn vị tổ chức: {portal_cfg['organizationName']}\\n"
        f"Đơn vị tập huấn: {portal_cfg['unitShort']}\\n\\n"
        f"Bài đánh giá gồm {total} câu hỏi trắc nghiệm ({num_ai} câu Ứng dụng AI cơ bản "
        f"+ {num_attt} câu An toàn thông tin), mỗi câu 1 điểm (tổng {total} điểm).\\n"
        f"Vui lòng điền đầy đủ thông tin học viên ở Trang 1, sau đó bấm Tiếp để làm bài."
    )

    selected_json = json.dumps(selected, ensure_ascii=False, indent=2)
    bank_json = json.dumps(
        {
            "ai": compact_pool_for_gs(ai_pool),
            "attt": compact_pool_for_gs(attt_pool),
        },
        ensure_ascii=False,
        indent=2,
    )
    conflicts_json = json.dumps(CONFLICT_PAIRS, ensure_ascii=False)

    return f"""/**
 * TỰ ĐỘNG TẠO GOOGLE FORM BÀI ĐÁNH GIÁ CUỐI KHÓA ({total} CÂU TRẮC NGHIỆM)
 * ------------------------------------------------------------------------
 * Sinh tự động bởi quiz/tao-de-ngau-nhien.py lúc {now_str} (seed: {seed_used})
 * Cơ cấu đề: {num_ai} câu Ứng dụng AI cơ bản + {num_attt} câu An toàn thông tin = {total} câu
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
 * MẸO: Nếu muốn bốc ngẫu nhiên một bộ {total} câu KHÁC cho đợt tập huấn sau ngay trên
 * Apps Script mà không cần chạy lại Python, hãy chọn hàm `taoGoogleFormBocMoiNgauNhien`
 * và bấm Chạy.
 */

const CONFIG = {{
  tieuDe: {json.dumps(tieu_de, ensure_ascii=False)},
  moTa: "{mo_ta}",
  diemMoiCau: 1,
  soCauAI: {num_ai},
  soCauATTT: {num_attt},
  // Trộn ngẫu nhiên thứ tự câu hỏi trên Google Form (Trang 1 chứa thông tin học viên
  // được tách riêng khỏi Trang 2 chứa {total} câu trắc nghiệm nên không bị trộn lẫn).
  tronThuTuCauHoi: true,
  // false: học viên làm ngay trên điện thoại không cần đăng nhập Google.
  // Đổi thành true nếu muốn bắt buộc đăng nhập Google và giới hạn 1 lần nộp/tài khoản.
  gioiHanMotLanNop: false,
  // Tự động tạo và liên kết một Google Sheet lưu câu trả lời + tab ThongTinForm.
  taoSheetKetQua: true,
  thongBaoSauKhiNop:
    "Cảm ơn anh/chị đã hoàn thành bài đánh giá cuối khóa tập huấn! " +
    "Hãy bấm nút 'Xem điểm số' bên dưới để kiểm tra kết quả và đáp án chi tiết."
}};

/**
 * HÀM MẶC ĐỊNH: Tạo Google Form từ đúng bộ {total} câu đã bốc ngẫu nhiên
 * (khớp 100% với tệp quiz/de-30-cau-da-chon.md).
 */
function taoGoogleForm() {{
  return xayDungForm_(DE_30_CAU_DA_CHON, "Đề {total} câu cố định (seed {seed_used})");
}}

/**
 * HÀM TÙY CHỌN: Bốc ngẫu nhiên mới {num_ai} câu AI + {num_attt} câu ATTT trực tiếp
 * từ toàn bộ ngân hàng {len(ai_pool) + len(attt_pool)} câu và tạo Google Form mới.
 */
function taoGoogleFormBocMoiNgauNhien() {{
  const danhSachMoi = bocNgauNhienTuNganHang_(CONFIG.soCauAI, CONFIG.soCauATTT);
  return xayDungForm_(danhSachMoi, "Đề {total} câu bốc ngẫu nhiên mới");
}}

/**
 * Dựng Google Form bài kiểm tra trắc nghiệm và liên kết Google Sheet.
 */
function xayDungForm_(danhSachCauHoi, ghiChuCheDo) {{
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

  danhSachCauHoi.forEach(function (q) {{
    const item = form.addMultipleChoiceItem();
    item.setTitle(q.question);
    item.setPoints(CONFIG.diemMoiCau);
    item.setRequired(true);

    const choices = q.options.map(function (opt) {{
      return item.createChoice(opt.text, opt.isCorrect === true);
    }});
    item.setChoices(choices);
  }});

  const editUrl = form.getEditUrl();
  const publishedUrl = form.getPublishedUrl();
  let shortUrl = publishedUrl;
  try {{
    shortUrl = form.shortenFormUrl(publishedUrl);
  }} catch (err) {{
    shortUrl = publishedUrl;
  }}

  let sheetUrl = "(Không tạo Google Sheet)";
  if (CONFIG.taoSheetKetQua) {{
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

    const qRows = danhSachCauHoi.map(function (q, idx) {{
      const dapAnDung = q.options.filter(function (o) {{ return o.isCorrect; }})[0];
      return [idx + 1, q.id, q.topic, q.question, dapAnDung ? dapAnDung.text : ""];
    }});
    infoSheet.getRange(startRow + 1, 1, qRows.length, header.length).setValues(qRows);
    infoSheet.autoResizeColumns(1, 3);
    infoSheet.setColumnWidth(4, 480);
    infoSheet.setColumnWidth(5, 360);
  }}

  const soAI = danhSachCauHoi.filter(function (q) {{ return q.topicCode === "AI"; }}).length;
  const soATTT = danhSachCauHoi.filter(function (q) {{ return q.topicCode === "ATTT"; }}).length;

  Logger.log("============================================================");
  Logger.log("ĐÃ TẠO GOOGLE FORM THÀNH CÔNG!");
  Logger.log("Cơ cấu đề      : " + soAI + " câu AI + " + soATTT + " câu ATTT = " + danhSachCauHoi.length + " câu (" + tongDiem + " điểm)");
  Logger.log("Link làm bài   : " + shortUrl);
  Logger.log("Link đầy đủ    : " + publishedUrl);
  Logger.log("Link chỉnh sửa : " + editUrl);
  Logger.log("Link Sheet KQ  : " + sheetUrl);
  Logger.log("============================================================");

  return {{
    shortUrl: shortUrl,
    publishedUrl: publishedUrl,
    editUrl: editUrl,
    sheetUrl: sheetUrl
  }};
}}

function xaoTronMang_(arr) {{
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {{
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }}
  return copy;
}}

function bocNgauNhienTuNganHang_(soAI, soATTT) {{
  const aiDaTron = xaoTronMang_(NGAN_HANG_CAU_HOI.ai);
  const chonAI = aiDaTron.slice(0, soAI);
  const idAIDaChon = {{}};
  chonAI.forEach(function (q) {{ idAIDaChon[q.id] = true; }});

  const biChan = {{}};
  CAP_CAU_TRUNG.forEach(function (pair) {{
    if (idAIDaChon[pair[0]]) biChan[pair[1]] = true;
    if (idAIDaChon[pair[1]]) biChan[pair[0]] = true;
  }});

  const atttHopLe = NGAN_HANG_CAU_HOI.attt.filter(function (q) {{
    return !biChan[q.id];
  }});
  const chonATTT = xaoTronMang_(atttHopLe).slice(0, soATTT);

  return xaoTronMang_(chonAI.concat(chonATTT)).map(function (q) {{
    return {{
      id: q.id,
      topicCode: q.topicCode,
      topic: q.topic,
      question: q.question,
      options: xaoTronMang_(q.options)
    }};
  }});
}}

// Các cặp câu trùng nội dung giữa 2 ngân hàng (không bốc cùng lúc)
const CAP_CAU_TRUNG = {conflicts_json};

// Bộ {total} câu đã được bốc ngẫu nhiên sẵn ({num_ai} AI + {num_attt} ATTT)
const DE_30_CAU_DA_CHON = {selected_json};

// Toàn bộ ngân hàng {len(ai_pool) + len(attt_pool)} câu ({len(ai_pool)} AI + {len(attt_pool)} ATTT)
const NGAN_HANG_CAU_HOI = {bank_json};
"""


def build_preview_markdown(
    selected: list[dict],
    num_ai: int,
    num_attt: int,
    seed_used: int,
    portal_cfg: dict[str, str],
) -> str:
    """Sinh bản xem trước Markdown của 30 câu đã bốc kèm bảng đáp án."""
    now_str = dt.datetime.now().strftime("%d/%m/%Y %H:%M")
    total = len(selected)
    lines = [
        f"# Đề đánh giá cuối khóa – {total} câu trắc nghiệm (đã bốc ngẫu nhiên)",
        "",
        f"- **Chương trình:** {portal_cfg['trainingTitle']}",
        f"- **Đơn vị tổ chức:** {portal_cfg['organizationName']}",
        f"- **Đơn vị tập huấn:** {portal_cfg['unitShort']}",
        f"- **Cơ cấu đề:** {num_ai} câu **Ứng dụng AI cơ bản** + {num_attt} câu **An toàn thông tin** = **{total} câu** (1 điểm/câu, tổng {total} điểm)",
        f"- **Thời điểm sinh đề:** {now_str} (`seed = {seed_used}`)",
        "- **Kiểm tra trùng lặp:** Đã loại trừ khả năng bốc trùng cặp câu cùng nội dung (`AI-38` & `ATTT-32`).",
        "",
        "---",
        "",
        "## Danh sách 30 câu hỏi đã chọn",
        "",
    ]

    letters = ["A", "B", "C", "D"]
    answer_rows: list[tuple[int, str, str, str, str]] = []

    for idx, q in enumerate(selected, start=1):
        lines.append(f"### Câu {idx} `[{q['id']} · {q['topic']}]`")
        lines.append(f"**{q['question']}**")
        lines.append("")
        correct_letter = ""
        correct_text = ""
        for opt_idx, opt in enumerate(q["options"]):
            letter = letters[opt_idx]
            if opt["isCorrect"]:
                correct_letter = letter
                correct_text = opt["text"]
                lines.append(f"- **{letter}. {opt['text']}** ✅")
            else:
                lines.append(f"- {letter}. {opt['text']}")
        lines.append("")
        answer_rows.append((idx, q["id"], q["topic"], correct_letter, correct_text))

    lines.extend(
        [
            "---",
            "",
            "## Bảng tổng hợp đáp án nhanh",
            "",
            "| STT | Mã nguồn | Chủ đề | Đáp án | Nội dung đáp án đúng |",
            "|---:|:---:|---|:---:|---|",
        ]
    )
    for idx, qid, topic, letter, text in answer_rows:
        safe_text = text.replace("|", "\\|")
        lines.append(f"| {idx} | `{qid}` | {topic} | **{letter}** | {safe_text} |")

    lines.append("")
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Bốc ngẫu nhiên câu hỏi từ 2 file Aiken và sinh mã Google Apps Script."
    )
    parser.add_argument("--so-ai", type=int, default=18, help="Số câu AI cơ bản (mặc định: 18)")
    parser.add_argument(
        "--so-attt", type=int, default=12, help="Số câu An toàn thông tin (mặc định: 12)"
    )
    parser.add_argument(
        "--seed",
        type=int,
        default=None,
        help="Hạt giống ngẫu nhiên (bỏ trống để bốc ngẫu nhiên mới mỗi lần chạy)",
    )
    parser.add_argument(
        "--khong-tron-dap-an",
        action="store_true",
        help="Giữ nguyên thứ tự phương án A/B/C/D gốc thay vì trộn ngẫu nhiên",
    )
    args = parser.parse_args()

    seed_used = args.seed if args.seed is not None else random.SystemRandom().randint(100000, 999999)
    rng = random.Random(seed_used)

    portal_cfg = read_portal_config()
    ai_pool = parse_aiken(FILE_AI, "AI", "Ứng dụng AI cơ bản")
    attt_pool = parse_aiken(FILE_ATTT, "ATTT", "An toàn thông tin")

    selected = select_questions(
        ai_pool=ai_pool,
        attt_pool=attt_pool,
        num_ai=args.so_ai,
        num_attt=args.so_attt,
        rng=rng,
        shuffle_options=not args.khong_tron_dap_an,
    )

    gs_content = build_apps_script(
        selected=selected,
        ai_pool=ai_pool,
        attt_pool=attt_pool,
        num_ai=args.so_ai,
        num_attt=args.so_attt,
        seed_used=seed_used,
        portal_cfg=portal_cfg,
    )
    OUT_GS.write_text(gs_content, encoding="utf-8")

    md_content = build_preview_markdown(
        selected=selected,
        num_ai=args.so_ai,
        num_attt=args.so_attt,
        seed_used=seed_used,
        portal_cfg=portal_cfg,
    )
    OUT_PREVIEW_MD.write_text(md_content, encoding="utf-8")

    ai_count = sum(1 for q in selected if q["topicCode"] == "AI")
    attt_count = sum(1 for q in selected if q["topicCode"] == "ATTT")
    print(f"Đã đọc ngân hàng: {len(ai_pool)} câu AI + {len(attt_pool)} câu ATTT = {len(ai_pool) + len(attt_pool)} câu")
    print(f"Đã bốc ngẫu nhiên (seed={seed_used}): {ai_count} câu AI + {attt_count} câu ATTT = {len(selected)} câu")
    print(f"Đã ghi Apps Script: {OUT_GS}")
    print(f"Đã ghi bản xem trước: {OUT_PREVIEW_MD}")


if __name__ == "__main__":
    main()
