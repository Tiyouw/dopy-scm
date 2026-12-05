"""Builds laporan-draft.docx from laporan-draft.md (standard academic report format).
Usage (from docs/tugas-akhir): python build_laporan.py
Then update the table of contents in Word (or run the Word step in update_fields.ps1)."""
import re, os, copy
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_COLOR_INDEX, WD_BREAK, WD_TAB_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'laporan-draft.md')
OUT = os.path.join(HERE, 'laporan-draft.docx')
FONT = 'Times New Roman'
TEXT_W = 14.0  # cm (A4 21 − 4 − 3)

AUTHORS = [('Rhenata Evrilia Putri', '232410101035'), ('Dewi Andini Putri', '232410101039'),
           ('Nathania Eka Yanuamalia', '232410101065'), ('Ahimsa Jenar Bramsaifstyo Kusuma', '232410101090')]
ROMAN = {'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5}

src = open(SRC, encoding='utf-8').read()
src = re.sub(r'<!--.*?-->', '', src, flags=re.S)
title = re.search(r'^TITLE: (.+)$', src, re.M).group(1).strip()
front = src.split('---FRONT---')[1].split('---BODY---')[0]
body = src.split('---BODY---')[1]

# ---------- numbering pass ----------
nums, counters = {}, {}
chap = None
for line in body.splitlines():
    m = re.match(r'# BAB (\w+) ', line)
    if m:
        chap = str(ROMAN[m.group(1)])
    elif line.startswith('# LAMPIRAN'):
        chap = 'L'
    m = re.match(r'!(fig|tab|eq) (\w+) \|', line)
    if m:
        kind, key = m.groups()
        counters[(chap, kind)] = counters.get((chap, kind), 0) + 1
        nums[f'{kind}:{key}'] = f'{chap}.{counters[(chap, kind)]}'

def resolve(t):
    def r(m):
        k = m.group(1)
        n = nums[k]
        return {'fig': 'Gambar ', 'tab': 'Tabel ', 'eq': ''}[k.split(':')[0]] + (f'({n})' if k.startswith('eq') else n)
    return re.sub(r'\[\[(\w+:\w+)\]\]', r, t)

body = resolve(body)
front = resolve(front)

# ---------- document & styles ----------
doc = Document()
st = doc.styles
normal = st['Normal']
normal.font.name = FONT
normal.font.size = Pt(12)
normal.element.rPr.rFonts.set(qn('w:eastAsia'), FONT)
pf = normal.paragraph_format
pf.line_spacing = 1.5
pf.space_after = Pt(0)
pf.space_before = Pt(0)

def style_font(s, size, bold=False, italic=False):
    s.font.name = FONT
    s.font.size = Pt(size)
    s.font.bold = bold
    s.font.italic = italic
    s.font.color.rgb = RGBColor(0, 0, 0)
    rpr = s.element.get_or_add_rPr()
    rf = rpr.find(qn('w:rFonts'))
    if rf is None:
        rf = OxmlElement('w:rFonts'); rpr.append(rf)
    for a in ('w:ascii', 'w:hAnsi', 'w:eastAsia', 'w:cs'):
        rf.set(qn(a), FONT)
    for a in ('w:asciiTheme', 'w:hAnsiTheme', 'w:eastAsiaTheme', 'w:cstheme'):
        if rf.get(qn(a)) is not None:
            del rf.attrib[qn(a)]

for name, size, align in (('Heading 1', 14, WD_ALIGN_PARAGRAPH.CENTER), ('Heading 2', 12, WD_ALIGN_PARAGRAPH.LEFT),
                          ('Heading 3', 12, WD_ALIGN_PARAGRAPH.LEFT)):
    s = st[name]
    style_font(s, size, bold=True)
    s.paragraph_format.alignment = align
    s.paragraph_format.space_before = Pt(18 if name == 'Heading 1' else 12)
    s.paragraph_format.space_after = Pt(12 if name == 'Heading 1' else 6)
    s.paragraph_format.line_spacing = 1.15
    s.paragraph_format.keep_with_next = True
st['Heading 1'].paragraph_format.page_break_before = True

def new_par_style(name, size=11, align=WD_ALIGN_PARAGRAPH.CENTER, bold=False):
    s = st.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
    s.base_style = normal
    style_font(s, size, bold=bold)
    s.paragraph_format.alignment = align
    s.paragraph_format.line_spacing = 1.0
    s.paragraph_format.first_line_indent = Cm(0)
    return s

capT = new_par_style('Keterangan Tabel')
capT.paragraph_format.space_before = Pt(6); capT.paragraph_format.space_after = Pt(4); capT.paragraph_format.keep_with_next = True
capG = new_par_style('Keterangan Gambar')
capG.paragraph_format.space_before = Pt(4); capG.paragraph_format.space_after = Pt(10)
cell_s = new_par_style('Isi Tabel', 10, WD_ALIGN_PARAGRAPH.LEFT)
ref_s = new_par_style('Daftar Pustaka', 12, WD_ALIGN_PARAGRAPH.JUSTIFY)
ref_s.paragraph_format.left_indent = Cm(1.25); ref_s.paragraph_format.first_line_indent = Cm(-1.25)
ref_s.paragraph_format.space_after = Pt(8)

sec = doc.sections[0]
sec.page_height, sec.page_width = Cm(29.7), Cm(21.0)
sec.top_margin, sec.left_margin, sec.right_margin, sec.bottom_margin = Cm(4), Cm(4), Cm(3), Cm(3)

# ---------- inline text ----------
TOKEN = re.compile(r'(\{\{cek[^}]*\}\}|\*\*[^*]+\*\*|\*[^*]+\*)')

def add_runs(p, text, size=None, bold=None):
    for part in TOKEN.split(text):
        if not part:
            continue
        if part.startswith('{{cek'):
            r = p.add_run(part); r.font.highlight_color = WD_COLOR_INDEX.YELLOW
        elif part.startswith('**'):
            r = p.add_run(part[2:-2]); r.bold = True
        elif part.startswith('*'):
            r = p.add_run(part[1:-1]); r.italic = True
        else:
            r = p.add_run(part)
        if size: r.font.size = Pt(size)
        if bold: r.bold = True
    return p

def para(text, indent=True, align=WD_ALIGN_PARAGRAPH.JUSTIFY, style=None):
    p = doc.add_paragraph(style=style)
    p.alignment = align
    if indent: p.paragraph_format.first_line_indent = Cm(1.25)
    return add_runs(p, text)

def field(p, instr, placeholder=''):
    r = p.add_run(); fc = OxmlElement('w:fldChar'); fc.set(qn('w:fldCharType'), 'begin'); r._r.append(fc)
    r = p.add_run(); it = OxmlElement('w:instrText'); it.set(qn('xml:space'), 'preserve'); it.text = instr; r._r.append(it)
    r = p.add_run(); fc = OxmlElement('w:fldChar'); fc.set(qn('w:fldCharType'), 'separate'); r._r.append(fc)
    p.add_run(placeholder)
    r = p.add_run(); fc = OxmlElement('w:fldChar'); fc.set(qn('w:fldCharType'), 'end'); r._r.append(fc)

def heading(text, level):
    h = doc.add_heading(level=level)
    add_runs(h, text)
    return h

def plain_title(text):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.page_break_before = True
    p.paragraph_format.space_after = Pt(12)
    r = p.add_run(text); r.bold = True; r.font.size = Pt(14)
    return p

def set_cell_bg(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd'); shd.set(qn('w:val'), 'clear'); shd.set(qn('w:color'), 'auto'); shd.set(qn('w:fill'), hexcolor)
    tcPr.append(shd)

def repeat_header(row):
    trPr = row._tr.get_or_add_trPr(); h = OxmlElement('w:tblHeader'); h.set(qn('w:val'), 'true'); trPr.append(h)

def table(caption_num, caption, rows):
    cp = doc.add_paragraph(style='Keterangan Tabel')
    r = cp.add_run(f'Tabel {caption_num} '); r.bold = True
    add_runs(cp, caption)
    t = doc.add_table(rows=len(rows), cols=len(rows[0]))
    t.style = 'Table Grid'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, row in enumerate(rows):
        for j, val in enumerate(row):
            c = t.cell(i, j); c.text = ''
            p = c.paragraphs[0]; p.style = st['Isi Tabel']
            add_runs(p, val, bold=(i == 0))
            if i == 0:
                set_cell_bg(c, 'E7DCCF'); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    repeat_header(t.rows[0])
    doc.add_paragraph().paragraph_format.line_spacing = 1.0

def figure(num, path, caption, max_h=19.0, max_w=TEXT_W):
    full = os.path.join(HERE, path)
    w, h = Image.open(full).size
    wcm = max_w; hcm = wcm * h / w
    if hcm > max_h:
        hcm = max_h; wcm = hcm * w / h
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0; p.paragraph_format.keep_with_next = True
    p.paragraph_format.space_before = Pt(6)
    p.add_run().add_picture(full, width=Cm(wcm))
    cp = doc.add_paragraph(style='Keterangan Gambar')
    r = cp.add_run(f'Gambar {num} '); r.bold = True
    add_runs(cp, caption)

def equation(num, expr):
    p = doc.add_paragraph(); p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_before = Pt(3); p.paragraph_format.space_after = Pt(3)
    ts = p.paragraph_format.tab_stops
    ts.add_tab_stop(Cm(TEXT_W / 2), WD_TAB_ALIGNMENT.CENTER); ts.add_tab_stop(Cm(TEXT_W), WD_TAB_ALIGNMENT.RIGHT)
    p.add_run('\t' + expr + '\t' + num)

def list_item(text, marker):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.left_indent = Cm(0.75); p.paragraph_format.first_line_indent = Cm(-0.75)
    p.paragraph_format.tab_stops.add_tab_stop(Cm(0.75))
    add_runs(p, marker + '\t' + text)

def footer_page(section, fmt):
    section.footer.is_linked_to_previous = False
    p = section.footer.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in list(p.runs): r._r.getparent().remove(r._r)
    field(p, 'PAGE', '1')
    sectPr = section._sectPr
    pg = sectPr.find(qn('w:pgNumType'))
    if pg is None:
        pg = OxmlElement('w:pgNumType'); sectPr.append(pg)
    pg.set(qn('w:fmt'), fmt); pg.set(qn('w:start'), '1')

# ---------- cover ----------
def cpar(text, size=12, bold=False, after=0, before=0, cek=False):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(after); p.paragraph_format.space_before = Pt(before)
    add_runs(p, text, size=size, bold=bold)
    return p

cpar('LAPORAN TUGAS AKHIR', 14, True)
cpar('MATA KULIAH SUPPLY CHAIN MANAGEMENT', 14, True, after=30)
cpar(title.upper(), 14, True, after=30)
cpar('{{cek: logo universitas}}', 12, after=40, before=20)
cpar('Disusun oleh:', 12, after=4)
cpar('Kelompok 3', 12, True, after=8)
t = doc.add_table(rows=len(AUTHORS), cols=2); t.alignment = WD_TABLE_ALIGNMENT.CENTER
for i, (n, nim) in enumerate(AUTHORS):
    for j, v in enumerate((n, nim)):
        c = t.cell(i, j); c.text = ''; p = c.paragraphs[0]; p.paragraph_format.line_spacing = 1.15
        p.add_run(v)
t.columns[0].width = Cm(8); t.columns[1].width = Cm(4)
for row in t.rows:
    row.cells[0].width = Cm(8); row.cells[1].width = Cm(4)
cpar('E-mail korespondensi: {{cek: e-mail penulis korespondensi}}', 11, before=10)
cpar('Dosen pengampu: {{cek: nama dosen}}', 12, before=24, after=40)
cpar('PROGRAM STUDI {{cek}}', 13, True)
cpar('FAKULTAS {{cek}}', 13, True)
cpar('UNIVERSITAS JEMBER {{cek}}', 13, True)
cpar('2026', 13, True)

# ---------- front matter (roman pages) ----------
s2 = doc.add_section(WD_SECTION.NEW_PAGE)
footer_page(s2, 'lowerRoman')
doc.sections[0].footer.is_linked_to_previous = False

fresh_page = True
def render(block, front=False):
    global fresh_page
    lines = block.strip('\n').splitlines()
    i = 0
    while i < len(lines):
        ln = lines[i].rstrip()
        if not ln.strip():
            i += 1; continue
        if ln.startswith('# '):
            h = heading(ln[2:], 1)
            if fresh_page:
                h.paragraph_format.page_break_before = False  # the section break already starts the page
                fresh_page = False
        elif ln.startswith('## '):
            heading(ln[3:], 2)
        elif ln.startswith('### '):
            heading(ln[4:], 3)
        elif ln == '!toc':
            plain_title('DAFTAR ISI'); p = doc.add_paragraph(); field(p, 'TOC \\o "1-3" \\h \\z \\u', '(Klik kanan > Update Field untuk memperbarui daftar isi)')
        elif ln == '!lot':
            plain_title('DAFTAR TABEL'); p = doc.add_paragraph(); field(p, 'TOC \\h \\z \\t "Keterangan Tabel;1"', '(Update Field)')
        elif ln == '!lof':
            plain_title('DAFTAR GAMBAR'); p = doc.add_paragraph(); field(p, 'TOC \\h \\z \\t "Keterangan Gambar;1"', '(Update Field)')
        elif ln == '!refs':
            for ref in REFS:
                add_runs(doc.add_paragraph(style='Daftar Pustaka'), ref)
        elif ln == '!shots':
            for k, (f, cap) in enumerate(SHOTS, 1):
                mobile = '-m-' in f or f.startswith(tuple(f'{n}-m' for n in range(20, 26)))
                figure(f'L.{k}', 'screenshots/' + f, cap, max_h=(17.0 if mobile else 20.0))
        elif ln.startswith('!fig '):
            parts = [x.strip() for x in ln[5:].split('|')]
            figure(nums['fig:' + parts[0]], parts[1], parts[2])
        elif ln.startswith('!eq '):
            key, expr = [x.strip() for x in ln[4:].split('|', 1)]
            equation(f'({nums["eq:" + key]})', expr)
        elif ln.startswith('!tab '):
            key, cap = [x.strip() for x in ln[5:].split('|', 1)]
            rows = []
            i += 1
            while i < len(lines) and lines[i].startswith('|'):
                cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r'-+', c) for c in cells):
                    rows.append(cells)
                i += 1
            table(nums['tab:' + key], cap, rows)
            continue
        elif re.match(r'\d+\. ', ln):
            n, txt = ln.split(' ', 1); list_item(txt, n)
        elif ln.startswith('- '):
            list_item(ln[2:], '•')
        elif ln in ('Jember, Desember 2026', 'Kelompok 3'):
            p = para(ln, indent=False, align=WD_ALIGN_PARAGRAPH.RIGHT)
            if ln.startswith('Jember'): p.paragraph_format.space_before = Pt(18)
        elif ln.startswith('**Kata kunci:**'):
            p = para(ln, indent=False); p.paragraph_format.space_before = Pt(12)
        else:
            para(ln)
        i += 1

# references: the journal's verified list, keeping only works cited in the report
jr = open(os.path.join(HERE, 'jurnal-draft.md'), encoding='utf-8').read()
all_refs = [l[2:].strip() for l in jr.split('# DAFTAR RUJUKAN')[1].splitlines() if l.startswith('- ')]
REFS = []
cited_text = front + body
for ref in all_refs:
    surname = re.match(r'([^,]+),', ref).group(1).strip()
    year = re.search(r'\((\d{4})\)', ref).group(1)
    if re.search(re.escape(surname) + r'[^\n]{0,40}?' + year, cited_text):
        REFS.append(ref)
missing = [r[:40] for r in all_refs if r not in REFS]

caps = open(os.path.join(HERE, 'screenshots', 'captions.md'), encoding='utf-8').read()
SHOTS = [(m.group(2), m.group(1).strip()) for m in re.finditer(r'\*\*Gambar \d+\.\*\* (.+?)\s*\n\s*`([^`]+\.png)`', caps)]

render(front, front=True)

# ---------- body (arabic pages) ----------
s3 = doc.add_section(WD_SECTION.NEW_PAGE)
footer_page(s3, 'decimal')
fresh_page = True
blines = body.strip('\n')
# the first heading of the body must not add a second page break
render(blines)

doc.save(OUT)
print('saved', OUT)
print('figures', sum(1 for k in nums if k.startswith('fig')), '+ lampiran', len(SHOTS), '| tables', sum(1 for k in nums if k.startswith('tab')),
      '| equations', sum(1 for k in nums if k.startswith('eq')), '| refs', len(REFS), 'not cited:', missing)
