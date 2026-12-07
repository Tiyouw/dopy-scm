// Exports ppt-preview/slides.html (same spec as ppt-draft.pptx) to ppt-draft.pdf with headless bundled Chromium.
// Usage (repo root): node docs/tugas-akhir/ppt_pdf.mjs
import { chromium } from '@playwright/test';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await b.newPage();
await p.goto(pathToFileURL(join(D, 'ppt-preview', 'slides.html')).href);
await p.waitForLoadState('networkidle');
await p.addStyleTag({ content: '@page{size:1280px 720px;margin:0} body{background:#fff} .s{margin:0!important;page-break-after:always;break-after:page}' });
await p.pdf({ path: join(D, 'ppt-draft.pdf'), width: '1280px', height: '720px', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
await b.close();
console.log('saved ppt-draft.pdf');
