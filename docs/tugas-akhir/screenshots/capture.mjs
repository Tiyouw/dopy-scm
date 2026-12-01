// Tangkapan layar untuk laporan/artikel tugas akhir.
// Headless Playwright, Chromium bawaan Playwright saja (tanpa msedge/chrome channel), satu browser.
// Tiap peran memakai context baru, jadi data = seed demo (tanpa data pribadi).
// Pemakaian (dari root repo): BASE=https://scm.tiyoouw.app node docs/tugas-akhir/screenshots/capture.mjs
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.BASE ?? 'https://scm.tiyoouw.app';
const OUT = dirname(fileURLToPath(import.meta.url));
mkdirSync(OUT, { recursive: true });

const DESK = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
const MOB = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const MAX_H = 3200; // potong halaman yang terlalu panjang

const captions = [];
let n = 0;
const errors = [];

async function shot(page, slug, caption, { full = true, el } = {}) {
  n += 1;
  const file = `${String(n).padStart(2, '0')}-${slug}.png`;
  await page.mouse.move(2, 2); // no hover tooltips
  await page.waitForTimeout(700);
  if (el) {
    await el.screenshot({ path: join(OUT, file) });
  } else if (full) {
    // grow the viewport to the content height so the fixed full-height sidebar is drawn all the way down
    const vp = page.viewportSize();
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: vp.width, height: Math.min(Math.max(h, vp.height), MAX_H) });
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT, file) });
    await page.setViewportSize(vp);
  } else {
    await page.screenshot({ path: join(OUT, file) });
  }
  captions.push({ n, file, caption });
  console.log('saved', file);
}

const browser = await chromium.launch({ headless: true });

async function session(role, opts = DESK) {
  const ctx = await browser.newContext({ ...opts, locale: 'id-ID', timezoneId: 'Asia/Jakarta' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${role}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${role}: ${m.text()}`); });
  await page.goto(BASE + '/');
  await page.getByTestId(`login-${role}`).waitFor();
  return { ctx, page };
}

async function login(page, role) {
  await page.getByTestId(`login-${role}`).click();
  await page.getByRole('heading', { name: 'Dashboard' }).waitFor();
}

async function go(page, path, heading) {
  await page.goto(BASE + path);
  if (heading) await page.getByRole('heading', { name: heading }).first().waitFor();
}

// ---------- OWNER (desktop) ----------
{
  const { ctx, page } = await session('owner');
  await shot(page, 'login', 'Halaman login: pilih peran Owner, Staf Produksi/Gudang, atau Kasir dengan satu ketukan', { full: false });
  await login(page, 'owner');
  await shot(page, 'owner-dashboard', 'Dashboard Owner: ringkasan stok per bentuk produk, peringatan titik pesan ulang (ROP) dan umur simpan, serta grafik penjualan mingguan');

  await go(page, '/peramalan', 'Peramalan');
  await page.getByTestId('mape').waitFor();
  await shot(page, 'owner-peramalan-sma4', 'Menu Peramalan: tabel SMA-4 Roast Bean Arabika 200 g sesuai Tabel 2 proposal, dengan MAPE 6,0025% (sangat akurat menurut Lewis, 1982), MAD 1,25 kg, dan ramalan minggu ke-9 sebesar 20,50 kg');
  await page.getByTestId('method-compare-box').locator('summary').click();
  await page.getByTestId('method-compare').waitFor();
  await page.getByTestId('method-compare-box').scrollIntoViewIfNeeded();
  await shot(page, 'owner-peramalan-pembanding', 'Perbandingan akurasi SMA-4 dengan WMA-4 dan SES (hanya pembanding): SMA-4 tetap menjadi metode yang dipakai', { el: page.getByTestId('method-compare-box') });

  await go(page, '/rekomendasi', 'Rekomendasi');
  await page.getByTestId('rec-steps').waitFor();
  await page.getByTestId('info-z').locator('summary').click();
  await shot(page, 'owner-rekomendasi', 'Menu Rekomendasi (Arabika): 11 langkah perhitungan dari ramalan SMA-4, safety stock, dan reorder point sampai kg roast bean yang perlu disangrai dan kg green bean yang perlu dibeli, dengan penjelasan setiap parameter');

  await go(page, '/pemasok', 'Pemasok');
  await shot(page, 'owner-pemasok', 'Menu Pemasok: kinerja sederhana tiap pemasok green bean dan kemasan (persentase biji cacat, ketepatan waktu kirim, tren harga) beserta lead time dan total penerimaan');

  await go(page, '/laporan', 'Laporan');
  await shot(page, 'owner-laporan', 'Menu Laporan: laporan stok, penjualan, peramalan, dan rekomendasi yang dapat diekspor CSV atau dicetak/disimpan sebagai PDF');

  await go(page, '/pengaturan', 'Pengaturan');
  await shot(page, 'owner-pengaturan', 'Menu Pengaturan: parameter produksi (biji cacat sortasi 4%, rendemen sangrai 82%, susut giling 1%, umur simpan), parameter peramalan dan persediaan (z = 1,65, lead time 1 minggu, alpha SES), jenis kopi, kemasan, harga jual, dan pelanggan');
  await ctx.close();
}

// ---------- STAF PRODUKSI/GUDANG (desktop) ----------
{
  const { ctx, page } = await session('produksi');
  await login(page, 'produksi');
  await shot(page, 'produksi-dashboard', 'Dashboard peran Staf Produksi/Gudang: menu dibatasi sesuai tugas (penerimaan, produksi, stok, rekomendasi, pemasok)');

  await go(page, '/penerimaan', 'Penerimaan');
  const form = page.getByTestId('form-penerimaan');
  await form.locator('select[name=supplier]').selectOption({ label: 'KT Argopuro Arabika' });
  await form.locator('input[name=kg]').fill('30');
  await form.locator('input[name=price]').fill('95000');
  const batch = (await form.locator('input[name=batch]').getAttribute('placeholder'))?.trim();
  await form.getByRole('button', { name: 'Simpan penerimaan' }).click();
  await page.getByRole('cell', { name: batch, exact: true }).first().waitFor();
  await shot(page, 'produksi-penerimaan', `Menu Penerimaan: green bean 30 kg dari KT Argopuro Arabika dicatat dengan nomor batch otomatis (${batch}) dan tanggal terima`);

  await go(page, '/produksi', 'Produksi');
  const sort = page.getByTestId('form-sortasi');
  const opt = sort.locator('select[name=lot] option', { hasText: batch });
  await sort.locator('select[name=lot]').selectOption((await opt.getAttribute('value')));
  await sort.locator('input[name=defect]').fill('1.2');
  await sort.getByRole('button', { name: 'Simpan sortasi' }).click();
  await page.getByTestId('prod-result').waitFor();
  await shot(page, 'produksi-sortasi', 'Produksi tahap 1, Sortasi: biji cacat 1,2 kg dibuang dan sisa green bean bersih tercatat per batch');

  await page.getByRole('tab', { name: '2. Sangrai' }).click();
  const sg = page.getByTestId('form-sangrai');
  await sg.locator('input[name=greenKg]').fill('20');
  await sg.getByRole('button', { name: 'Simpan sangrai' }).click();
  await page.getByTestId('prod-result').filter({ hasText: 'RB-' }).waitFor();
  await shot(page, 'produksi-sangrai', 'Produksi tahap 2, Sangrai: 20 kg green bean (dipotong FIFO) menghasilkan 16,40 kg roast bean (yield 82%) dengan nomor batch roast baru');

  await page.getByRole('tab', { name: '3. Giling' }).click();
  const gl = page.getByTestId('form-giling');
  await gl.locator('input[name=roastKg]').fill('3');
  await shot(page, 'produksi-giling', 'Produksi tahap 3, Giling (opsional): roast bean digiling menjadi kopi bubuk dengan susut 1%');

  await page.getByRole('tab', { name: '4. Kemas' }).click();
  const km = page.getByTestId('form-kemas');
  await km.locator('select[name=pack]').selectOption({ label: '200 g' });
  await km.locator('input[name=qty]').fill('50');
  await km.getByRole('button', { name: 'Simpan kemas' }).click();
  await page.getByTestId('prod-result').filter({ hasText: 'PR-' }).waitFor();
  await shot(page, 'produksi-kemas', 'Produksi tahap 4, Kemas: 50 bungkus roast bean Arabika 200 g menjadi batch produk jadi baru');

  await go(page, '/stok?item=' + encodeURIComponent('S|arabika|roast|p200'), 'Stok & Batch');
  await page.getByRole('tab', { name: 'Kartu stok' }).click();
  await page.getByTestId('stock-card').waitFor();
  await shot(page, 'produksi-kartu-stok', 'Kartu stok Roast Bean Arabika 200 g: setiap mutasi (produksi, penjualan, penyesuaian) dengan nomor batch, masuk, keluar, dan saldo');

  await page.getByRole('tab', { name: 'Stock opname' }).click();
  const op = page.getByTestId('form-opname');
  await op.waitFor();
  const optText = await op.locator('select').first().locator('option').first().textContent();
  const sys = Number((/sisa sistem ([\d.,]+)/.exec(optText ?? '')?.[1] ?? '1').replace(/\./g, '').replace(',', '.'));
  await op.locator('input[name=actual]').fill(String(Math.max(0, sys - 1)));
  await op.locator('select[name=reason]').selectOption('Kemasan rusak/bocor');
  await op.getByRole('button').last().click();
  await page.waitForTimeout(800);
  await shot(page, 'produksi-stock-opname', 'Stock opname per batch: selisih stok fisik dan sistem dicatat dengan alasan wajib dan masuk ke kartu stok');
  await ctx.close();
}

// ---------- KASIR (desktop) ----------
{
  const key = 'S|arabika|roast|p200';
  const { ctx, page } = await session('kasir');
  await login(page, 'kasir');
  await shot(page, 'kasir-dashboard', 'Dashboard peran Kasir: akses hanya ke Penjualan dan Stok & Batch');

  await go(page, '/stok?item=' + encodeURIComponent(key), 'Stok & Batch');
  const first = page.getByTestId('batch-table').locator('tr').first();
  const left1 = Number((await first.getByTestId('batch-left').textContent()).replace(/\./g, ''));

  await go(page, '/penjualan', 'Penjualan');
  const tile = page.getByTestId(`sku-${key}`);
  const total = Number(/Stok (\d+) pcs/.exec((await tile.textContent()) ?? '')[1]);
  const qty = Math.min(total, left1 + 3);
  await tile.click();
  await page.getByLabel('Jumlah').fill(String(qty));
  await page.waitForTimeout(400);
  await shot(page, 'kasir-penjualan-keranjang', `Menu Penjualan (POS): kasir memilih Roast Bean Arabika 200 g sebanyak ${qty} bungkus`, { full: false });
  await page.getByTestId('pay').click();
  await page.getByTestId('sale-detail').waitFor();
  await shot(page, 'kasir-penjualan-fifo', 'Detail transaksi: stok dipotong otomatis dari batch tertua lebih dulu (FIFO); setiap batch yang terpotong ditampilkan beserta jumlahnya');

  const firstCut = (await page.getByTestId('sale-detail').locator('span.font-mono.rounded-md').first().textContent()).trim().split(/\s/)[0];
  await page.getByTestId('see-batch').first().click();
  await page.getByRole('heading', { name: 'Stok & Batch' }).waitFor();
  void firstCut;
  await page.getByTestId('batch-table').locator('tr').first().click();
  await page.getByTestId('batch-log').waitFor();
  await shot(page, 'kasir-stok-batch', 'Menu Stok & Batch: urutan batch FIFO dengan kolom Masuk, Terpakai, Sisa, dan riwayat mutasi per batch (termasuk nomor faktur penjualan)');
  await ctx.close();
}

// ---------- MOBILE 390 ----------
{
  const { ctx, page } = await session('owner', MOB);
  await shot(page, 'm-login', 'Tampilan ponsel (390 px): halaman login', { full: false });
  await login(page, 'owner');
  await shot(page, 'm-dashboard', 'Tampilan ponsel: Dashboard Owner', { full: false });
  await go(page, '/peramalan', 'Peramalan');
  await page.getByTestId('mape').waitFor();
  await page.getByTestId('sma-table').scrollIntoViewIfNeeded();
  await shot(page, 'm-peramalan', 'Tampilan ponsel: tabel SMA-4 dan MAPE di menu Peramalan', { full: false });
  await go(page, '/rekomendasi', 'Rekomendasi');
  await shot(page, 'm-rekomendasi', 'Tampilan ponsel: rekomendasi kg sangrai dan pembelian green bean', { full: false });
  await ctx.close();
}
{
  const key = 'S|robusta|roast|p500';
  const { ctx, page } = await session('kasir', MOB);
  await login(page, 'kasir');
  await go(page, '/penjualan', 'Penjualan');
  await page.getByTestId(`sku-${key}`).click();
  await page.getByLabel('Jumlah').fill('2');
  await page.getByTestId('pay').click();
  await page.getByTestId('sale-detail').waitFor();
  await page.waitForTimeout(4000); // let the toast fade
  await page.getByTestId('sale-detail').evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await shot(page, 'm-penjualan-fifo', 'Tampilan ponsel: kasir mencatat penjualan, detail batch FIFO yang terpotong langsung terlihat', { full: false });
  await page.getByTestId('see-batch').first().click();
  await page.getByRole('heading', { name: 'Stok & Batch' }).waitFor();
  await shot(page, 'm-stok-batch', 'Tampilan ponsel: Stok & Batch dengan kolom Terpakai dan Sisa per batch', { full: false });
  await ctx.close();
}

await browser.close();

const md = ['# Daftar Gambar — Tangkapan Layar Dopy SCM', '',
  `Sumber: ${BASE} (data contoh/seed, tanpa data pribadi). Diambil ${new Date().toISOString().slice(0, 10)} dengan Playwright headless (Chromium bawaan), desktop 1440 px dan ponsel 390 px.`, '',
  ...captions.map((c) => `- **Gambar ${c.n}.** ${c.caption}  \n  \`${c.file}\``), ''];
writeFileSync(join(OUT, 'captions.md'), md.join('\n'));
console.log(errors.length ? 'CONSOLE ERRORS:\n' + [...new Set(errors)].join('\n') : 'OK no console errors');
