// Checks visual-simpangan-baku.html in Playwright's bundled Chromium (never msedge) at 1440 and 390 px:
// the numbers of every step, no horizontal scroll, no JS errors, and the interactive mode.
// Usage (repo root): CHROMIUM_PATH=... node docs/tugas-akhir/contekan/uji-visual-simpangan-baku.mjs [shotDir]
import { chromium } from '@playwright/test';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url));
const URL = pathToFileURL(join(D, 'visual-simpangan-baku.html')).href;
const SHOTS = process.argv[2];
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  ok   ' : '  FAIL ') + msg); if (!cond) fails++; };

for (const [w, h] of [[1440, 900], [390, 844]]) {
  console.log(`\n== ${w} px ==`);
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto(URL);
  const t = id => p.locator('#' + id).innerText();
  const noScroll = async () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  const shot = async n => { if (SHOTS) { await p.waitForTimeout(2600); await p.screenshot({ path: join(SHOTS, `w${w}-langkah${n}.png`), fullPage: true }); } };

  // step 1
  ok((await t('s1div')) === '160 ÷ 8' && (await t('s1mean')) === '20', `L1 rata-rata: ${await t('s1div')} = ${await t('s1mean')}`);
  ok((await p.locator('#fig1 rect.bar').count()) === 8, 'L1 8 batang');
  ok(await noScroll(), 'L1 tanpa scroll horizontal'); await shot(1);
  // step 2
  await p.click('#next');
  ok((await t('s2list')) === '0 + (−2) + 1 + (−1) + 2 + 0 + (−1) + 1' && (await t('s2sum')) === '0', `L2 selisih: ${await t('s2list')} = ${await t('s2sum')}`);
  ok((await p.locator('#fig2 line[marker-end]').count()) === 6, 'L2 6 panah (2 minggu selisih 0)');
  ok(await noScroll(), 'L2 tanpa scroll horizontal'); await shot(2);
  // step 3
  await p.click('#next');
  ok((await t('s3list')) === '0 + 4 + 1 + 1 + 4 + 0 + 1 + 1' && (await t('s3sum')) === '12', `L3 kuadrat: ${await t('s3list')} = ${await t('s3sum')}`);
  ok(await noScroll(), 'L3 tanpa scroll horizontal'); await shot(3);
  // step 4
  await p.click('#next');
  ok((await t('s4var')) === '1,714' && (await t('s4varn')) === '1,5', `L4 varians n−1 ${await t('s4var')}, n ${await t('s4varn')}`);
  ok(await noScroll(), 'L4 tanpa scroll horizontal'); await shot(4);
  // step 5
  await p.click('#next');
  ok((await t('s5sd')) === '1,309' && (await t('s5sdn')) === '1,225', `L5 σ ${await t('s5sd')} (bagi n: ${await t('s5sdn')})`);
  ok((await t('s5lo')) === '18,69' && (await t('s5hi')) === '21,31' && (await t('s5in')) === '6', `L5 pita ${await t('s5lo')}–${await t('s5hi')}, di dalam ${await t('s5in')} dari 8`);
  ok(await noScroll(), 'L5 tanpa scroll horizontal'); await shot(5);
  // step 6
  await p.click('#next');
  ok((await t('s6ss')) === '2,16' && (await t('s6rop')) === '22,16', `L6 SS ${await t('s6ss')}, ROP ${await t('s6rop')}`);
  ok((await p.locator('#fig6 line.ropline').count()) === 1, 'L6 garis ROP ada');
  ok(await noScroll(), 'L6 tanpa scroll horizontal'); await shot(6);
  // step 7
  await p.click('#next');
  const k = await t('kalimat');
  ok(k.includes('σ = 1,309 kg') && k.includes('2,16 kg') && k.includes('22,16 kg'), 'L7 kalimat dosen memuat 1,309 / 2,16 / 22,16');
  ok(await noScroll(), 'L7 tanpa scroll horizontal'); await shot(7);
  // step 8: interactive
  await p.click('#next');
  ok((await p.locator('#next').isDisabled()), 'L8 tombol Lanjut mati di langkah terakhir');
  const cell = kk => p.locator(`#t8 td[data-k="${kk}"]`).innerText();
  ok((await cell('sd')) === '1,309', `L8 awal σ ${await cell('sd')}`);
  await p.click('#unstable');
  const ref = await p.evaluate(() => { const S = compute([10, 30, 15, 25, 12, 28, 18, 22]); return S; });
  ok((await cell('sd')) === '7,426' && (await cell('ss')) === '12,25' && (await cell('rop')) === '32,25', `L8 tidak stabil: σ ${await cell('sd')}, SS ${await cell('ss')}, ROP ${await cell('rop')} (ref σ ${ref.sd.toFixed(4)})`);
  ok(await noScroll(), 'L8 tanpa scroll horizontal'); await shot('8-tidak-stabil');
  // the other steps follow the new data
  await p.click('#dots button:nth-child(5)');
  ok((await t('s5sd')) === '7,426', `L5 ikut berubah: σ ${await t('s5sd')}`);
  ok((await p.locator('#src').innerText()).includes('diubah'), 'penanda "data diubah" muncul');
  // type one value by hand: week 1 = 24 -> mean 20,5
  await p.click('#dots button:nth-child(8)');
  await p.click('#reset');
  await p.locator('#inputs input').first().fill('24');
  const want = await p.evaluate(() => { const S = compute([24, 18, 21, 19, 22, 20, 19, 21]); return { m: S.mean, sd: S.sd }; });
  ok((await cell('mean')) === '20,5', `ketik M1 = 24: d̄ ${await cell('mean')}, σ ${await cell('sd')} (ref ${want.sd.toFixed(4)})`);
  await p.click('#dots button:nth-child(1)');
  ok((await t('s1div')) === '164 ÷ 8', `L1 ikut berubah: ${await t('s1div')}`);
  // invalid input keeps the last good numbers
  await p.click('#dots button:nth-child(8)');
  await p.locator('#inputs input').nth(1).fill('abc');
  ok((await t('err')).length > 0 && (await cell('mean')) === '20,5', 'input salah: pesan muncul, hitungan tetap');
  // decimal comma
  await p.locator('#inputs input').nth(1).fill('18,5');
  ok((await cell('mean')) === '20,563', `koma desimal: d̄ ${await cell('mean')}`);
  await p.click('#reset');
  ok((await cell('sd')) === '1,309' && (await p.locator('#src').innerText()) === 'Tabel 2', 'Kembalikan ke Tabel 2: σ 1,309 lagi');
  ok(errors.length === 0, 'tanpa error JS' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await p.close();
}
await b.close();
console.log(fails ? `\n${fails} GAGAL` : '\nsemua lolos');
process.exit(fails ? 1 : 0);
