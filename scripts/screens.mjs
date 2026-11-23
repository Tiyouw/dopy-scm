// Visits every page at 390 and 1440 px, reports console errors and horizontal overflow,
// and saves screenshots to OUT (default docs/screenshots). Usage: BASE=http://localhost:4173 node scripts/screens.mjs
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const BASE = process.env.BASE ?? 'http://localhost:4173';
const OUT = process.env.OUT ?? 'docs/screenshots';
mkdirSync(OUT, { recursive: true });
const pages = ['/', '/penjualan', '/penerimaan', '/produksi', '/stok', '/peramalan', '/rekomendasi', '/pemasok', '/laporan', '/pengaturan'];
const browser = await chromium.launch();
let problems = 0;
for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: tag === 'm' ? 2 : 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto(BASE + '/');
  await page.getByTestId('login-owner').click().catch(() => {});
  if (tag === 'd') await page.screenshot({ path: `${OUT}/login-${tag}.png` }).catch(() => {});
  for (const p of pages) {
    await page.goto(BASE + p);
    await page.waitForTimeout(900);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) { problems++; console.log(`OVERFLOW ${tag} ${p}: ${over}px`); }
    const name = p === '/' ? 'dashboard' : p.slice(1);
    await page.screenshot({ path: `${OUT}/${name}-${tag}.png`, fullPage: tag === 'd' });
  }
  if (errors.length) { problems += errors.length; console.log(tag, [...new Set(errors)].join('\n')); }
  await ctx.close();
}
// login screen
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const pg = await ctx.newPage();
await pg.goto(BASE + '/');
await pg.screenshot({ path: `${OUT}/login-d.png` });
await browser.close();
console.log(problems ? `PROBLEMS: ${problems}` : 'OK: no console errors, no horizontal overflow');
