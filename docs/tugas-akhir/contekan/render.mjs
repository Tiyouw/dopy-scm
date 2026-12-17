// Prints build/*.html to ../*.pdf with Playwright's bundled Chromium (never msedge) and checks that no text
// is clipped: elements wider than their box, or content running past the page width.
// Usage (repo root): CHROMIUM_PATH=... node docs/tugas-akhir/contekan/render.mjs
import { chromium } from '@playwright/test';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await b.newPage();
let bad = 0;
for (const name of ['contekan-materi-scm', 'dopy-x-scm-101']) {
  await p.goto(pathToFileURL(join(D, 'build', `${name}.html`)).href);
  await p.emulateMedia({ media: 'print' });
  const issues = await p.evaluate(() => {
    const out = [];
    // A4 printable width at 96 dpi is about 700-730 px; check against body width
    const W = document.body.clientWidth;
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect();
      if (r.right > W + 1) out.push(`past page edge: <${e.tagName.toLowerCase()}> "${e.textContent.trim().slice(0, 50)}"`);
      if (['TD', 'TH', 'P', 'LI'].includes(e.tagName) && e.scrollWidth > e.clientWidth + 1) out.push(`clipped: "${e.textContent.trim().slice(0, 50)}"`);
    }
    return out;
  });
  await p.pdf({ path: join(D, `${name}.pdf`), format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log(name, issues.length ? 'ISSUES:\n  ' + issues.slice(0, 20).join('\n  ') : 'no clipped text');
  bad += issues.length;
}
await b.close();
process.exit(bad ? 1 : 0);
