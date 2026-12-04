// Makes screen-sized crops (top 1440x900) of tall full-page screenshots for the slides.
// Headless bundled Chromium only. Usage (repo root): node docs/tugas-akhir/screenshots/crop.mjs 02-owner-dashboard 04-owner-rekomendasi
import { chromium } from '@playwright/test';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({ headless: true });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const f of process.argv.slice(2)) {
  await p.goto(pathToFileURL(join(D, f + '.png')).href);
  await p.evaluate(() => { document.body.style.cssText = 'margin:0;background:#fff;display:block'; const i = document.querySelector('img'); i.style.cssText = 'display:block;margin:0;width:auto;height:auto;max-width:none;max-height:none;cursor:default'; });
  await p.waitForTimeout(200);
  await p.screenshot({ path: join(D, 'crop', f + '.png'), clip: { x: 0, y: 0, width: 1440, height: 900 } });
  console.log('cropped', f);
}
await b.close();
