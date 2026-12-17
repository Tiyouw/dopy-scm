"""Builds the two cheat sheets: Markdown -> HTML (build/*.html), then render.mjs prints them to PDF.

Usage (from the repo root):
  python docs/tugas-akhir/contekan/build.py
  CHROMIUM_PATH=... node docs/tugas-akhir/contekan/render.mjs
"""
import re
from pathlib import Path

import markdown

HERE = Path(__file__).parent
OUT = HERE / 'build'
OUT.mkdir(exist_ok=True)

BASE = """
@page { size: A4; margin: %(margin)s; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: "Segoe UI", "Noto Sans", Arial, sans-serif; color: #2b1d16; font-size: %(fs)s; line-height: %(lh)s; margin: 0; }
h1.title { font-size: %(h1)s; margin: 0 0 2px; color: #2b1d16; background: none; padding: 0; }
p.sub { margin: 0 0 %(gap)s; color: #6f5f54; font-size: 0.92em; }
h1 { font-size: 1.45em; color: #fff; background: #6b3f22; padding: 3px 8px; margin: 14px 0 6px; border-radius: 3px; break-after: avoid; }
h2 { font-size: 1.12em; color: #6b3f22; border-bottom: 1.5px solid #b8672e; margin: %(h2m)s; padding-bottom: 1px; break-after: avoid; }
h3 { font-size: 1.04em; color: #6b3f22; margin: 9px 0 3px; break-after: avoid; }
p { margin: 3px 0; }
ul, ol { margin: 2px 0 3px; padding-left: 1.25em; }
li { margin: 1px 0; }
table { border-collapse: collapse; width: 100%%; margin: 4px 0 5px; font-size: 0.94em; table-layout: auto; }
th, td { border: 1px solid #d8c8b6; padding: 2px 4px; vertical-align: top; text-align: left; overflow-wrap: break-word; }
th { background: #f1e6d8; }
tr { break-inside: avoid; }
blockquote { margin: 4px 0; padding: 3px 8px; background: #faf5ef; border-left: 3px solid #b8672e; break-inside: avoid; }
code { font-family: Consolas, monospace; font-size: 0.95em; background: #f4ede4; padding: 0 2px; border-radius: 2px; }
hr { border: 0; border-top: 1px solid #d8c8b6; margin: 8px 0; }
.cek { background: #ffe27a; color: #4a3200; font-weight: 700; padding: 0 2px; border-radius: 2px; }
strong { color: #1d120c; }
"""

ONEPAGE = """
.cols { column-count: 2; column-gap: 12px; }
.cols h2:first-child { margin-top: 0; }
.cols table, .cols blockquote { break-inside: avoid; }
.wide { column-span: all; }
"""


def render(md_name, out_name, *, margin, fs, lh, h1, gap, h2m, extra='', columns=False):
    text = (HERE / md_name).read_text(encoding='utf-8')
    fm = re.match(r'^---\n(.*?)\n---\n', text, re.S)
    meta = dict(re.findall(r'^(\w+):\s*"(.*)"$', fm.group(1), re.M)) if fm else {}
    body = text[fm.end():] if fm else text
    # Python-Markdown nests lists only at 4-space steps; the sources indent by 2 (or 5 under "1. ")
    def lvl(line):
        n = len(line) - len(line.lstrip(' '))
        return line if n == 0 or not line.strip() else ' ' * (4 * (1 if n <= 3 else 2 if n <= 6 else 3)) + line.lstrip(' ')
    lines = [lvl(l) for l in body.split('\n')]
    # a list must start after a blank line, or Python-Markdown glues it to the paragraph above
    item = re.compile(r'^\s*(?:[-*]|\d+\.)\s')
    fixed = []
    for l in lines:
        if item.match(l) and fixed and fixed[-1].strip() and not item.match(fixed[-1]) and not fixed[-1].lstrip().startswith('|'):
            fixed.append('')
        fixed.append(l)
    body = '\n'.join(fixed)
    html = markdown.markdown(body, extensions=['tables', 'sane_lists'])
    html = re.sub(r'\{\{(cek[^}]*)\}\}', r'<span class="cek">\1</span>', html)
    if columns:
        # sections 1-4 in two columns, section 5 (table) full width, section 6 in two columns
        parts = re.split(r'(?=<h2>)', html)
        head, secs = parts[0], parts[1:]
        html = head + '<div class="cols">' + ''.join(secs[:4]) + '</div>' + '<div class="wide">' + secs[4] + '</div>' + '<div class="cols">' + ''.join(secs[5:]) + '</div>'
    css = BASE % dict(margin=margin, fs=fs, lh=lh, h1=h1, gap=gap, h2m=h2m) + extra
    doc = f"""<!doctype html><html lang="id"><head><meta charset="utf-8"><title>{meta.get('title', '')}</title><style>{css}</style></head>
<body><h1 class="title">{meta.get('title', '')}</h1><p class="sub">{meta.get('subtitle', '')}</p>{html}</body></html>"""
    (OUT / out_name).write_text(doc, encoding='utf-8')
    print('wrote', out_name)


render('contekan-materi-scm.md', 'contekan-materi-scm.html', margin='11mm 11mm 12mm', fs='9.2pt', lh='1.32', h1='20pt', gap='8px', h2m='10px 0 4px')
render('dopy-x-scm-101.md', 'dopy-x-scm-101.html', margin='9mm 10mm', fs='9.1pt', lh='1.3', h1='18pt', gap='5px', h2m='6px 0 3px',
       extra=ONEPAGE, columns=True)
