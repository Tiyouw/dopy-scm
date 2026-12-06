"""Builds jurnal-draft.docx from jurnal-draft.md on top of the lecturer's JIIP template.

The template is only read (exported once as .docx); this script copies its paragraph/run/table
formatting and never touches the original Google Doc.

Usage (from docs/tugas-akhir):
    python build_jurnal.py TEMPLATE.docx            # screenshots shown as placeholders
    python build_jurnal.py TEMPLATE.docx --shots    # insert the screenshots (after re-capture)
    python build_jurnal.py TEMPLATE.docx --shots --src jurnal-perbaikan.md --out jurnal-perbaikan.docx
Text inside {{...}} is highlighted yellow (items the group still has to check).
"""
import copy
import re
import sys
from pathlib import Path

import docx
from docx.enum.text import WD_TAB_ALIGNMENT
from docx.oxml.ns import qn
from docx.shared import Cm

HERE = Path(__file__).parent
def _opt(name, default):
    return HERE / sys.argv[sys.argv.index(name) + 1] if name in sys.argv else HERE / default


SRC = _opt('--src', 'jurnal-draft.md')
OUT = _opt('--out', 'jurnal-draft.docx')
TEMPLATE = Path(sys.argv[1])
SHOTS = '--shots' in sys.argv
COL_W = Cm(8.1)  # one column of the two-column body (A4, 2 cm margins)

SMALL = {'dan', 'atau', 'di', 'ke', 'dari', 'pada', 'untuk', 'dengan', 'yang', 'dalam', 'per', 'sampai',
         'terhadap', 'serta', 'beserta', 'secara', 'oleh', 'sebagai', 'tanpa', 'atas'}


def title_case(s):
    out = []
    for i, w in enumerate(s.split(' ')):
        if w.strip(',.;:()') in ('g', 'kg', 'pcs', 'px') or w[:1].isdigit():
            out.append(w)
        elif i and w.lower() in SMALL:
            out.append(w.lower())
        elif w[:1].islower():
            out.append(w[:1].upper() + w[1:])
        else:
            out.append(w)
    return ' '.join(out)


# ---------- parse source ----------
text = SRC.read_text(encoding='utf-8')
text = re.sub(r'<!--.*?-->', '', text, flags=re.S)
front, body = text.split('---BODY---')
meta = {m.group(1): m.group(2).strip() for m in re.finditer(r'^([A-Z_]+): (.*)$', front, flags=re.M)}

# ---------- template ----------
d = docx.Document(str(TEMPLATE))
B = d.element.body
els = list(B)
P = {k: copy.deepcopy(els[i]) for k, i in dict(H1=12, H2=49, H2K=56, HREF=61, BODY=50, TCAP=28, FCAP=33, EQ=42, REF=68, TBL=29).items()}


def first_rpr(el):
    for r in el.iter(qn('w:r')):
        rpr = r.find(qn('w:rPr'))
        if rpr is not None and r.find(qn('w:t')) is not None:
            return rpr
    return None


def set_flag(rpr, tag, on):
    for t in (tag, tag + 'Cs'):
        e = rpr.find(qn('w:' + t))
        if e is not None:
            rpr.remove(e)
    if on:
        for t in (tag, tag + 'Cs'):
            e = rpr.makeelement(qn('w:' + t), {qn('w:val'): '1'})
            rpr.append(e)


def set_size(rpr, half_points):
    for t in ('sz', 'szCs'):
        e = rpr.find(qn('w:' + t))
        if e is None:
            e = rpr.makeelement(qn('w:' + t), {})
            rpr.append(e)
        e.set(qn('w:val'), str(half_points))


def make_run(rpr_proto, txt, bold=None, italic=None, sup=False, size=None, highlight=False):
    r = docx.oxml.parse_xml('<w:r xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>')
    rpr = copy.deepcopy(rpr_proto) if rpr_proto is not None else r.makeelement(qn('w:rPr'), {})
    if bold is not None:
        set_flag(rpr, 'b', bold)
    if italic is not None:
        set_flag(rpr, 'i', italic)
    if size:
        set_size(rpr, size)
    if sup:
        v = rpr.makeelement(qn('w:vertAlign'), {qn('w:val'): 'superscript'})
        rpr.append(v)
    if highlight:
        for e in rpr.findall(qn('w:highlight')):
            rpr.remove(e)
        rpr.append(rpr.makeelement(qn('w:highlight'), {qn('w:val'): 'yellow'}))
    r.append(rpr)
    parts = txt.split('\t')
    for k, part in enumerate(parts):
        if k:
            r.append(r.makeelement(qn('w:tab'), {}))
        t = r.makeelement(qn('w:t'), {})
        t.text = part
        t.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
        r.append(t)
    return r


def inline(txt):
    """Split **bold** / *italic* / {{check}} markdown into (text, bold, italic, highlight) segments."""
    segs = []
    for m in re.finditer(r'(\{\{.+?\}\})|\*\*(.+?)\*\*|\*(.+?)\*|([^*{]+|\{)', txt):
        if m.group(1):
            segs.append((m.group(1), None, None, True))
        elif m.group(2):
            segs.append((m.group(2), True, False, False))
        elif m.group(3):
            segs.append((m.group(3), None, True, False))
        else:
            segs.append((m.group(4), None, None, False))
    return segs


def add_runs(p, rpr, txt, **kw):
    for t, b, i, h in inline(txt):
        p.append(make_run(rpr, t, bold=b if b is not None else kw.get('bold'), italic=i if i else kw.get('italic'),
                          size=kw.get('size'), highlight=h))


def para(proto_key, txt, size=None, base_bold=None):
    p = copy.deepcopy(P[proto_key])
    rpr = first_rpr(P[proto_key])
    for ch in list(p):
        if ch.tag != qn('w:pPr'):
            p.remove(ch)
    for t, b, i, h in inline(txt):
        p.append(make_run(rpr, t, bold=b if b is not None else base_bold, italic=bool(i), size=size, highlight=h))
    return p


def caption(proto_key, label, txt):
    p = copy.deepcopy(P[proto_key])
    rpr = first_rpr(P[proto_key])
    for ch in list(p):
        if ch.tag != qn('w:pPr'):
            p.remove(ch)
    p.append(make_run(rpr, label + ' ', bold=True, italic=False, size=16))
    p.append(make_run(rpr, title_case(txt), bold=False, italic=False, size=16))
    return p


def blank():
    p = copy.deepcopy(P['FCAP'])
    for ch in list(p):
        if ch.tag != qn('w:pPr'):
            p.remove(ch)
    return p


def figure(path, cap, n):
    out = [blank()]
    holder = d.add_paragraph()  # temporary, moved below
    p = copy.deepcopy(P['FCAP'])
    for ch in list(p):
        if ch.tag != qn('w:pPr'):
            p.remove(ch)
    img = HERE / path
    if path.startswith('screenshots/') and not SHOTS:
        p.append(make_run(first_rpr(P['FCAP']), f'[PLACEHOLDER GAMBAR — {path}: diambil ulang dari versi aplikasi yang sudah diperbaiki]', bold=False, italic=True, size=16))
    else:
        run = holder.add_run()
        run.add_picture(str(img), width=COL_W)
        p.append(run._r)
    holder._p.getparent().remove(holder._p)
    out += [p, caption('FCAP', f'Gambar {n}.', cap), blank()]
    return out


def table(cap, rows, n):
    t = copy.deepcopy(P['TBL'])
    trs = t.findall(qn('w:tr'))
    hdr, data = trs[0], trs[1]
    for tr in trs:
        t.remove(tr)
    ncol = len(rows[0])
    grid = t.find(qn('w:tblGrid'))
    total = sum(int(g.get(qn('w:w'))) for g in grid.findall(qn('w:gridCol')))
    total = min(total, int(COL_W.twips))
    for g in list(grid):
        grid.remove(g)
    w = total // ncol
    for _ in range(ncol):
        grid.append(grid.makeelement(qn('w:gridCol'), {qn('w:w'): str(w)}))
    tblw = t.find(qn('w:tblPr')).find(qn('w:tblW'))
    if tblw is not None:
        tblw.set(qn('w:w'), str(w * ncol))
        tblw.set(qn('w:type'), 'dxa')
    hdr_rpr = first_rpr(hdr)
    for ri, row in enumerate(rows):
        proto = hdr if ri == 0 else data
        tr = copy.deepcopy(proto)
        tcs = tr.findall(qn('w:tc'))
        tc0 = tcs[0]
        for tc in tcs:
            tr.remove(tc)
        for ci, val in enumerate(row):
            tc = copy.deepcopy(tc0)
            tcw = tc.find(qn('w:tcPr')).find(qn('w:tcW')) if tc.find(qn('w:tcPr')) is not None else None
            if tcw is not None:
                tcw.set(qn('w:w'), str(w))
                tcw.set(qn('w:type'), 'dxa')
            ps = tc.findall(qn('w:p'))
            for extra in ps[1:]:
                tc.remove(extra)
            p = ps[0]
            for ch in list(p):
                if ch.tag != qn('w:pPr'):
                    p.remove(ch)
            p.append(make_run(hdr_rpr, val, bold=(ri == 0), italic=False, size=16))
            tr.append(tc)
        t.append(tr)
    return [blank(), caption('TCAP', f'Tabel {n}.', cap), t, blank()]


def equation(expr, num):
    p = copy.deepcopy(P['EQ'])
    for ch in list(p):
        if ch.tag != qn('w:pPr'):
            p.remove(ch)
    ppr = p.find(qn('w:pPr'))
    tabs = ppr.find(qn('w:tabs'))
    if tabs is not None:
        ppr.remove(tabs)
    ind = ppr.find(qn('w:ind'))
    if ind is not None:
        ppr.remove(ind)
    p.append(make_run(first_rpr(P['BODY']), expr + '\t' + num, italic=False, bold=False))
    wp = docx.text.paragraph.Paragraph(p, None)
    wp.paragraph_format.tab_stops.add_tab_stop(COL_W, WD_TAB_ALIGNMENT.RIGHT)
    return [p]


# ---------- front matter ----------
def set_cell_text(cell_el, new_text, match=None):
    for p in cell_el.iter(qn('w:p')):
        txt = ''.join(t.text or '' for t in p.iter(qn('w:t')))
        if match is None or txt.strip().startswith(match):
            rpr = first_rpr(p)
            for ch in list(p):
                if ch.tag != qn('w:pPr'):
                    p.remove(ch)
            add_runs(p, rpr, new_text)
            return True
    return False


title_tbl = docx.table.Table(els[1], d._body)
tcell = title_tbl.rows[0].cells[1]._tc
ps = tcell.findall(qn('w:p'))
for extra in ps[1:]:
    tcell.remove(extra)
set_cell_text(tcell, meta['TITLE'])

# authors: "Name*1, Name1" -> name runs + superscript marks
auth = els[3]
rpr = first_rpr(auth)
for ch in list(auth):
    if ch.tag != qn('w:pPr'):
        auth.remove(ch)
names = [a.strip() for a in meta['AUTHORS'].split(',')]
for k, a in enumerate(names):
    m = re.match(r'(.+?)(\*?\d+)$', a)
    auth.append(make_run(rpr, m.group(1), bold=True))
    auth.append(make_run(rpr, m.group(2), bold=True, sup=True))
    if k < len(names) - 1:
        auth.append(make_run(rpr, ', ', bold=True))

aff = els[4]
rpr = first_rpr(aff)
for ch in list(aff):
    if ch.tag != qn('w:pPr'):
        aff.remove(ch)
m = re.match(r'(\d+)(.*)', meta['AFF'])
aff.append(make_run(rpr, m.group(1), sup=True))
add_runs(aff, rpr, m.group(2))
for i in (5, 6, 8):
    B.remove(els[i])
set_cell_text(els[7], meta['EMAIL'])

abs_tbl = docx.table.Table(els[10], d._body)
r1, r3 = abs_tbl.rows[1].cells, abs_tbl.rows[3].cells
set_cell_text(r1[0]._tc, meta['KEYWORDS_EN'], match='Kata kunci bahasa')
set_cell_text(r1[1]._tc, meta['ABSTRACT_EN'], match='Tempatkan abstrak')
set_cell_text(r3[0]._tc, meta['KATAKUNCI_ID'], match='Kata kunci bahasa')
set_cell_text(r3[1]._tc, meta['ABSTRAK_ID'], match='Tempatkan abstrak')

# ---------- body ----------
anchor = els[71]  # section break that closes the two-column section
for el in els[12:71]:
    B.remove(el)

new = []
fig_n = tab_n = 0
lines = body.strip().splitlines()
i = 0
in_refs = False
while i < len(lines):
    ln = lines[i].rstrip()
    i += 1
    if not ln.strip():
        continue
    if ln.startswith('# '):
        h = ln[2:].strip()
        in_refs = h == 'DAFTAR RUJUKAN'
        new.append(blank())
        new.append(para('HREF' if in_refs else 'H1', h))
    elif ln.startswith('## '):
        h2 = ln[3:].strip()
        new.append(para('H2K' if h2 in ('Simpulan', 'Saran') else 'H2', h2))
    elif ln.startswith('!fig '):
        path, cap = [x.strip() for x in ln[5:].split('|', 1)]
        fig_n += 1
        new += figure(path, cap, fig_n)
    elif ln.startswith('!tab '):
        cap = ln[5:].strip()
        rows = []
        while i < len(lines) and lines[i].startswith('|'):
            cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
            if not set(''.join(cells)) <= set('-: '):
                rows.append(cells)
            i += 1
        tab_n += 1
        new += table(cap, rows, tab_n)
    elif ln.startswith('!eq '):
        expr, num = [x.strip() for x in ln[4:].rsplit('|', 1)]
        new += equation(expr, num)
    elif in_refs and ln.startswith('- '):
        new.append(para('REF', ln[2:]))
    else:
        new.append(para('BODY', ln))

for el in new:
    anchor.addprevious(el)

d.save(str(OUT))
print(f'saved {OUT.name}: {fig_n} figures, {tab_n} tables, screenshots={"inserted" if SHOTS else "placeholders"}')
