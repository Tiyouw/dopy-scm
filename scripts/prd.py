"""Exports docs/PRD.md to docs/PRD.docx (pandoc) and docs/PRD.html (for the PDF)."""
import pypandoc, pathlib
docs = pathlib.Path(__file__).resolve().parent.parent / 'docs'
md = str(docs / 'PRD.md')
pypandoc.convert_file(md, 'docx', outputfile=str(docs / 'PRD.docx'), extra_args=[f'--resource-path={docs}', '--toc', '--toc-depth=2', '-M', 'toc-title=Daftar Isi', '-M', 'lang=id-ID'])
css = """
body{font-family:'Segoe UI',Arial,sans-serif;font-size:10.5pt;line-height:1.5;color:#1f1712;max-width:none;margin:0}
h1{font-size:20pt;color:#2b1d16;border-bottom:3px solid #b8672e;padding-bottom:6px}
h2{font-size:14pt;color:#2b1d16;margin-top:22px;border-bottom:1px solid #e5d9cb;padding-bottom:3px;page-break-after:avoid}
h3{font-size:12pt;color:#9a5423;page-break-after:avoid}
table{border-collapse:collapse;width:100%;margin:8px 0;font-size:9pt;page-break-inside:auto}
tr{page-break-inside:avoid}
th,td{border:1px solid #d9cbb9;padding:4px 6px;vertical-align:top;text-align:left}
th{background:#f3ebe1}
pre{background:#f6f1ea;padding:10px;font-size:8pt;border-radius:6px;white-space:pre;overflow:hidden}
code{font-size:9pt}
img{max-width:100%;border:1px solid #e5d9cb;border-radius:6px;margin:6px 0}
figure{margin:10px 0;page-break-inside:avoid}
figcaption{font-size:9pt;color:#6b5546;text-align:center}
a{color:#9a5423}
"""
pypandoc.convert_file(md, 'html', outputfile=str(docs / 'PRD.html'), extra_args=['--standalone', f'--resource-path={docs}', '--metadata', 'lang=id', '-V', f'header-includes=<style>{css}</style>', '--toc', '--toc-depth=2', '-M', 'toc-title=Daftar Isi'])
print('ok')
