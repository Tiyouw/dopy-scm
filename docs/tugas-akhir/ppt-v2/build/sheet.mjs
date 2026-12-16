// Contact sheet of slide PNGs: node sheet.mjs out.png 8 9 14 15  (2 columns, 960px per slide)
import { chromium } from '@playwright/test';
import { dirname, join } from 'node:path';
import { writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const D = join(dirname(fileURLToPath(import.meta.url)), '..', 'png');
const [out, ...ns] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1940, height: 600 } });
const tmp = join(D, '_sheet.html');
writeFileSync(tmp, `<body style="margin:0;background:#555;display:grid;grid-template-columns:960px 960px;gap:8px;padding:6px">${ns.map((n) => `<img style="width:960px" src="${pathToFileURL(join(D, `slide-${String(n).padStart(2, '0')}.png`)).href}">`).join('')}</body>`);
await p.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
unlinkSync(tmp);
await p.screenshot({ path: out, fullPage: true });
await b.close();
