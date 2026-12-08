/**
 * Nhận câu trả lời của người học và trả số liệu cho slide.
 * Dán toàn bộ tệp này vào Tiện ích mở rộng → Apps Script của Google Sheet,
 * rồi Triển khai → Lần triển khai mới → Ứng dụng web (xem HUONG-DAN.md).
 *
 * Trang tính "TraLoi": mỗi dòng là một câu trả lời.
 * Menu "Tập huấn AI" → "Tạo bảng tổng hợp": tạo trang "TongHop" theo buổi và câu hỏi.
 */

// Bảng đáp án do truc-tuyen/chuan-bi.py ghi tự động. Không sửa tay.
// <DAP-AN>
const DAP_AN = {"q01": "B", "q02": "B", "q03": "C", "q04": "B", "q05": "B", "q06": "B", "q07": "B", "q08": "C", "q09": "A", "q10": "A", "q11": "B", "q12": "A", "qk1": "A", "qk2": "C", "qk3": "A", "qk4": "B", "qk5": "C"};
// </DAP-AN>

const SHEET = 'TraLoi';
const HEADER = ['Thời điểm', 'Buổi', 'Câu', 'Chọn', 'Đúng', 'Thiết bị', 'Mã học viên'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
  }
  return sh;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Chuỗi ngắn, an toàn: bỏ ký tự lạ, chặn công thức (=, +, -, @ ở đầu)
function clean_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

/** Người học gửi: {s, dev, ma, items:[{q, k}]} */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, err: 'json' }); }
  const items = Array.isArray(d.items) ? d.items.slice(0, 20) : [];
  const s = clean_(d.s, 40), dev = clean_(d.dev, 40), ma = clean_(d.ma, 30);
  const rows = [], res = {};
  items.forEach(it => {
    const q = String(it.q || ''), k = String(it.k || '');
    if (!(q in DAP_AN) || !/^[A-D]$/.test(k)) return;
    const ok = k === DAP_AN[q];
    rows.push([new Date(), s, q, k, ok ? 1 : 0, dev, ma]);
    res[q] = { ok: ok, ans: DAP_AN[q] };
  });
  if (!rows.length) return out_({ ok: false, err: 'empty' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_(), r0 = sh.getLastRow() + 1;
    // Giữ dạng chữ cho Buổi, Câu, Chọn, Thiết bị, Mã học viên (tránh Sheets tự đổi "2026-12-08" thành ngày, "007" thành 7)
    sh.getRange(r0, 2, rows.length, 3).setNumberFormat('@');
    sh.getRange(r0, 6, rows.length, 2).setNumberFormat('@');
    sh.getRange(r0, 1, rows.length, rows[0].length).setValues(rows);
  } finally { lock.releaseLock(); }
  // Chỉ bộ tổng kết mới trả đáp án về điện thoại (câu hỏi nhanh: đáp án công bố trên màn hình)
  return out_({ ok: true, res: d.bo === 'tk' ? res : {} });
}

/** Slide hỏi: ?action=counts&s=...&q=q01,q02 → {q01:{A:3,B:10,C:1,n:14,ok:10}} */
function doGet(e) {
  const p = e.parameter || {};
  if (p.action !== 'counts') return out_({ ok: true, msg: 'Máy chủ tập huấn AI đang chạy.' });
  const s = String(p.s || ''), want = String(p.q || '').split(',').filter(Boolean);
  const sh = sheet_(), n = sh.getLastRow();
  const result = {};
  want.forEach(q => result[q] = { A: 0, B: 0, C: 0, D: 0, n: 0, ok: 0 });
  if (n < 2) return out_(result);
  const data = sh.getRange(2, 1, n - 1, 6).getValues();
  const last = {}; // mỗi thiết bị chỉ tính lần gửi cuối cho mỗi câu
  data.forEach(r => {
    if (String(r[1]) !== s || !(r[2] in result)) return;
    last[r[2] + '|' + r[5]] = r;
  });
  Object.keys(last).forEach(key => {
    const r = last[key], c = result[r[2]];
    c[r[3]] = (c[r[3]] || 0) + 1; c.n++; if (r[4] == 1) c.ok++;
  });
  return out_(result);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Tập huấn AI')
    .addItem('Tạo bảng tổng hợp', 'taoTongHop')
    .addToUi();
}

/** Trang "TongHop": mỗi buổi × câu hỏi một dòng (mỗi thiết bị tính lần gửi cuối). */
function taoTongHop() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), sh = sheet_(), n = sh.getLastRow();
  const data = n < 2 ? [] : sh.getRange(2, 1, n - 1, 7).getValues();
  const last = {};
  data.forEach(r => { last[r[1] + '|' + r[2] + '|' + r[5]] = r; });
  const agg = {};
  Object.keys(last).forEach(k => {
    const r = last[k], id = r[1] + '|' + r[2];
    const a = agg[id] || (agg[id] = { s: r[1], q: r[2], A: 0, B: 0, C: 0, n: 0, ok: 0 });
    a[r[3]] = (a[r[3]] || 0) + 1; a.n++; if (r[4] == 1) a.ok++;
  });
  const rows = Object.keys(agg).sort().map(id => {
    const a = agg[id];
    return [a.s, a.q, DAP_AN[a.q] || '', a.A, a.B, a.C, a.n, a.ok, a.n ? a.ok / a.n : '', a.n && a.ok / a.n < 2 / 3 ? 'Dưới 2/3' : ''];
  });
  let t = ss.getSheetByName('TongHop');
  if (t) t.clear(); else t = ss.insertSheet('TongHop');
  const head = ['Buổi', 'Câu', 'Đáp án', 'Chọn A', 'Chọn B', 'Chọn C', 'Số trả lời', 'Số đúng', 'Tỷ lệ đúng', 'Ghi chú'];
  t.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  if (rows.length) {
    t.getRange(2, 1, rows.length, head.length).setValues(rows);
    t.getRange(2, 9, rows.length, 1).setNumberFormat('0%');
  }
  t.setFrozenRows(1);
  t.autoResizeColumns(1, head.length);
}
