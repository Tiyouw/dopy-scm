"""Kelengkapan ppt-redesign.pptx terhadap isi-per-slide.md (inventaris sumber.pptx).

Cek:
 1. Setiap baris teks dan sel tabel sumber ada di deck baru, di slide yang sesuai:
    - "persis": kalimatnya muncul utuh (spasi dinormalkan);
    - "urutan kata": semua kata/angkanya muncul berurutan di slide itu (teks yang dipecah ke kartu/label,
      mis. "1. Kelebihan stok green bean" menjadi lingkaran "1" + judul).
 2. Setiap angka sumber ada di slide yang sesuai (dihitung per kemunculan).
 3. 31 rujukan ada persis.
 4. Teks baru: setiap paragraf/sel deck harus ada di sumber (persis) atau semua katanya ada di slide sumbernya
    (penataan ulang); sisanya dilaporkan, dengan daftar label penataan yang diizinkan.
 5. Semua gambar di sumber-media/ dipakai di deck (dibandingkan per isi file, SHA-1).
 6. Ukuran huruf: terkecil per slide (body >= 18 pt, caption >= 12 pt).
Usage (dari folder ini): python check_isi.py   -> exit 1 bila ada yang hilang.
"""
import hashlib
import re
import sys
from collections import Counter
from pathlib import Path

from pptx import Presentation
from pptx.util import Pt

HERE = Path(__file__).parent
SRC_MAP = {1: [1], 2: [2], 3: [3], 4: [4], 5: [5], 6: [6], 7: [7], 8: [8, 9], 9: [10], 10: [11], 11: [12], 12: [13],
           13: [14], 14: [15, 16], 15: [17], 16: [18], 17: [19, 20]}
LABELS = {'kata kunci:', 'demo:', 'menu', 'yang dikerjakan', 'tiga arus [12]:', '(1/2)', '(2/2)'}  # penataan, bukan isi baru
FOOTER = 'kelompok 3 · sistem informasi persediaan & peramalan · dopy coffee roastery'


def norm(s):
    return re.sub(r'\s+', ' ', s.replace(' ', ' ')).strip().lower()


def words(s):
    return re.findall(r'[\w̄]+', norm(s))


def nums(s):
    return re.findall(r'\d+(?:,\d+)?', s)


# ---- sumber
src = {}
cur = None
for line in (HERE / 'isi-per-slide.md').read_text(encoding='utf-8').splitlines():
    m = re.match(r'## Slide (\d+)', line)
    if m:
        cur = int(m.group(1)); src[cur] = []; continue
    if cur is None:
        continue
    s = line.strip()
    if s.startswith('- '):
        t = re.sub(r'\s+⟨[^⟩]*⟩$', '', s[2:]).strip()
        if t.isdigit() and int(t) == cur:  # nomor halaman lama
            continue
        src[cur].append(t)
    elif s.startswith('| '):
        src[cur] += [c.strip() for c in s.strip('|').split(' | ') if c.strip()]

# ---- deck
prs = Presentation(str(HERE / 'ppt-redesign.pptx'))
deck, paras, sizes = {}, {}, {}
for i, sl in enumerate(prs.slides, 1):
    texts, ps, sz = [], [], []
    for sh in sl.shapes:
        if sh.has_text_frame:
            for p in sh.text_frame.paragraphs:
                t = ''.join(r.text for r in p.runs)
                if t.strip():
                    texts.append(t); ps.append(t)
                    sz += [(r.font.size.pt, t) for r in p.runs if r.font.size]
        if sh.has_table:
            for row in sh.table.rows:
                for c in row.cells:
                    t = c.text_frame.text
                    if t.strip():
                        texts.append(t); ps.append(t)
                        sz += [(r.font.size.pt, t) for p in c.text_frame.paragraphs for r in p.runs if r.font.size]
    deck[i], paras[i], sizes[i] = ' \n '.join(texts), ps, sz

fail = []
exact = order = 0
order_items = []
for n, items in src.items():
    d = ' '.join(norm(deck[k]) for k in SRC_MAP[n])
    dw = [w for k in SRC_MAP[n] for w in words(deck[k])]
    for it in items:
        if it.startswith('[GAMBAR]'):
            continue
        if norm(it) in d:
            exact += 1; continue
        # urutan kata
        need, j = words(it), 0
        for w in dw:
            if j < len(need) and w == need[j]:
                j += 1
        if need and j == len(need):
            order += 1; order_items.append(f'{n}: {it}')
        else:
            fail.append(f'slide sumber {n}: hilang "{it}"')
    sn = Counter(x for it in items if not it.startswith('[GAMBAR]') for x in nums(it))
    dn = Counter(x for k in SRC_MAP[n] for x in nums(deck[k]))
    for x, c in sn.items():
        if dn[x] < c:
            fail.append(f'slide sumber {n}: angka {x} muncul {dn[x]}x, di sumber {c}x')

refs = [it for it in src[17] if it.startswith('[')]
all_deck = norm(' '.join(deck.values()))
ref_ok = sum(norm(r) in all_deck for r in refs)
if ref_ok != 31 or len(refs) != 31:
    fail.append(f'rujukan: {ref_ok}/{len(refs)} ada')

# ---- teks baru
src_all = norm(' '.join(' '.join(v) for v in src.values()))
inv = {k: n for n, ks in SRC_MAP.items() for k in ks}
new, rearranged = [], 0
for k, ps in paras.items():
    sw = set(w for it in src[inv[k]] for w in words(it)) | set(words(FOOTER))
    for p in ps:
        q = re.sub(r'\s*\(\d/\d\)$', '', norm(p))  # penanda bagian slide yang dipecah, mis. (1/2)
        if q in src_all or q == FOOTER or (q.isdigit() and int(q) == k):
            continue
        if q in LABELS or all(re.fullmatch(r'\(\d/\d\)', w) or w in sw for w in q.split()):
            rearranged += 1
            if q not in LABELS and not all(w in sw for w in words(q)):
                new.append(f'slide {k}: "{p}"')
            continue
        rest = [w for w in words(q) if w not in sw]
        if rest:
            new.append(f'slide {k}: "{p}" (kata di luar sumber: {", ".join(rest)})')
        else:
            rearranged += 1

# ---- gambar
used = {sh.image.sha1 for sl in prs.slides for sh in sl.shapes if sh.shape_type == 13}
media = sorted((HERE / 'sumber-media').glob('*'))
missing_img = [m.name for m in media if hashlib.sha1(m.read_bytes()).hexdigest() not in used]

# ---- ukuran huruf
small = []
for k, sz in sizes.items():
    for pt, t in sz:
        if pt < 12:
            small.append(f'slide {k}: {pt} pt "{t[:40]}"')
mins = {k: min(p for p, _ in v) for k, v in sizes.items() if v}

n_items = sum(len([i for i in v if not i.startswith('[GAMBAR]')]) for v in src.values())
print(f'Teks sumber: {n_items} butir -> {exact} persis, {order} lewat urutan kata, {len([f for f in fail if "hilang" in f])} hilang')
print('  lewat urutan kata (dipecah ke kartu/label):\n    ' + '\n    '.join(order_items))
print(f'Angka: {"semua ada" if not any("angka" in f for f in fail) else "ADA YANG KURANG"}')
print(f'Rujukan: {ref_ok}/31 persis')
print(f'Teks baru di luar sumber: {len(new)}' + ('' if not new else '\n  ' + '\n  '.join(new)))
print(f'  (paragraf hasil penataan ulang/label yang diizinkan: {rearranged}; label: {", ".join(sorted(LABELS))})')
print(f'Gambar sumber-media: {len(media) - len(missing_img)}/{len(media)} dipakai' + (f' (tidak dipakai: {", ".join(missing_img)})' if missing_img else ''))
print(f'Ukuran huruf terkecil per slide (pt): {mins}')
cap = sorted({t.strip()[:38] for v in sizes.values() for pt, t in v if pt < 18})
print(f'Teks < 18 pt (caption/label, minimal 12 pt): {len(cap)} macam: ' + ' | '.join(cap))
print(f'Di bawah 12 pt: {len(small)}' + ('' if not small else '\n  ' + '\n  '.join(small)))
if fail:
    print('MASALAH:\n  ' + '\n  '.join(fail))
sys.exit(1 if fail or new or missing_img or small else 0)
