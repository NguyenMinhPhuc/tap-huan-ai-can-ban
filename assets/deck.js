/* Slide bài giảng HTML – Ứng dụng AI cơ bản (tập huấn 5 giờ)
   Bộ điều khiển dùng chung: điều hướng, hiệu ứng xuất hiện dần, nhân vật SVG, hoạt cảnh,
   đồng hồ chặng, thanh lịch trình, nhật ký thời gian, hỏi đáp nhanh, bảng ghi nhận cuối buổi.
   Dữ liệu buổi học lưu trong localStorage của trình duyệt (không gửi đi đâu). */
(function () {
'use strict';

/* ============================================================ LỊCH TRÌNH 300 PHÚT (outline mục 2, 3) */
const SCHEDULE = [
  ['md-lt', 'Mở đầu', 'Khai mạc, màn khởi động', 'LT', 5],
  ['md-th', 'Mở đầu', 'Khảo sát, phiếu “Việc của tôi”, câu lệnh đầu tiên', 'TH', 10],
  ['p1-lt1', 'Phần 1', 'AI là gì; làm tốt – chưa tốt', 'LT', 7],
  ['p1-th1', 'Phần 1', 'Thực hành 1: hỏi bằng chữ và giọng nói', 'TH', 7],
  ['p1-lt2', 'Phần 1', 'Kiểm chứng; 5 thứ không đưa lên AI', 'LT', 8],
  ['p1-th2', 'Phần 1', 'Thực hành 2: chụp văn bản giấy', 'TH', 8],
  ['p2-lt1', 'Phần 2', 'Công thức 4 bước; hỏi tiếp', 'LT', 7],
  ['p2-th1', 'Phần 2', 'Thực hành 1: hai bài câu lệnh', 'TH', 15],
  ['p2-lt2', 'Phần 2', 'Hồ sơ cá nhân 5 dòng; Gem', 'LT', 8],
  ['p2-th2', 'Phần 2', 'Thực hành 2: hồ sơ, câu lệnh mẫu, Gem', 'TH', 20],
  ['gl1', 'Giải lao', 'Giải lao lần 1', 'GL', 15],
  ['p3-lt1', 'Phần 3', 'NotebookLM; nạp nguồn; trích dẫn', 'LT', 5],
  ['p3-th1', 'Phần 3', 'Thực hành 1: sổ tay, kiểm trích dẫn', 'TH', 12],
  ['p3-lt2', 'Phần 3', 'Studio; quy tắc trích dẫn', 'LT', 5],
  ['p3-th2', 'Phần 3', 'Thực hành 2: âm thanh, tóm tắt, sơ đồ', 'TH', 12],
  ['p3-lt3', 'Phần 3', 'So sánh tài liệu để chọn phương án', 'LT', 5],
  ['p3-th3', 'Phần 3', 'Thực hành 3: so sánh 3 tài liệu', 'TH', 16],
  ['p4-lt', 'Phần 4', 'Làm mẫu: bảng số và báo cáo', 'LT', 10],
  ['p4-th1', 'Phần 4', 'Bài 1: chụp bảng, dò số', 'TH', 10],
  ['p4-th2', 'Phần 4', 'Bài 2: tổng hợp, so sánh, nhận định', 'TH', 8],
  ['p4-th3', 'Phần 4', 'Bài 3: kiểm 3 con số', 'TH', 5],
  ['p4-th4', 'Phần 4', 'Bài 4: tin nhắn báo cáo', 'TH', 7],
  ['p4-th5', 'Phần 4', 'Chia sẻ, kiểm tra nhanh', 'TH', 5],
  ['gl2', 'Giải lao', 'Giải lao lần 2', 'GL', 15],
  ['p5-lt', 'Phần 5', 'Làm mẫu: giọng nói, ghi âm, hình ảnh', 'LT', 10],
  ['p5-th1', 'Phần 5', 'Bài 1: Gemini Live đóng vai', 'TH', 8],
  ['p5-th2', 'Phần 5', 'Bài 2: ghi âm thành biên bản nháp', 'TH', 12],
  ['p5-th3', 'Phần 5', 'Bài 3: hình minh họa hoặc trò chơi', 'TH', 10],
  ['p5-th4', 'Phần 5', 'Chia sẻ, kiểm tra nhanh', 'TH', 5],
  ['p6-lt', 'Phần 6', 'Giả giọng, video giả; 3 bước tự vệ', 'LT', 5],
  ['p6-th', 'Phần 6', 'Bắt lỗi theo nhóm; tin nhắn cảnh báo', 'TH', 10],
  ['kt-lt', 'Kết', '5 điều mang về; hỗ trợ sau tập huấn', 'LT', 5],
  ['kt-th', 'Kết', 'Kế hoạch 3 dòng; quiz; phiếu đánh giá', 'TH', 10]
].map(([id, part, name, k, m], i) => ({ id, part, name, k, m, i }));
let off = 0; SCHEDULE.forEach(s => { s.at = off; off += s.m; });
const TOTAL = off; // 300
const byId = Object.fromEntries(SCHEDULE.map(s => [s.id, s]));
const KLABEL = { LT: 'LÝ THUYẾT', TH: 'THỰC HÀNH', GL: 'GIẢI LAO' };

const FILES = [
  ['00-mo-dau.html', 'Mở đầu', 'Khai mạc, khởi động, “Việc của tôi”'],
  ['01-phan-1.html', 'Phần 1', 'AI là gì? Dùng đúng và an toàn'],
  ['02-phan-2.html', 'Phần 2', 'Ra lệnh cho AI, hồ sơ cá nhân và Gem'],
  ['03-phan-3.html', 'Phần 3', 'NotebookLM: trợ lý hiểu tài liệu của mình'],
  ['04-phan-4.html', 'Phần 4', 'Số liệu và báo cáo nhanh trên điện thoại'],
  ['05-phan-5.html', 'Phần 5', 'Giọng nói, ghi âm, camera và hình ảnh'],
  ['06-phan-6.html', 'Phần 6', 'Bắt lỗi AI và phòng lừa đảo'],
  ['07-ket-thuc.html', 'Kết', 'Kế hoạch áp dụng và tổng kết']
];

/* ============================================================ DỮ LIỆU BUỔI HỌC */
const KEY = 'aicb.session.v1';
/* Chế độ trực tuyến: cấu hình trong assets/config.js */
const CFG = window.AICB_CONFIG || {};
const ONLINE = !!(CFG.endpoint || '').trim();
const SESSION_ID = (() => { const d = new Date(), p = n => String(n).padStart(2, '0'); return (CFG.session || '').trim() || `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; })();
const fresh = () => ({ start: null, cur: null, run: null, paused: false, acc: {}, adj: {}, chimed: {}, quiz: {} });
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* bỏ qua */ } };
const now = () => Date.now();
const elapsed = id => (S.acc[id] || 0) + (S.cur === id && S.run ? now() - S.run : 0);
const planned = id => (byId[id].m + (S.adj[id] || 0)) * 60000;
function fmt(ms) {
  const neg = ms < 0; let s = Math.round(Math.abs(ms) / 1000);
  const m = Math.floor(s / 60); s %= 60;
  return (neg ? '+' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
function startStage(id) {
  const t = now();
  if (S.cur && S.run) S.acc[S.cur] = (S.acc[S.cur] || 0) + t - S.run;
  if (!S.start) S.start = t;
  S.cur = id; S.run = S.paused ? null : t; save(); tick();
}
function togglePause() {
  if (!S.start) { startStage(slideStage() || SCHEDULE[0].id); return; }
  const t = now();
  if (S.run) { S.acc[S.cur] = (S.acc[S.cur] || 0) + t - S.run; S.run = null; S.paused = true; }
  else { S.run = t; S.paused = false; }
  save(); tick();
}
function nextStage() { const n = SCHEDULE[(S.cur ? byId[S.cur].i : -1) + 1]; if (n) startStage(n.id); }
function adjust(d) {
  if (!S.cur) return;
  S.adj[S.cur] = Math.max(1 - byId[S.cur].m, (S.adj[S.cur] || 0) + d);
  S.chimed[S.cur] = []; save(); tick();
}
// chênh lệch so với lịch gốc 300 phút: các chặng đã qua (thực tế − kế hoạch) + phần vượt của chặng hiện tại
function delta() {
  if (!S.cur) return 0;
  const ci = byId[S.cur].i; let d = 0;
  SCHEDULE.forEach(s => { if (s.i < ci) d += (S.acc[s.id] || 0) - s.m * 60000; });
  return d + Math.max(0, elapsed(S.cur) - byId[S.cur].m * 60000);
}

/* ============================================================ CHUÔNG NHẸ */
let AC;
function chime(tag) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const tones = tag === 'e' ? [660, 880, 1100] : tag === 'c' ? [880, 660] : [660];
    tones.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + i * 0.25;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.18, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
      o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + 1);
    });
  } catch (e) { /* trình duyệt chặn âm thanh */ }
}

/* ============================================================ NHÂN VẬT SVG */
const CHARS = {
  lan:  { skin: '#F3C9A5', hair: '#2B1B14', style: 'long', shirt: '#E46F98', collar: '#fff', mood: 'smile', name: 'Cô Lan · GV mầm non' },
  hung: { skin: '#E8B892', hair: '#1E1E1E', style: 'short', shirt: '#F4F6F8', tie: '#1E6FE0', glasses: true, mood: 'smile', name: 'Thầy Hùng · GV tiểu học' },
  tam:  { skin: '#E2AE86', hair: '#2A2A2A', style: 'short', shirt: '#2E6DB4', collar: '#fff', badge: true, mood: 'smile', name: 'Anh Tâm · UBND xã' },
  sau:  { skin: '#D8A27A', hair: '#B9B9B9', style: 'short', shirt: '#5E7F45', collar: '#E8E0C8', mustache: '#C9C9C9', mood: 'smile', name: 'Bác Sáu · Trưởng ấp' },
  ht:   { skin: '#EFC19D', hair: '#3A2418', style: 'bun', shirt: '#8C1D40', collar: '#fff', glasses: true, mood: 'smile', name: 'Cô Hiệu trưởng' },
  htgia:{ skin: '#EFC19D', hair: '#3A2418', style: 'bun', shirt: '#8C1D40', collar: '#fff', glasses: true, mood: 'talk', name: '“Cô Hiệu trưởng” (giả)' },
  bay:  { skin: '#D19A72', hair: '#DADADA', style: 'short', shirt: '#8D6E63', mustache: '#E0E0E0', mood: 'smile', name: 'Ông Bảy' },
  scam: { skin: '#C9A184', hair: '#111', style: 'hood', shirt: '#202833', mood: 'grin', name: 'Kẻ gian' }
};
function charSVG(c) {
  const s = c.skin, dk = 'rgba(0,0,0,.12)';
  let hb = '', hf = '';
  if (c.style === 'long') {
    hb = `<path d="M58 120 C52 60 90 50 120 50 C150 50 188 60 182 120 L190 238 C170 250 150 246 140 230 L100 230 C90 246 70 250 50 238 Z" fill="${c.hair}"/>`;
    hf = `<path d="M64 118 C62 76 92 62 120 62 C150 62 178 76 176 118 C164 96 140 86 118 88 C98 90 80 98 64 118Z" fill="${c.hair}"/>`;
  } else if (c.style === 'bun') {
    hb = `<circle cx="120" cy="56" r="26" fill="${c.hair}"/>`;
    hf = `<path d="M64 124 C60 74 92 64 120 64 C150 64 182 74 176 124 C170 100 150 88 120 88 C92 88 72 100 64 124Z" fill="${c.hair}"/>`;
  } else if (c.style === 'short') {
    hf = `<path d="M64 118 C60 70 94 60 122 60 C154 60 182 74 176 120 C172 100 160 92 150 90 C130 96 100 96 80 92 C72 98 66 106 64 118Z" fill="${c.hair}"/><path d="M66 128 l-4 -20 M174 128 l4 -20" stroke="${c.hair}" stroke-width="8"/>`;
  } else if (c.style === 'hood') {
    hb = `<path d="M40 150 C36 60 80 36 120 36 C160 36 204 60 200 150 L206 240 L34 240 Z" fill="#1A1F27"/>`;
    hf = `<path d="M60 130 C58 76 90 56 120 56 C150 56 182 76 180 130 C172 92 150 78 120 78 C90 78 68 92 60 130Z" fill="#232A35"/>`;
  }
  const shade = c.style === 'hood' ? `<ellipse cx="120" cy="104" rx="56" ry="22" fill="rgba(0,0,0,.35)"/>` : '';
  const glasses = c.glasses ? `<g fill="none" stroke="#333" stroke-width="3"><circle cx="100" cy="134" r="13"/><circle cx="140" cy="134" r="13"/><path d="M113 134h14"/></g>` : '';
  const tie = c.tie ? `<path d="M120 232 l-10 12 l10 60 l10 -60 z" fill="${c.tie}"/><path d="M110 228 h20 l-10 12z" fill="${c.tie}"/>` : '';
  const collar = c.collar ? `<path d="M98 222 L120 250 L142 222 L134 216 L120 234 L106 216Z" fill="${c.collar}"/>` : '';
  const badge = c.badge ? `<path d="M100 226 L112 280 M140 226 L128 280" stroke="#FFC627" stroke-width="4"/><rect x="104" y="276" width="32" height="38" rx="4" fill="#fff" stroke="#FFC627" stroke-width="2"/><rect x="110" y="282" width="20" height="12" fill="#BBDEFB"/>` : '';
  const must = c.mustache ? `<path d="M100 160 q20 -10 40 0 q-20 6 -40 0z" fill="${c.mustache}"/>` : '';
  const eye = c.style === 'hood' ? '#F5F5F5' : '#2B2B2B';
  return `<svg viewBox="0 0 240 330" aria-hidden="true"><g class="body">${hb}
   <path d="M22 330 C22 262 60 226 120 222 C180 226 218 262 218 330 Z" fill="${c.shirt}"/>
   <path d="M22 330 C22 262 60 226 120 222 C80 240 60 280 58 330Z" fill="${dk}"/>${collar}${tie}${badge}
   <rect x="104" y="184" width="32" height="44" rx="12" fill="${s}"/><rect x="104" y="196" width="32" height="14" fill="${dk}"/>
   <ellipse cx="62" cy="138" rx="10" ry="15" fill="${s}"/><ellipse cx="178" cy="138" rx="10" ry="15" fill="${s}"/>
   <ellipse cx="120" cy="132" rx="56" ry="64" fill="${s}"/>${shade}
   <ellipse cx="96" cy="158" rx="10" ry="6" fill="#F28B82" opacity=".35"/><ellipse cx="144" cy="158" rx="10" ry="6" fill="#F28B82" opacity=".35"/>${hf}
   <g class="brow-n" stroke="#3A2A22" stroke-width="4" stroke-linecap="round"><path d="M88 114 q12 -6 22 0"/><path d="M130 114 q12 -6 22 0"/></g>
   <g class="brow-sad" stroke="#3A2A22" stroke-width="4" stroke-linecap="round"><path d="M88 112 q12 -2 22 6"/><path d="M130 118 q10 -8 22 -6"/></g>
   <g class="eyes"><ellipse cx="100" cy="134" rx="6" ry="7" fill="${eye}"/><ellipse cx="140" cy="134" rx="6" ry="7" fill="${eye}"/><circle cx="102" cy="131" r="2" fill="#fff"/><circle cx="142" cy="131" r="2" fill="#fff"/></g>${glasses}
   <path d="M118 140 q-4 12 4 14" stroke="rgba(0,0,0,.25)" stroke-width="3" fill="none" stroke-linecap="round"/>${must}
   <path class="mo smile" d="M104 168 q16 14 32 0" stroke="#8A3B2E" stroke-width="4" fill="none" stroke-linecap="round"/>
   <path class="mo grin" d="M100 166 q20 18 40 -2 q-20 8 -40 2z" fill="#5A1E16" stroke="#5A1E16" stroke-width="2"/>
   <ellipse class="mo talk" cx="120" cy="170" rx="10" ry="8" fill="#6B2A20"/>
   <path class="mo sad" d="M106 174 q14 -10 28 0" stroke="#8A3B2E" stroke-width="4" fill="none" stroke-linecap="round"/>
   <ellipse class="mo shock" cx="120" cy="172" rx="8" ry="11" fill="#6B2A20"/>
   <path class="sweat" d="M172 100 q6 10 0 16 q-6 -6 0 -16z" fill="#7EC8FF"/></g></svg><div class="name-tag">${c.name}</div>`;
}
const MOODS = ['smile', 'talk', 'sad', 'shock', 'grin'];
function setMood(el, m) { if (!el) return; MOODS.forEach(x => el.classList.remove(x)); el.classList.add(m); }

/* ============================================================ TIỆN ÍCH */
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ============================================================ TRANG MỤC LỤC */
if (document.body.classList.contains('index')) { initIndex(); return; }

/* ============================================================ KHỞI TẠO SLIDE */
const stage = $('#stage');
const slides = $$('.slide', stage);
const body = document.body;
let cur = 0, step = 0;

// nhân vật
$$('[data-char]').forEach(el => {
  const c = CHARS[el.dataset.char]; if (!c) return;
  el.classList.add('char'); el.innerHTML = charSVG(c);
  const m0 = el.dataset.m0 || c.mood; el.dataset.m0 = m0; setMood(el, m0);
});

// sơ đồ lịch trình trên slide
$$('.sched-chart').forEach(el => {
  const parts = [];
  SCHEDULE.forEach(s => {
    let p = parts[parts.length - 1];
    if (!p || p.part !== s.part) { p = { part: s.part, at: s.at, m: 0, LT: 0, TH: 0, GL: 0 }; parts.push(p); }
    p.m += s.m; p[s.k] += s.m;
  });
  const hm = x => Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0');
  el.innerHTML = `<table class="t"><tr><th>Giờ</th><th>Nội dung</th><th style="text-align:right">Lý thuyết</th><th style="text-align:right">Thực hành</th></tr>` +
    parts.map(p => `<tr${p.GL ? ' style="color:#6B7785"' : ''}><td>${hm(p.at)} – ${hm(p.at + p.m)}</td><td><b>${p.part}</b>${p.GL ? ' (15 phút)' : ''}</td><td class="n">${p.LT || ''}</td><td class="n">${p.TH || ''}</td></tr>`).join('') +
    `<tr><td></td><td><b>Cộng 270 phút học</b></td><td class="n"><b>80 (29,6%)</b></td><td class="n"><b>190 (70,4%)</b></td></tr></table>`;
});

// đồng hồ lớn trên slide giao nhiệm vụ
$$('.bigtimer').forEach(el => { el.innerHTML = '<div class="bt-t">--:--</div><div class="bt-l"></div>'; });

// slide hỏi đáp nhanh
$$('section.quiz').forEach(initQuiz);

// HUD, thanh lịch trình, điều khiển
stage.insertAdjacentHTML('beforeend', '<div id="hud"></div><div id="schedTxt"></div><div id="sched"></div>');
$('#sched').innerHTML = SCHEDULE.map(s => `<div class="sg ${s.k}" data-id="${s.id}" style="width:${s.m / TOTAL * 100}%" title="${esc(s.part + ' – ' + s.name + ' (' + s.m + ' phút)')}"></div>`).join('') + '<div class="mk"></div>';
document.body.insertAdjacentHTML('beforeend', `
<div id="ctl"><a href="index.html" title="Mục lục">☰ Mục lục</a><button id="bMenu" title="Danh sách slide (M)">≡</button><button id="bPrev">◀</button><span id="cnt"></span><button id="bNext">▶</button><button id="bNotes" title="Ghi chú (N)">✎</button><button id="bHelp" title="Phím tắt (?)">?</button></div>
<nav id="menu"></nav><div id="notesPane"></div>
<div id="helpPane"><div class="in"><h3 style="margin-bottom:10px">Phím tắt</h3><table>
<tr><td><kbd>→</kbd><kbd>PgDn</kbd><kbd>Space</kbd></td><td>Bước tiếp / slide sau (bút trình chiếu dùng được)</td></tr>
<tr><td><kbd>←</kbd><kbd>PgUp</kbd></td><td>Lùi lại</td></tr>
<tr><td><kbd>T</kbd></td><td>Bắt đầu buổi học / tạm dừng – chạy tiếp đồng hồ chặng</td></tr>
<tr><td><kbd>+</kbd> <kbd>−</kbd></td><td>Cộng / trừ 1 phút cho chặng hiện tại</td></tr>
<tr><td><kbd>S</kbd></td><td>Sang chặng kế tiếp trong lịch (không đổi slide)</td></tr>
<tr><td><kbd>J</kbd></td><td>Đặt chặng hiện tại theo slide đang chiếu</td></tr>
<tr><td><kbd>B</kbd> <kbd>.</kbd></td><td>Tắt / bật màn hình đen</td></tr>
<tr><td><kbd>N</kbd></td><td>Ghi chú cho giảng viên</td></tr>
<tr><td><kbd>M</kbd></td><td>Danh sách slide</td></tr>
<tr><td><kbd>F</kbd></td><td>Toàn màn hình</td></tr>
<tr><td><kbd>Home</kbd> <kbd>End</kbd></td><td>Slide đầu / cuối của tệp</td></tr>
</table><p style="margin-top:12px;color:#5B6B80">Đồng hồ chặng tự chuyển khi sang slide thuộc chặng sau. Thời gian thực tế được lưu trong trình duyệt; xem và xuất CSV ở trang Mục lục.</p></div></div>`);

// menu
(function buildMenu() {
  let h = '<h4>' + esc(document.title) + '</h4>';
  slides.forEach((s, i) => { h += `<a data-i="${i}">${i + 1}. ${esc(s.dataset.title || 'Slide')}</a>`; });
  h += '<h4>Các tệp bài giảng</h4><a href="index.html">Mục lục và bảng ghi nhận</a>' + FILES.map(([f, p, t]) => `<a href="${f}">${p}. ${esc(t)}</a>`).join('');
  $('#menu').innerHTML = h;
  $('#menu').onclick = e => { const a = e.target.closest('a[data-i]'); if (a) { go(+a.dataset.i); $('#menu').classList.remove('show'); } };
})();

/* ============================================================ HIỆU ỨNG TỪNG BƯỚC */
function steps(s) { return [...new Set($$('[data-f]', s).map(e => +e.dataset.f))].sort((a, b) => a - b); }
function typeIt(el) {
  if (el._tw) clearInterval(el._tw);
  if (el.dataset.html === undefined) { el.dataset.html = el.innerHTML; el.dataset.txt = el.textContent.replace(/\s+/g, ' ').trim(); }
  const html = el.dataset.html, txt = el.dataset.txt;
  const sp = +(el.dataset.speed || (el.classList.contains('me') ? 32 : 14));
  let i = 0; el.textContent = '';
  const caret = document.createElement('span'); caret.className = 'caret'; el.classList.add('typed');
  el._tw = setInterval(() => {
    i += 2; el.textContent = txt.slice(0, i); el.appendChild(caret);
    if (i >= txt.length) { clearInterval(el._tw); el._tw = null; el.innerHTML = html; }
  }, sp);
}
function apply(s, n) {
  const st = steps(s), lim = n ? st[n - 1] : 0;
  $$('[data-f]', s).forEach(e => {
    const on = +e.dataset.f <= lim, was = e.classList.contains('on');
    if (on !== was) {
      e.classList.toggle('on', on);
      if (on && e.hasAttribute('data-type')) typeIt(e);
      if (on && e.dataset.chime) chime(e.dataset.chime);
    }
  });
  // trạng thái phụ thuộc bước: tính lại từ đầu để lùi lại vẫn đúng
  $$('[data-char]', s).forEach(c => setMood(c, c.dataset.m0));
  $$('[data-reveal]', s).forEach(e => { const t = e.dataset.reveal === 'self' ? s : $(e.dataset.reveal, s); if (t) t.classList.remove('revealed'); });
  $$('[data-cls]', s).forEach(e => e.dataset.cls.split(' ').forEach(p => { const [q, c] = p.split(':'); $$(q, s).forEach(t => t.classList.remove(c)); }));
  $$('[data-f]', s).filter(e => +e.dataset.f <= lim).sort((a, b) => a.dataset.f - b.dataset.f).forEach(e => {
    if (e.dataset.mood) e.dataset.mood.split(' ').forEach(p => { const [id, m] = p.split(':'); setMood($('#' + id, s), m); });
    if (e.dataset.reveal) { const t = e.dataset.reveal === 'self' ? s : $(e.dataset.reveal, s); if (t) t.classList.add('revealed'); }
    if (e.dataset.cls) e.dataset.cls.split(' ').forEach(p => { const [q, c] = p.split(':'); $$(q, s).forEach(t => t.classList.add(c)); });
  });
  if (s.classList.contains('quiz') && s.classList.contains('revealed')) quizShow(s, true);
}

/* ============================================================ ĐIỀU HƯỚNG */
function slideStage(i = cur) {
  for (let k = i; k >= 0; k--) if (slides[k].dataset.stage) return slides[k].dataset.stage;
  return null;
}
function go(i, atEnd) {
  if (i < 0 || i >= slides.length) return;
  slides.forEach((s, k) => { s.classList.toggle('active', k === i); s.classList.toggle('past', k < i); });
  if (slides[cur] && slides[cur] !== slides[i]) quizLeave(slides[cur]);
  cur = i; step = atEnd ? steps(slides[i]).length : 0; apply(slides[i], step);
  $('#cnt').textContent = `${i + 1} / ${slides.length}`;
  const n = slides[i].querySelector('.notes');
  $('#notesPane').innerHTML = `<b>${esc(slides[i].dataset.title || '')}</b><br>` + (n ? n.innerHTML : '<i>Không có ghi chú.</i>');
  $$('#menu a[data-i]').forEach((a, k) => a.classList.toggle('cur', k === i));
  history.replaceState(null, '', '#' + (i + 1));
  // tự chuyển chặng khi tới slide thuộc chặng sau
  const id = slides[i].dataset.stage;
  if (id && byId[id] && S.start && (!S.cur || byId[id].i > byId[S.cur].i)) startStage(id);
  if (slides[i].classList.contains('quiz')) quizEnter(slides[i]);
  tick();
}
function next() {
  const n = steps(slides[cur]).length;
  if (step < n) { step++; apply(slides[cur], step); }
  else if (cur < slides.length - 1) go(cur + 1);
  else if (body.dataset.next) location.href = body.dataset.next;
}
function prev() {
  if (step > 0) { step--; apply(slides[cur], step); }
  else if (cur > 0) go(cur - 1, true);
  else if (body.dataset.prev) location.href = body.dataset.prev + '#end';
}
function toggleFull() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }

addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) {
    if (e.key === 'Enter') { const s = e.target.closest('section.quiz'); if (s) quizCompute(s); e.target.blur(); }
    return;
  }
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'Home') go(0);
  else if (k === 'End') go(slides.length - 1, true);
  else if (k === 't' || k === 'T' || k === 'p' || k === 'P') togglePause();
  else if (k === '+' || k === '=') adjust(1);
  else if (k === '-' || k === '_') adjust(-1);
  else if (k === 's' || k === 'S') nextStage();
  else if (k === 'j' || k === 'J') { const id = slideStage(); if (id) { if (!S.start) S.start = now(); startStage(id); } }
  else if (k === 'b' || k === 'B' || k === '.') body.classList.toggle('black');
  else if (k === 'n' || k === 'N') $('#notesPane').classList.toggle('show');
  else if (k === 'm' || k === 'M') $('#menu').classList.toggle('show');
  else if (k === 'f' || k === 'F') toggleFull();
  else if (k === '?') $('#helpPane').classList.toggle('show');
  else if (k === 'Escape') { $('#menu').classList.remove('show'); $('#helpPane').classList.remove('show'); }
});
$('#bNext').onclick = next; $('#bPrev').onclick = prev;
$('#bNotes').onclick = () => $('#notesPane').classList.toggle('show');
$('#bMenu').onclick = () => $('#menu').classList.toggle('show');
$('#bHelp').onclick = () => $('#helpPane').classList.toggle('show');
$('#helpPane').onclick = () => $('#helpPane').classList.remove('show');
stage.addEventListener('click', e => { if (e.target.closest('button,input,a,.flip,.q-in')) return; });
$$('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('flipped')));
let tx = null;
addEventListener('touchstart', e => { tx = e.touches[0].clientX; });
addEventListener('touchend', e => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) (d < 0 ? next : prev)(); tx = null; });
function fit() { const k = Math.min(innerWidth / 1280, innerHeight / 720); stage.style.transform = `translate(-50%,-50%) scale(${k})`; }
addEventListener('resize', fit); fit();

/* ============================================================ ĐỒNG HỒ CHẶNG, THANH LỊCH TRÌNH */
function tick() {
  const hud = $('#hud'); if (!hud) return;
  if (!S.start || !S.cur) {
    hud.className = 'idle';
    hud.innerHTML = '<span class="k GL">⏱</span><span class="nm">Nhấn T để bắt đầu tính giờ buổi học</span><span class="tm">--:--</span>';
    $('#schedTxt').textContent = ''; $('#schedTxt').className = '';
    $('#sched .mk').style.display = 'none';
  } else {
    const st = byId[S.cur], rem = planned(S.cur) - elapsed(S.cur);
    if (S.run) {
      const c = S.chimed[S.cur] || (S.chimed[S.cur] = []);
      [[120000, 'w'], [60000, 'c'], [0, 'e']].forEach(([lim, tag]) => {
        if (rem <= lim && !c.includes(tag)) { c.push(tag); save(); if (rem > lim - 5000) chime(tag); }
      });
    }
    hud.className = (rem < 0 ? 'crit over' : rem <= 60000 ? 'crit' : rem <= 120000 ? 'warn' : '') + (S.run ? '' : ' paused');
    hud.innerHTML = `<span class="k ${st.k}">${KLABEL[st.k]}</span><span class="nm">${esc(st.part + ' – ' + st.name)}</span><span class="tm">${fmt(rem)}</span>`;
    const d = Math.round(delta() / 60000), tt = $('#schedTxt');
    tt.textContent = Math.abs(d) < 1 ? 'Đúng lịch' : d > 0 ? `Trễ ${d} phút so với lịch` : `Sớm ${-d} phút so với lịch`;
    tt.className = d >= 2 ? 'late' : d <= -2 ? 'early' : '';
    const mk = $('#sched .mk'); mk.style.display = '';
    // kim = tổng thời gian thực tế đã dùng (các chặng trước + chặng hiện tại), đặt trên nền lịch kế hoạch
    const used = SCHEDULE.filter(s => s.i < st.i).reduce((t, s) => t + (S.acc[s.id] || 0), 0) + elapsed(S.cur);
    mk.style.left = Math.min(100, used / (TOTAL * 60000) * 100) + '%';
    $$('#sched .sg').forEach(g => { const s = byId[g.dataset.id]; g.classList.toggle('done', s.i < st.i); g.classList.toggle('cur', s.id === S.cur); });
  }
  // đồng hồ lớn trên slide giao nhiệm vụ
  const sl = slides[cur];
  $$('.bigtimer', sl).forEach(el => {
    const id = sl.dataset.stage || slideStage(); if (!id) return;
    const t = $('.bt-t', el), l = $('.bt-l', el);
    if (S.start && S.cur === id) {
      const rem = planned(id) - elapsed(id);
      t.textContent = fmt(rem);
      el.className = 'bigtimer' + (rem < 0 ? ' crit over' : rem <= 60000 ? ' crit' : rem <= 120000 ? ' warn' : '');
      l.textContent = rem < 0 ? 'Đã quá giờ chặng này' : (S.run ? 'Thời gian còn lại' : 'Đang tạm dừng (T)');
    } else {
      t.textContent = fmt(planned(id)); el.className = 'bigtimer';
      l.textContent = S.start ? 'Chưa vào chặng này – nhấn J để bắt đầu' : 'Nhấn T để bắt đầu tính giờ';
    }
  });
}
setInterval(tick, 500);

/* ============================================================ HỎI ĐÁP NHANH */
function initQuiz(s) {
  const ans = s.dataset.ans, opts = $$('.q-opt', s);
  opts.forEach(o => {
    o.classList.toggle('right', o.dataset.k === ans);
    o.insertAdjacentHTML('afterbegin', `<div class="bar"></div><span class="k">${o.dataset.k}</span>`);
    o.insertAdjacentHTML('beforeend', '<span class="cn"></span>');
  });
  s.insertAdjacentHTML('afterbegin', `<div class="q-top"><span class="q-no">HỎI NHANH${s.dataset.label ? ' · ' + esc(s.dataset.label) : ''}</span><span class="q-tm">00:${String(+(s.dataset.time || 45)).padStart(2, '0')}</span></div>`);
  const qrName = /^qk/.test(s.dataset.q) ? 'tk' : s.dataset.q;
  const manual = `<b>Trợ giảng nhập số người chọn</b>
      ${opts.map(o => `<div class="row"><span class="pill" style="font-weight:900;width:26px">${o.dataset.k}</span><input type="number" min="0" data-k="${o.dataset.k}" placeholder="0"></div>`).join('')}
      <div class="row"><button type="button" class="qcalc">Vẽ biểu đồ</button></div>`;
  $('.q-body', s).insertAdjacentHTML('beforeend', ONLINE ? `<div class="q-side">
    <div class="q-qr live"><img class="qrimg" src="assets/qr/${qrName}.png" alt="Mã QR"><div><b>Quét mã để trả lời</b>${qrName === 'tk' ? 'Một mã cho cả 5 câu tổng kết' : ''}<span class="q-live">Đang kết nối…</span></div></div>
    <details class="q-in"><summary>Mất mạng? Nhập tay</summary>${manual}</details>
    <div class="q-res"></div></div>` : `<div class="q-side">
    <div class="q-qr"><div class="qr">QR<br>Google Forms</div><div>Bình chọn trong <b>nhóm Zalo lớp</b> hoặc quét mã QR.</div></div>
    <div class="q-in">${manual}</div>
    <div class="q-res"></div></div>`);
  if (ONLINE) $('.qrimg', s).onerror = function () { this.outerHTML = '<div class="qr">Chưa có<br>mã QR</div>'; };
  $('.qcalc', s).onclick = e => { e.stopPropagation(); quizCompute(s); };
  // bước 1: hiện đáp án và giải thích
  s.insertAdjacentHTML('beforeend', '<i data-f="1" data-reveal="self" style="display:none"></i>');
  const saved = S.quiz[s.dataset.q];
  if (saved && saved.counts) $$('.q-in input', s).forEach(i => { if (saved.counts[i.dataset.k] !== undefined) i.value = saved.counts[i.dataset.k]; });
}
function quizCompute(s, fromServer) {
  const counts = {}; let total = 0;
  $$('.q-in input', s).forEach(i => { const v = Math.max(0, parseInt(i.value, 10) || 0); counts[i.dataset.k] = v; total += v; });
  const correct = counts[s.dataset.ans] || 0;
  S.quiz[s.dataset.q] = { part: s.dataset.part || '', label: s.dataset.label || '', total, correct, counts, t: now(), manual: !fromServer, src: fromServer ? 'Trực tuyến' : 'Nhập tay' }; save();
  quizShow(s, s.classList.contains('revealed'));
}
function quizShow(s, revealed) {
  const r = S.quiz[s.dataset.q]; const res = $('.q-res', s);
  if (!r || !r.total) { res.className = 'q-res'; $$('.q-opt', s).forEach(o => { $('.bar', o).style.width = '0'; $('.cn', o).textContent = ''; }); return; }
  $$('.q-opt', s).forEach(o => { const c = r.counts[o.dataset.k] || 0; $('.bar', o).style.width = (c / r.total * 100) + '%'; $('.cn', o).textContent = c; });
  if (!revealed) { res.className = 'q-res show'; res.textContent = `${r.total} người đã trả lời. Bấm → để xem đáp án.`; res.style.background = '#EEF2F8'; res.style.color = '#0B4DA2'; return; }
  res.style.background = ''; res.style.color = '';
  const p = r.correct / r.total;
  res.className = 'q-res show ' + (p >= 2 / 3 ? 'good' : 'redo');
  res.textContent = `Đúng ${r.correct}/${r.total} (${Math.round(p * 100)}%). ` + (p >= 2 / 3 ? 'Lớp nắm tốt, chuyển phần mới.' : 'Dưới 2/3 trả lời đúng: giải thích lại 2 phút.');
}
let qT = null;
function quizEnter(s) {
  clearInterval(qT); let left = +(s.dataset.time || 45); const el = $('.q-tm', s);
  el.classList.remove('end'); el.textContent = fmt(left * 1000);
  qT = setInterval(() => {
    left--; el.textContent = fmt(Math.max(0, left) * 1000);
    if (left <= 0) { clearInterval(qT); el.classList.add('end'); el.textContent = 'Hết giờ'; chime('c'); }
  }, 1000);
  quizShow(s, s.classList.contains('revealed'));
  if (ONLINE) { quizPoll(s); qP = setInterval(() => quizPoll(s), Math.max(2, +CFG.pollSeconds || 3) * 1000); }
}
let qP = null;
function quizLeave() { clearInterval(qT); clearInterval(qP); }
// Lấy số người chọn A/B/C từ Google Sheet; lỗi mạng thì giữ số cũ, trợ giảng nhập tay
async function quizPoll(s) {
  const live = $('.q-live', s), id = s.dataset.q;
  try {
    const r = await fetch(`${CFG.endpoint}?action=counts&s=${encodeURIComponent(SESSION_ID)}&q=${encodeURIComponent(id)}&t=${Date.now()}`);
    const c = (await r.json())[id];
    if (!c) throw new Error('no data');
    live.textContent = `${c.n} người đã gửi`; live.classList.remove('off');
    if (!c.n) return;
    const old = S.quiz[id];
    if (old && old.manual && old.total > c.n) return; // số nhập tay lớn hơn: giữ số nhập tay
    $$('.q-in input', s).forEach(i => { i.value = c[i.dataset.k] || 0; });
    quizCompute(s, true);
  } catch (e) { live.textContent = 'Mất kết nối – mở “Nhập tay”'; live.classList.add('off'); }
}

/* ============================================================ BẮT ĐẦU */
const h = location.hash.slice(1);
if (h === 'end') go(slides.length - 1, true);
else go(Math.max(0, Math.min(slides.length - 1, (parseInt(h, 10) || 1) - 1)));

/* ============================================================ TRANG MỤC LỤC: BẢNG GHI NHẬN CUỐI BUỔI */
function initIndex() {
  const root = $('#ix');
  const min = ms => Math.round(ms / 6000) / 10; // phút, 1 chữ số thập phân
  const vn = x => String(x).replace('.', ',');
  function rows() {
    return SCHEDULE.map(s => {
      const a = elapsed(s.id);
      return { s, plan: s.m, act: min(a), diff: a ? min(a - s.m * 60000) : null };
    });
  }
  function render() {
    const R = rows();
    const sum = k => R.filter(r => r.s.k === k).reduce((t, r) => t + r.act, 0);
    const lt = sum('LT'), th = sum('TH'), gl = sum('GL'), learn = lt + th;
    const pct = x => learn ? vn((x / learn * 100).toFixed(1)) + '%' : '–';
    $('#sumBox').innerHTML = `
      <div>Bắt đầu<b>${S.start ? new Date(S.start).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '–'}</b>${S.start ? new Date(S.start).toLocaleDateString('vi-VN') : 'Chưa có dữ liệu'}</div>
      <div>Thời gian học thực tế<b>${vn(Math.round(learn))} phút</b>Kế hoạch 270 phút; giải lao ${vn(Math.round(gl))} phút</div>
      <div>Lý thuyết thực tế<b>${pct(lt)}</b>${vn(Math.round(lt))} phút · kế hoạch 29,6%</div>
      <div>Thực hành thực tế<b>${pct(th)}</b>${vn(Math.round(th))} phút · kế hoạch 70,4%</div>`;
    $('#stTable').innerHTML = '<tr><th>Chặng</th><th>Nội dung</th><th>Loại</th><th style="text-align:right">Kế hoạch (phút)</th><th style="text-align:right">Thực tế (phút)</th><th style="text-align:right">Chênh</th></tr>' +
      R.map(r => `<tr${S.cur === r.s.id ? ' style="background:#FFF6D6"' : ''}><td>${r.s.part}</td><td>${esc(r.s.name)}</td><td><span class="k ${r.s.k}">${KLABEL[r.s.k]}</span></td><td class="n">${r.plan}</td><td class="n">${r.act ? vn(r.act) : '–'}</td><td class="n" style="color:${r.diff > 0 ? '#D93025' : '#188038'}">${r.diff === null ? '' : (r.diff > 0 ? '+' : '') + vn(r.diff)}</td></tr>`).join('');
    const Q = Object.entries(S.quiz).sort((a, b) => a[0].localeCompare(b[0], 'vi', { numeric: true }));
    $('#qTable').innerHTML = '<tr><th>Câu</th><th>Phần</th><th style="text-align:right">Số trả lời</th><th style="text-align:right">Đúng</th><th style="text-align:right">Tỷ lệ đúng</th><th>Ghi chú</th></tr>' +
      (Q.length ? Q.map(([id, q]) => `<tr><td>${esc(q.label || id)}</td><td>${esc(q.part)}</td><td class="n">${q.total}</td><td class="n">${q.correct}</td><td class="n">${q.total ? vn((q.correct / q.total * 100).toFixed(0)) + '%' : '–'}</td><td>${q.total && q.correct / q.total < 2 / 3 ? 'Dưới 2/3 – đã nhắc giải thích lại' : ''}</td></tr>`).join('')
        : '<tr><td colspan="6" style="color:#6B7A90">Chưa có câu hỏi nào được nhập số liệu.</td></tr>');
  }
  function csv() {
    const R = rows(), q = v => '"' + String(v).replace(/"/g, '""') + '"';
    const lines = [['Phần', 'Chặng', 'Loại', 'Kế hoạch (phút)', 'Thực tế (phút)', 'Chênh (phút)'].map(q).join(';')];
    R.forEach(r => lines.push([r.s.part, r.s.name, KLABEL[r.s.k], r.plan, vn(r.act), r.diff === null ? '' : vn(r.diff)].map(q).join(';')));
    const sum = k => R.filter(r => r.s.k === k).reduce((t, r) => t + r.act, 0);
    const lt = sum('LT'), th = sum('TH'), learn = lt + th;
    lines.push('');
    lines.push([q('Tỷ lệ lý thuyết thực tế'), q(learn ? vn((lt / learn * 100).toFixed(1)) + '%' : '')].join(';'));
    lines.push([q('Tỷ lệ thực hành thực tế'), q(learn ? vn((th / learn * 100).toFixed(1)) + '%' : '')].join(';'));
    lines.push('');
    lines.push(['Câu hỏi nhanh', 'Phần', 'Số trả lời', 'Đúng', 'Tỷ lệ đúng'].map(q).join(';'));
    Object.entries(S.quiz).forEach(([id, x]) => lines.push([x.label || id, x.part, x.total, x.correct, x.total ? vn((x.correct / x.total * 100).toFixed(0)) + '%' : ''].map(q).join(';')));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'ghi-nhan-buoi-tap-huan-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
  }
  root.querySelector('#files').innerHTML = FILES.map(([f, p, t], i) => {
    const st = SCHEDULE.filter(s => s.part === p), m = st.reduce((x, s) => x + s.m, 0);
    return `<a href="${f}"><small>Tệp ${i}</small><b>${p}</b>${esc(t)}<br><small>${m} phút · ${st.length} chặng</small></a>`;
  }).join('');
  $('#bCsv').onclick = csv;
  if (ONLINE || CFG.sheetId) {
    const id = (CFG.sheetId || '').trim(), base = 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(id);
    $('#bCsv').insertAdjacentHTML('afterend', id
      ? ` <a class="btnlink" href="${base}/export?format=xlsx">⬇ Tải Excel câu trả lời (Google Sheet)</a> <a class="btnlink alt" href="${base}/edit" target="_blank" rel="noopener">Mở Google Sheet</a>`
      : ' <span style="color:#6B7A90">Chế độ trực tuyến đang bật. Điền sheetId trong assets/config.js để có nút tải Excel.</span>');
  }
  $('#bRefresh').onclick = () => { try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); } render(); };
  $('#bReset').onclick = () => { if (confirm('Xóa toàn bộ thời gian và kết quả hỏi đáp của buổi học đang lưu trên máy này?')) { S = fresh(); save(); render(); } };
  render(); setInterval(render, 5000);
}
})();
