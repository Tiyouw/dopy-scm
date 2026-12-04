// Renders the diagram HTML files (and slide HTML) to PNG with Playwright's bundled headless Chromium.
// Usage: node docs/tugas-akhir/gambar/render.mjs alur-rantai-pasok alur-sistem
import { chromium } from '@playwright/test';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({ headless: true });
const p = await b.newPage({ deviceScaleFactor: 2 });
for (const f of process.argv.slice(2)) {
  await p.goto(pathToFileURL(join(D, f + '.html')).href);
  await p.locator('#d').screenshot({ path: join(D, f + '.png') });
  console.log('rendered', f);
}
await b.close();
