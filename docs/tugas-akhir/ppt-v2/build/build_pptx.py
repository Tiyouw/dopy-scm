"""Builds ../ppt-redesign.pptx from layout.json (measured by export_layout.mjs from slides.html).

Every element becomes a native, editable PowerPoint object at the measured position:
text boxes (Plus Jakarta Sans, runs with bold/colour), rounded rectangles, pictures (screenshots, UML,
the supply-chain figure, Lucide icons as PNG), real tables and a real line chart. 1 px = 9525 EMU, 1 px = 0.75 pt.
Usage (from this folder): python build_pptx.py
"""
import copy
import json
from pathlib import Path

from lxml import etree
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION, XL_MARKER_STYLE
from pptx.enum.dml import MSO_LINE_DASH_STYLE
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Pt

HERE = Path(__file__).parent
FONT = 'Plus Jakarta Sans'
NAT = 1.2  # line spacing is written as a multiple of the font's natural line height (Google Slides measured 1.2 em for Plus Jakarta Sans)
L = json.loads((HERE / 'layout.json').read_text(encoding='utf-8'))


def E(v):
    return Emu(int(round(v * 9525)))


def rgb(h):
    return RGBColor.from_string(h.upper())


ALIGN = {'left': PP_ALIGN.LEFT, 'start': PP_ALIGN.LEFT, 'center': PP_ALIGN.CENTER, 'right': PP_ALIGN.RIGHT, 'end': PP_ALIGN.RIGHT}


def style_run(r, run, upper=False):
    r.text = run['t'].upper() if upper else run['t']
    f = r.font
    f.name = FONT
    f.size = Pt(round(run['size'] * 0.75 * 2) / 2)
    f.bold = run['bold']
    f.italic = run.get('italic', False)
    f.color.rgb = rgb(run['color'])
    rpr = r._r.get_or_add_rPr()
    for tag in ('a:ea', 'a:cs'):  # same face for all scripts
        el = rpr.find(qn(tag))
        if el is None:
            el = etree.SubElement(rpr, qn(tag))
        el.set('typeface', FONT)


def no_line(shape):
    shape.line.fill.background()


def add_text(sl, e):
    single = len(e['paras']) == 1 and e['h'] <= e['lh'] * 1.5
    # a hair of room against rounding (widths in Google Slides match Chromium); one-line labels get much more,
    # because Slides spaces letter-spaced labels wider and wraps them even with wrapping off
    pad = max(40, e['w'] * 0.3) if single else 3
    x = e['x'] - (pad if e['align'] in ('right', 'end') else pad / 2 if e['align'] == 'center' else 0)
    tb = sl.shapes.add_textbox(E(x), E(e['y']), E(e['w'] + pad), E(e['h']))
    tf = tb.text_frame
    tf.word_wrap = not single  # one-line labels must never wrap in another renderer
    tf.auto_size = None
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.TOP
    for i, para in enumerate(e['paras']):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = ALIGN.get(e['align'], PP_ALIGN.LEFT)
        p.line_spacing = round(e['lh'] / (max(r['size'] for r in para) * NAT), 3)
        for run in para:
            r = p.add_run()
            style_run(r, run)
            if e.get('ls'):
                r._r.get_or_add_rPr().set('spc', str(int(e['ls'] * 0.75 * 100)))


def add_rect(sl, e):
    rounded = e['r'] > 0.5
    shp = sl.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE, E(e['x']), E(e['y']), E(e['w']), E(e['h']))
    if rounded:
        shp.adjustments[0] = min(0.5, e['r'] / max(1.0, min(e['w'], e['h'])))
    if e['fill']:
        shp.fill.solid(); shp.fill.fore_color.rgb = rgb(e['fill'])
    else:
        shp.fill.background()
    if e['line'] and e['lw'] > 0:
        shp.line.color.rgb = rgb(e['line']); shp.line.width = Pt(e['lw'] * 0.75)
    else:
        no_line(shp)
    shp.shadow.inherit = False
    shp.text_frame.text = ''


def cell_border(cell, side, color, width_px):
    tcPr = cell._tc.get_or_add_tcPr()
    tag = {'L': 'a:lnL', 'R': 'a:lnR', 'T': 'a:lnT', 'B': 'a:lnB'}[side]
    for old in tcPr.findall(qn(tag)):
        tcPr.remove(old)
    ln = etree.SubElement(tcPr, qn(tag))
    if color and width_px > 0:
        ln.set('w', str(int(width_px * 9525)))
        sf = etree.SubElement(ln, qn('a:solidFill'))
        c = etree.SubElement(sf, qn('a:srgbClr')); c.set('val', color.upper())
    else:
        ln.set('w', '0')
        etree.SubElement(ln, qn('a:noFill'))
    # schema order: lnL lnR lnT lnB ... fill: move fill elements after borders
    for f in [c for c in tcPr if c.tag in (qn('a:solidFill'), qn('a:noFill'))]:
        tcPr.remove(f); tcPr.append(f)


def add_table(sl, e):
    rows = e['rows']
    nr, nc = len(rows), len(rows[0]['cells'])
    gf = sl.shapes.add_table(nr, nc, E(e['x']), E(e['y']), E(e['w']), E(sum(r['h'] for r in rows)))
    tbl = gf.table
    tbl.first_row = False; tbl.horz_banding = False
    # drop the theme table style so nothing is coloured behind our cells
    tblPr = gf._element.graphic.graphicData.tbl.tblPr
    for s in tblPr.findall(qn('a:tableStyleId')):
        tblPr.remove(s)
    for ci, c in enumerate(rows[0]['cells']):
        tbl.columns[ci].width = E(c['w'])
    for ri, row in enumerate(rows):
        tbl.rows[ri].height = E(row['h'])
        for ci, c in enumerate(row['cells']):
            cell = tbl.cell(ri, ci)
            cell.fill.solid(); cell.fill.fore_color.rgb = rgb('ffffff')
            cell.margin_left = cell.margin_right = E(8); cell.margin_top = cell.margin_bottom = 0
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            p = cell.text_frame.paragraphs[0]
            p.alignment = ALIGN.get(c['align'], PP_ALIGN.LEFT)
            r = p.add_run()
            style_run(r, {'t': c['text'], 'size': c['size'], 'bold': c['bold'], 'color': c['color']}, upper=c['upper'])
            for side in 'LRT':
                cell_border(cell, side, None, 0)
            cell_border(cell, 'B', c['line'], c['lw'])


def add_chart(sl, e):
    d = e['data']
    cd = CategoryChartData()
    cd.categories = d['cats']
    for s in d['series']:
        cd.add_series(s['name'], s['values'])
    gf = sl.shapes.add_chart(XL_CHART_TYPE.LINE_MARKERS, E(e['x']), E(e['y']), E(e['w']), E(e['h']), cd)
    ch = gf.chart
    ch.has_legend = True; ch.legend.position = XL_LEGEND_POSITION.TOP; ch.legend.include_in_layout = False
    ch.legend.font.size = Pt(12); ch.legend.font.bold = True; ch.legend.font.name = FONT
    ch.font.size = Pt(12); ch.font.name = FONT; ch.font.color.rgb = rgb('6f5f54')
    va = ch.value_axis
    va.minimum_scale, va.maximum_scale, va.major_unit = d['min'], d['max'], 2
    va.has_major_gridlines = True
    va.major_gridlines.format.line.color.rgb = rgb('ece3d7')
    va.format.line.fill.background()
    ch.category_axis.format.line.color.rgb = rgb('dfd2c1')
    for s, spec in zip(ch.plots[0].series, d['series']):
        s.smooth = False
        s.format.line.color.rgb = rgb(spec['color']); s.format.line.width = Pt(2.25)
        if spec['dash']:
            s.format.line.dash_style = MSO_LINE_DASH_STYLE.DASH
        s.marker.style = XL_MARKER_STYLE.CIRCLE; s.marker.size = 6
        s.marker.format.fill.solid(); s.marker.format.fill.fore_color.rgb = rgb(spec['color'])
        s.marker.format.line.color.rgb = rgb(spec['color'])
    # gaps for missing weeks (not zero)
    plot = ch._chartSpace.find('.//' + qn('c:plotArea')).getparent()
    dg = plot.find(qn('c:dispBlanksAs'))
    if dg is None:
        dg = etree.SubElement(plot, qn('c:dispBlanksAs'))
    dg.set('val', 'gap')


prs = Presentation()
prs.slide_width, prs.slide_height = E(1280), E(720)
blank = prs.slide_layouts[6]
for s in L:
    sl = prs.slides.add_slide(blank)
    sl.background.fill.solid(); sl.background.fill.fore_color.rgb = rgb(s['bg'] or 'f6f1ea')
    for e in s['els']:
        k = e['k']
        if k == 'rect':
            add_rect(sl, e)
        elif k == 'text':
            add_text(sl, e)
        elif k == 'img':
            sl.shapes.add_picture(str((HERE / e['src']).resolve()), E(e['x']), E(e['y']), E(e['w']), E(e['h']))
        elif k == 'icon':
            sl.shapes.add_picture(str(HERE / 'icons' / f"{e['id']}.png"), E(e['x']), E(e['y']), E(e['w']), E(e['h']))
        elif k == 'table':
            add_table(sl, e)
        elif k == 'chart':
            add_chart(sl, e)
prs.core_properties.title = 'Sistem Informasi Persediaan Berbasis Web dengan Metode FIFO dan Peramalan SMA (Kelompok 3)'
prs.core_properties.author = 'Kelompok 3'
out = HERE.parent / 'ppt-redesign.pptx'
prs.save(str(out))
print(f'saved {out.name}: {len(L)} slides')
