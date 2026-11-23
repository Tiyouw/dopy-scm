"""Exports docs/RINGKASAN-DEMO.md to docs/RINGKASAN-DEMO.html (then: node scripts/pdf.mjs RINGKASAN-DEMO)."""
import pypandoc, pathlib
docs = pathlib.Path(__file__).resolve().parent.parent / 'docs'
css = """
@page{size:A4;margin:11mm 13mm}
body{font-family:'Segoe UI',Arial,sans-serif;font-size:9.2pt;line-height:1.38;color:#1f1712;max-width:none;margin:0;padding:0}
header#title-block-header{margin:0 0 6px;border-bottom:3px solid #b8672e;padding-bottom:4px}
h1.title{font-size:17pt;margin:0;color:#2b1d16}
p.subtitle{font-size:10pt;color:#9a5423;margin:2px 0 0}
h2{font-size:11.5pt;color:#2b1d16;margin:10px 0 4px;border-bottom:1px solid #e5d9cb;padding-bottom:2px;page-break-after:avoid}
p{margin:3px 0}
table{border-collapse:collapse;width:100%;margin:4px 0;font-size:8.6pt}
tr{page-break-inside:avoid}
th,td{border:1px solid #d9cbb9;padding:2.5px 5px;vertical-align:top;text-align:left}
th{background:#f3ebe1}
thead{display:none}
code{font-size:8.4pt}
"""
pypandoc.convert_file(str(docs / 'RINGKASAN-DEMO.md'), 'html', outputfile=str(docs / 'RINGKASAN-DEMO.html'),
    extra_args=['--standalone', '--metadata', 'lang=id', '-V', f'header-includes=<style>{css}</style>'])
print('ok')
