// Renders ppt-preview/slides.html to one PNG per slide with Playwright's bundled headless Chromium (CHROMIUM_PATH = other headless_shell, optional),
// and reports text boxes whose content overflows their box.
// Usage (from repo root): node docs/tugas-akhir/render_ppt.mjs
import { chromium } from '@playwright/test';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = join(dirname(fileURLToPath(import.meta.url)), 'ppt-preview');
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await p.goto(pathToFileURL(join(D, 'slides.html')).href);
await p.waitForLoadState('networkidle');
const over = await p.evaluate(() => [...document.querySelectorAll('[data-chk]')]
  .filter((e) => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2)
  .map((e) => `${e.closest('.s').id}: "${e.textContent.slice(0, 50)}" (${e.scrollHeight}>${e.clientHeight})`));
const n = await p.locator('.s').count();
for (let i = 1; i <= n; i++) await p.locator(`#s${i}`).screenshot({ path: join(D, `slide-${String(i).padStart(2, '0')}.png`) });
await b.close();
console.log(`rendered ${n} slides`);
console.log(over.length ? 'OVERFLOW:\n' + over.join('\n') : 'no text overflow');
