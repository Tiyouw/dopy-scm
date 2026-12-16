// Sheet of arbitrary PNG files: node sheet2.mjs out.png a.png b.png ... (2 columns, 960px each)
import { chromium } from '@playwright/test';
import { writeFileSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [out, ...files] = process.argv.slice(2);
const tmp = join(dirname(resolve(out)), '_sheet2.html');
writeFileSync(tmp, `<body style="margin:0;background:#555;display:grid;grid-template-columns:960px 960px;gap:8px;padding:6px">${files.map((f) => `<img style="width:960px" src="${pathToFileURL(resolve(f)).href}">`).join('')}</body>`);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1940, height: 600 } });
await p.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
await p.screenshot({ path: out, fullPage: true });
await b.close(); unlinkSync(tmp);
