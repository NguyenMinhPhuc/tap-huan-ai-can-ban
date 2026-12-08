"""Chuẩn bị chế độ trực tuyến cho bộ slide.

Việc script làm:
  1. Đọc các câu hỏi nhanh trong 0*.html, ghi assets/questions.js (không chứa đáp án).
  2. Ghi bảng đáp án vào truc-tuyen/Code.gs (giữa hai dòng // <DAP-AN> và // </DAP-AN>).
  3. Nếu assets/config.js đã có pagesUrl: tạo mã QR vào assets/qr/.

Chạy lại mỗi khi sửa câu hỏi hoặc đổi địa chỉ GitHub Pages:
  uv run --with "qrcode[pil]" python ung-dung-ai-co-ban/Slides/truc-tuyen/chuan-bi.py
"""
import html
import json
import re
import sys
from pathlib import Path

SLIDES = Path(__file__).resolve().parent.parent
GS = SLIDES / 'truc-tuyen' / 'Code.gs'
SET_TK = ['qk1', 'qk2', 'qk3', 'qk4', 'qk5']


def text(s: str) -> str:
    s = re.sub(r'<[^>]+>', '', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()


def attr(tag: str, name: str) -> str:
    m = re.search(name + r'="([^"]*)"', tag)
    return html.unescape(m.group(1)) if m else ''


def read_questions():
    qs, ans = {}, {}
    for f in sorted(SLIDES.glob('0*.html')):
        src = f.read_text(encoding='utf-8')
        for m in re.finditer(r'(<section class="slide quiz[^>]*>)(.*?)</section>', src, re.S):
            tag, body = m.group(1), m.group(2)
            qid = attr(tag, 'data-q')
            qt = re.search(r'<div class="q-text">(.*?)</div>', body, re.S)
            opts = re.findall(r'<div class="q-opt" data-k="([A-D])"><span>(.*?)</span></div>', body, re.S)
            if not qid or not qt or not opts:
                sys.exit(f'Lỗi đọc câu hỏi trong {f.name}: {tag}')
            qs[qid] = {'part': attr(tag, 'data-part'), 'label': attr(tag, 'data-label'),
                       'text': text(qt.group(1)), 'opts': [[k, text(t)] for k, t in opts]}
            ans[qid] = attr(tag, 'data-ans')
    return qs, ans


def main():
    qs, ans = read_questions()
    missing = [q for q in SET_TK if q not in qs]
    if missing:
        sys.exit(f'Thiếu câu tổng kết: {missing}')

    js = ('/* Sinh tự động bởi truc-tuyen/chuan-bi.py – không sửa tay. Không chứa đáp án. */\n'
          f'window.AICB_QUESTIONS = {json.dumps(qs, ensure_ascii=False, indent=1)};\n'
          f'window.AICB_SETS = {json.dumps({"tk": SET_TK})};\n')
    (SLIDES / 'assets' / 'questions.js').write_text(js, encoding='utf-8')
    print(f'assets/questions.js: {len(qs)} câu')

    gs = GS.read_text(encoding='utf-8')
    key = 'const DAP_AN = ' + json.dumps(ans) + ';'
    gs2 = re.sub(r'(// <DAP-AN>\n).*?(\n// </DAP-AN>)', lambda m: m.group(1) + key + m.group(2), gs, flags=re.S)
    GS.write_text(gs2, encoding='utf-8')
    print('truc-tuyen/Code.gs: đã cập nhật bảng đáp án' + ('' if gs2 != gs else ' (không đổi)'))

    cfg = (SLIDES / 'assets' / 'config.js').read_text(encoding='utf-8')
    m = re.search(r"pagesUrl:\s*'([^']*)'", cfg)
    base = m.group(1).strip() if m else ''
    if not base:
        print('Chưa có pagesUrl trong assets/config.js: bỏ qua bước tạo mã QR.')
        return
    if not base.endswith('/'):
        base += '/'
    try:
        import qrcode
    except ImportError:
        sys.exit('Cần thư viện qrcode: chạy bằng  uv run --with "qrcode[pil]" python ...')
    out = SLIDES / 'assets' / 'qr'
    out.mkdir(exist_ok=True)
    targets = {q: f'{base}tra-loi.html?q={q}' for q in qs if q not in SET_TK}
    targets['tk'] = f'{base}tra-loi.html?bo=tk'
    for name, url in targets.items():
        img = qrcode.make(url, error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=2)
        img.save(out / f'{name}.png')
    print(f'assets/qr/: {len(targets)} mã QR, ví dụ {targets["tk"]}')


if __name__ == '__main__':
    main()
