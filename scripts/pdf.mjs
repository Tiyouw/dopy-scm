// Prints docs/PRD.html to docs/PRD.pdf with Playwright's bundled Chromium.
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(resolve('docs/PRD.html')).href, { waitUntil: 'load' });
await page.addStyleTag({ content: 'header#title-block-header{text-align:center;margin-bottom:18px} .subtitle{font-size:13pt;color:#9a5423} nav#TOC{page-break-after:always}' });
await page.pdf({ path: 'docs/PRD.pdf', format: 'A4', margin: { top: '16mm', bottom: '16mm', left: '16mm', right: '16mm' }, printBackground: true,
  displayHeaderFooter: true, headerTemplate: '<span></span>',
  footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888">PRD Dopy SCM · Kelompok 3 · <span class="pageNumber"></span>/<span class="totalPages"></span></div>' });
await browser.close();
console.log('pdf ok');
