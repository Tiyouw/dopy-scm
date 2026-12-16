// Measures build/slides.html in Playwright's bundled headless Chromium and writes:
//   build/layout.json      every exported element (box, style, text runs) per slide, for build_pptx.py
//   build/icons/*.png      Lucide icons rasterised (transparent) for the pptx
//   ../png/slide-NN.png    one PNG per slide (visual check, canvas)
// and checks: text overflow, text boxes overlapping, text outside the slide, font size (body >= 24px, .cap >= 16px),
// contrast (>= 4.5:1, >= 3:1 for >= 24px bold / 32px).
// Usage (repo root): CHROMIUM_PATH=... node docs/tugas-akhir/ppt-v2/build/export_layout.mjs
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url));
const PNG = join(D, '..', 'png');
mkdirSync(PNG, { recursive: true });
mkdirSync(join(D, 'icons'), { recursive: true });
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
await p.goto(pathToFileURL(join(D, 'slides.html')).href, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
const fontOk = await p.evaluate(() => document.fonts.check('700 24px "Plus Jakarta Sans"') && [...document.fonts].some((f) => f.family.includes('Plus Jakarta') && f.status === 'loaded'));
if (!fontOk) { console.error('Plus Jakarta Sans did not load'); process.exit(1); }

// preview of native charts (the pptx gets a real chart from the same data)
await p.evaluate(() => {
  for (const el of document.querySelectorAll('.CH')) {
    const d = JSON.parse(el.dataset.chart), W = el.clientWidth, H = el.clientHeight;
    const L = 40, B = 30, T = 34, px = (i) => L + i * (W - L - 16) / (d.cats.length - 1), py = (v) => T + (d.max - v) / (d.max - d.min) * (H - T - B);
    let g = '';
    for (let v = d.min + 1; v <= d.max; v += 2) g += `<line x1="${L}" x2="${W - 8}" y1="${py(v)}" y2="${py(v)}" stroke="#ece3d7"/><text x="${L - 8}" y="${py(v) + 5}" text-anchor="end" font-size="16" fill="#6f5f54">${v}</text>`;
    d.cats.forEach((c, i) => { g += `<text x="${px(i)}" y="${H - 8}" text-anchor="middle" font-size="16" fill="#6f5f54">${c}</text>`; });
    d.series.forEach((s, si) => {
      const pts = s.values.map((v, i) => (v == null ? null : `${px(i)},${py(v)}`)).filter(Boolean).join(' ');
      g += `<polyline fill="none" stroke="#${s.color}" stroke-width="3" ${s.dash ? 'stroke-dasharray="8 6"' : ''} points="${pts}"/>`;
      s.values.forEach((v, i) => { if (v != null) g += `<circle cx="${px(i)}" cy="${py(v)}" r="4" fill="#${s.color}"/>`; });
      g += `<rect x="${L + si * 150}" y="8" width="18" height="4" fill="#${s.color}"/><text x="${L + si * 150 + 24}" y="15" font-size="16" font-weight="700" fill="#2b1d16">${s.name}</text>`;
    });
    el.innerHTML = `<svg width="${W}" height="${H}">${g}</svg>`;
  }
});

const data = await p.evaluate(() => {
  const hex = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; if (m.length > 3 && +m[3] === 0) return null; return m.slice(0, 3).map((x) => (+x).toString(16).padStart(2, '0')).join(''); };
  const lum = (h) => { const v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const slides = [], issues = [];
  for (const s of document.querySelectorAll('.s')) {
    const o = s.getBoundingClientRect(), box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    const els = [], texts = [];
    const sid = s.id;
    const bgAt = (e) => { // nearest painted background behind the element
      for (let a = e; a && a !== document.body; a = a.parentElement) { const h = hex(getComputedStyle(a).backgroundColor); if (h) return h; }
      return 'f6f1ea';
    };
    let iconN = 0;
    for (const e of s.querySelectorAll('.R,.T,.I,.ic,.TB,.CH')) {
      const cs = getComputedStyle(e), bx = box(e);
      if ((e.classList.contains('R') || e.classList.contains('I')) && s.querySelector('.foot') && e.closest('.bd') && bx.y + bx.h > 678) issues.push(`${sid}: box runs into the footer (${Math.round(bx.y + bx.h)})`);
      if (e.classList.contains('R')) {
        const fill = hex(cs.backgroundColor), line = parseFloat(cs.borderTopWidth) > 0 ? hex(cs.borderTopColor) : null;
        if (fill || line) els.push({ k: 'rect', ...bx, fill, line, lw: parseFloat(cs.borderTopWidth) || 0, r: parseFloat(cs.borderTopLeftRadius) || 0 });
      }
      if (e.classList.contains('I')) els.push({ k: 'img', ...bx, src: e.getAttribute('src') });
      if (e.classList.contains('ic')) { const id = `${sid}-${++iconN}`; e.dataset.png = id; els.push({ k: 'icon', ...bx, id }); }
      if (e.classList.contains('CH')) els.push({ k: 'chart', ...bx, data: JSON.parse(e.dataset.chart) });
      if (e.classList.contains('TB')) {
        const rows = [...e.rows].map((tr) => ({ h: tr.getBoundingClientRect().height, cells: [...tr.cells].map((c) => { const st = getComputedStyle(c); return {
          text: c.textContent.trim(), w: c.getBoundingClientRect().width, size: parseFloat(st.fontSize), bold: +st.fontWeight >= 600,
          color: hex(st.color), align: st.textAlign, upper: st.textTransform === 'uppercase', line: hex(st.borderBottomColor), lw: parseFloat(st.borderBottomWidth) || 0 }; }) }));
        els.push({ k: 'table', ...bx, rows });
        for (const c of e.querySelectorAll('td,th')) { const st = getComputedStyle(c); const fs = parseFloat(st.fontSize); const cap = c.classList.contains('cap');
          if (fs < (cap ? 16 : 24)) issues.push(`${sid}: table text ${fs}px < ${cap ? 16 : 24}px: "${c.textContent.trim()}"`);
          const cr = ratio(hex(st.color), bgAt(c)); if (cr < 4.5) issues.push(`${sid}: table contrast ${cr.toFixed(2)} "${c.textContent.trim()}"`); }
      }
      if (e.classList.contains('T')) {
        // paragraphs and runs
        const paras = [[]];
        const walk = (n) => {
          for (const c of n.childNodes) {
            if (c.nodeType === 3) { const t = c.textContent.replace(/\s+/g, ' '); if (t) { const st = getComputedStyle(c.parentElement);
              paras[paras.length - 1].push({ t, size: parseFloat(st.fontSize), bold: +st.fontWeight >= 600, italic: st.fontStyle === 'italic', color: hex(st.color) }); } }
            else if (c.nodeName === 'BR') paras.push([]);
            else if (c.nodeType === 1 && !c.classList.contains('T')) walk(c);
          }
        };
        walk(e);
        const ps = paras.map((runs) => { if (runs.length) { runs[0].t = runs[0].t.replace(/^ /, ''); runs[runs.length - 1].t = runs[runs.length - 1].t.replace(/ $/, ''); } return runs.filter((r) => r.t); }).filter((r) => r.length);
        if (!ps.length) continue;
        const lh = parseFloat(cs.lineHeight);
        els.push({ k: 'text', ...bx, paras: ps, align: cs.textAlign, lh, ls: parseFloat(cs.letterSpacing) || 0 });
        texts.push({ e, bx });
        // checks
        if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) issues.push(`${sid}: overflow "${e.textContent.trim().slice(0, 50)}"`);
        const box0 = e.parentElement.closest('.R');
        if (box0) { const q = box(box0); if (bx.x < q.x - 1 || bx.y < q.y - 1 || bx.x + bx.w > q.x + q.w + 1 || bx.y + bx.h > q.y + q.h + 1) issues.push(`${sid}: sticks out of its box "${e.textContent.trim().slice(0, 50)}"`); }
        if (!e.classList.contains('foot') && !e.classList.contains('pno') && s.querySelector('.foot') && bx.y + bx.h > 678) issues.push(`${sid}: runs into the footer "${e.textContent.trim().slice(0, 50)}"`);
        if (bx.x < 0 || bx.y < 0 || bx.x + bx.w > 1280.5 || bx.y + bx.h > 720.5) issues.push(`${sid}: outside slide "${e.textContent.trim().slice(0, 50)}"`);
        const cap = e.classList.contains('cap') || e.closest('.cap');
        for (const r of ps.flat()) {
          if (r.size < (cap ? 16 : 24)) issues.push(`${sid}: ${r.size}px < ${cap ? 16 : 24}px: "${r.t.slice(0, 40)}"`);
          const cr = ratio(r.color, bgAt(e)), large = r.size >= 32 || (r.size >= 24 && r.bold);
          if (cr < (large ? 3 : 4.5)) issues.push(`${sid}: contrast ${cr.toFixed(2)} "${r.t.slice(0, 40)}"`);
        }
      }
    }
    // text boxes that touch each other (ignore nesting)
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], c = texts[j];
      if (a.e.contains(c.e) || c.e.contains(a.e)) continue;
      const ix = Math.min(a.bx.x + a.bx.w, c.bx.x + c.bx.w) - Math.max(a.bx.x, c.bx.x), iy = Math.min(a.bx.y + a.bx.h, c.bx.y + c.bx.h) - Math.max(a.bx.y, c.bx.y);
      if (ix > 1 && iy > 1) issues.push(`${sid}: overlap "${a.e.textContent.trim().slice(0, 30)}" / "${c.e.textContent.trim().slice(0, 30)}"`);
    }
    slides.push({ id: sid, bg: hex(getComputedStyle(s).backgroundColor), els });
  }
  return { slides, issues };
});

const n = await p.locator('.s').count();
for (let i = 1; i <= n; i++) await p.locator(`#s${i}`).screenshot({ path: join(PNG, `slide-${String(i).padStart(2, '0')}.png`) });
await p.setViewportSize({ width: 1280, height: 720 });
const icons = await p.locator('[data-png]').all();
const ip = await b.newPage({ deviceScaleFactor: 6 });
for (const el of icons) {
  const id = await el.getAttribute('data-png');
  const { svg, color } = await el.evaluate((e) => ({ svg: e.outerHTML, color: getComputedStyle(e).color }));
  await ip.setContent(`<body style="margin:0;background:transparent"><div style="width:24px;height:24px;color:${color}">${svg.replace(/class="[^"]*"/, 'style="width:24px;height:24px;display:block"')}</div></body>`);
  await ip.locator('div').screenshot({ path: join(D, 'icons', `${id}.png`), omitBackground: true });
}
await b.close();
writeFileSync(join(D, 'layout.json'), JSON.stringify(data.slides));
console.log(`${n} slides, ${icons.length} icons`);
console.log(data.issues.length ? 'ISSUES:\n' + data.issues.join('\n') : 'checks: no overflow, no overlap, sizes and contrast ok');
