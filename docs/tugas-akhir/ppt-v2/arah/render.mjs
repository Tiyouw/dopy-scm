// Renders arah.html slides (#A1..#C3) to PNG with Playwright's bundled headless Chromium; reports overflow.
// Usage (repo root): node docs/tugas-akhir/ppt-v2/arah/render.mjs
import { chromium } from '@playwright/test';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
await p.goto(pathToFileURL(join(D, 'arah.html')).href, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
const issues = await p.evaluate(() => {
  const out = [];
  for (const s of document.querySelectorAll('.s')) {
    const r = s.getBoundingClientRect();
    for (const e of s.querySelectorAll('*')) {
      const q = e.getBoundingClientRect();
      if (!q.width || e.closest('.shot,.phone,.laptop,.grain')) continue;
      if (q.right > r.right + 1 || q.bottom > r.bottom + 1) out.push(`${s.id}: ${e.tagName}.${e.className} "${(e.textContent||'').trim().slice(0,40)}" ${Math.round(q.right-r.left)}x${Math.round(q.bottom-r.top)}`);
      if (e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflow !== 'visible') out.push(`${s.id}: clipped ${e.className}`);
    }
  }
  return out;
});
for (const id of ['A1','A2','A3','B1','B2','B3','C1','C2','C3']) await p.locator('#' + id).screenshot({ path: join(D, `${id}.png`) });
await b.close();
console.log(issues.length ? issues.join('\n') : 'no overflow');
