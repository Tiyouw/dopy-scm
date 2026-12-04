import { expect, test, type Page } from '@playwright/test';

/** Collects console errors and page errors for a page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

test('K1: data made in an earlier week is rebuilt, with a notice, and Tabel 2 stays right', async ({ page }) => {
  const errors = watchErrors(page);
  const now = new Date();
  const past = new Date(now.getTime() - 21 * 86400000);
  await page.clock.install({ time: past });
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await page.goto('/peramalan');
  await expect(page.getByTestId('mape')).toHaveText('6,0025%');
  await expect(page.getByTestId('seed-notice')).toHaveCount(0);

  // three weeks later, the same browser opens the app again
  await page.clock.setSystemTime(now);
  await page.reload();
  await expect(page.getByTestId('seed-notice')).toBeVisible();
  await expect(page.getByTestId('seed-notice')).toContainText('Data contoh diperbarui');
  await expect(page.getByTestId('mape')).toHaveText('6,0025%');
  await expect(page.getByTestId('next-forecast')).toHaveText('20,50');
  await page.getByRole('button', { name: 'Tutup pemberitahuan' }).click();
  await expect(page.getByTestId('seed-notice')).toHaveCount(0);

  // the stored copy is the fresh one: another reload shows no notice and the same numbers
  await page.reload();
  await expect(page.getByTestId('mape')).toHaveText('6,0025%');
  await expect(page.getByTestId('seed-notice')).toHaveCount(0);
  const seedRef = await page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        const r = indexedDB.open('dopy-scm');
        r.onsuccess = () => {
          const g = r.result.transaction('kv').objectStore('kv').get('db');
          g.onsuccess = () => resolve(g.result.seedRef);
        };
      }),
  );
  expect(seedRef).toBe(iso(now));
  expect(errors).toEqual([]);
});

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const fmt = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

test('T2+T3: a batch packed from old roast keeps its expiry, is skipped by FIFO and shown as "kedaluwarsa, perlu dibuang"', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  // green bean received 200 days ago, sorted, roasted 190 days ago, packed 185 days ago
  await page.goto('/penerimaan');
  const rf = page.getByTestId('form-penerimaan');
  await rf.locator('input[name=kg]').fill('10');
  await rf.locator('input[name=price]').fill('90000');
  await rf.locator('input[name=date]').fill(iso(daysAgo(200)));
  await rf.locator('input[name=batch]').fill('E2E-OLD');
  await rf.getByRole('button', { name: 'Simpan penerimaan' }).click();
  await expect(page.getByRole('cell', { name: 'E2E-OLD' })).toBeVisible();

  await page.goto('/produksi');
  const sort = page.getByTestId('form-sortasi');
  const opt = sort.locator('select[name=lot] option', { hasText: 'E2E-OLD' });
  await sort.locator('select[name=lot]').selectOption((await opt.getAttribute('value'))!);
  await sort.locator('input[name=defect]').fill('0');
  await sort.locator('input[type=date]').fill(iso(daysAgo(199)));
  await sort.getByRole('button', { name: 'Simpan sortasi' }).click();
  await expect(page.getByTestId('prod-result')).toContainText('E2E-OLD');

  await page.getByRole('tab', { name: '2. Sangrai' }).click();
  const sg = page.getByTestId('form-sangrai');
  await sg.locator('input[name=greenKg]').fill('10');
  await sg.locator('input[type=date]').fill(iso(daysAgo(190)));
  await sg.getByRole('button', { name: 'Simpan sangrai' }).click();
  await expect(page.getByTestId('prod-result')).toContainText(/RB-ARA-/);

  await page.getByRole('tab', { name: '4. Kemas' }).click();
  const km = page.getByTestId('form-kemas');
  await km.locator('select[name=pack]').selectOption({ label: '200 g' });
  await km.locator('input[name=qty]').fill('20');
  await km.locator('input[type=date]').fill(iso(daysAgo(185)));
  await km.getByRole('button', { name: 'Simpan kemas' }).click();
  const oldBatch = (await page.getByTestId('prod-result').locator('b.font-mono').first().textContent())!.trim();
  await expect.poll(async () => (await readDb(page)).lots.some((l: { batchNo: string }) => l.batchNo === oldBatch)).toBe(true);

  const key = 'S|arabika|roast|p200';
  await page.goto(`/stok?item=${encodeURIComponent(key)}`);
  const row = page.getByTestId(`batch-row-${oldBatch}`);
  await expect(row.getByTestId('batch-expired')).toContainText('kedaluwarsa, perlu dibuang');
  // T2: expiry = the roast batch's (roasted 190 days ago + 8 weeks), not pack date + 8 weeks
  await expect(row).toContainText(fmt(daysAgo(190 - 56)));
  await expect(page.getByTestId('expired-total')).toContainText('20 pcs kedaluwarsa');

  // T3: the POS does not count it and a sale cuts another batch
  await page.goto('/penjualan');
  await page.getByTestId(`sku-${key}`).click();
  await page.getByTestId('pay').click();
  await expect(page.getByTestId('sale-detail')).toBeVisible();
  await expect(page.getByTestId('sale-detail')).not.toContainText(oldBatch);
  await expect.poll(async () => (await readDb(page)).rev).toBeGreaterThan(0);

  // throwing it away books it out as an opname
  await page.goto(`/stok?item=${encodeURIComponent(key)}`);
  page.once('dialog', (d) => d.accept());
  await page.getByTestId(`batch-row-${oldBatch}`).getByTestId('discard').click();
  await expect(page.getByTestId(`batch-row-${oldBatch}`)).toHaveCount(0);
  await expect(page.getByTestId('expired-total')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('T5 (Dewi): an SKU with MAPE ≥ 10% shows only the adaptive note; Laporan has 3 reports, no forecast', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await page.goto('/peramalan');
  const select = page.locator('select[name=sku]');
  await expect(select.locator('option')).toHaveCount(27);
  const opts = await select.locator('option').evaluateAll((os) => os.map((o) => ({ value: (o as HTMLOptionElement).value, text: o.textContent! })));
  let found = false;
  for (const o of opts) {
    await select.selectOption(o.value);
    await expect(page.getByRole('heading', { name: `Tabel SMA-4: ${o.text} (kg)` })).toBeVisible();
    const mape = Number(((await page.getByTestId('mape').textContent()) ?? '').replace('%', '').replace(',', '.'));
    if (mape >= 10) {
      await expect(page.getByTestId('adaptive-note')).toContainText('akurasi kurang, pertimbangkan metode adaptif (proposal §6.3)');
      found = true;
      break;
    }
    await expect(page.getByTestId('adaptive-note')).toHaveCount(0);
  }
  expect(found).toBe(true);
  await expect(page.locator('main')).not.toContainText('WMA');

  await page.goto('/laporan');
  await expect(page.locator('main section h2')).toHaveText(['1. Laporan stok', '2. Laporan penjualan', '3. Laporan rekomendasi sangrai & pembelian']);
  await expect(page.locator('main')).not.toContainText('Laporan peramalan');
  expect(errors).toEqual([]);
});

const readDb = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<any>((resolve) => {
        const r = indexedDB.open('dopy-scm');
        r.onsuccess = () => {
          const g = r.result.transaction('kv').objectStore('kv').get('db');
          g.onsuccess = () => resolve(g.result);
        };
      }),
  );

test('S2+S3: settings refuse values that break the math; clearing z does not save 0', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await page.goto('/pengaturan');
  const sortasi = page.getByLabel('Biji cacat sortasi (%)');
  await sortasi.fill('100');
  await sortasi.blur();
  await expect(page.getByTestId('setting-error').first()).toContainText('kurang dari 50%');
  const giling = page.getByLabel('Susut giling (%)');
  await giling.fill('100');
  await giling.blur();
  expect((await readDb(page)).settings.sortasiDefect).toBeCloseTo(0.04, 10);
  expect((await readDb(page)).settings.grindLoss).toBeCloseTo(0.01, 10);
  await page.goto('/rekomendasi');
  await expect(page.getByTestId('rec-roast')).not.toContainText('NaN');

  const z = page.locator('input[name=z]');
  await z.fill('');
  await z.blur();
  await expect(page.getByTestId('setting-error')).toContainText('Belum diisi');
  await z.fill('5');
  await z.press('Enter');
  await expect(page.getByTestId('setting-error')).toContainText('0,5 sampai 3');
  expect((await readDb(page)).settings.z).toBe(1.65);
  await z.fill('2,33'.replace(',', '.'));
  await z.blur();
  await expect(page.getByTestId('setting-error')).toHaveCount(0);
  await expect.poll(async () => (await readDb(page)).settings.z).toBe(2.33);
  await expect(page.getByTestId('rec-steps')).toContainText('2,33 ×');
  expect(errors).toEqual([]);
});

test('S5: supplier lead time drives the green-bean buy-by date; produksi sees z locked', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await page.goto('/rekomendasi');
  await expect(page.getByTestId('param-supplier-lt')).toContainText('5 hari');
  await expect(page.getByTestId('buy-by')).toContainText(/beli paling lambat (hari ini|\d+ \w+ \d{4})/);
  await page.getByRole('tab', { name: 'Robusta' }).click();
  await expect(page.getByTestId('param-supplier-lt')).toContainText('3 hari');
  // changing the supplier's lead time on Pemasok changes the recommendation
  await page.goto('/pemasok');
  const lead = page.locator('input[name=lead-sup-rob]');
  await lead.fill('14');
  await lead.blur();
  await expect.poll(async () => (await readDb(page)).suppliers.find((x: { id: string }) => x.id === 'sup-rob').leadTimeDays).toBe(14);
  await page.goto('/rekomendasi');
  await page.getByRole('tab', { name: 'Robusta' }).click();
  await expect(page.getByTestId('param-supplier-lt')).toContainText('14 hari');
  await expect(page.getByTestId('rec-steps')).toContainText('√(14 ÷ 7)');
  // produksi can read but not change z
  await page.evaluate(() => localStorage.setItem('dopy-scm-role', 'produksi'));
  await page.reload();
  await page.goto('/rekomendasi');
  await expect(page.locator('input[name=z]')).toBeDisabled();
  expect(errors).toEqual([]);
});

test('S4: on a 390 px phone the Sisa and Terpakai columns are on screen without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await page.goto(`/stok?item=${encodeURIComponent('S|arabika|roast|p200')}`);
  await expect(page.getByTestId('batch-table')).toBeVisible();
  for (const name of ['Sisa', 'Terpakai']) {
    const box = (await page.locator('main th', { hasText: new RegExp(`^${name}$`) }).boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  }
  const first = page.getByTestId('batch-table').locator('tr').first();
  await expect(first.getByTestId('batch-left')).toBeInViewport();
  await expect(first).toContainText('Keluar dulu');
  // the rest of the columns are still reachable, and the table says so
  await expect(page.getByTestId('scroll-hint').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test('S6: an opname far off the system stock asks first; cancel keeps the stock', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByTestId('login-produksi').click();
  const key = 'S|robusta|roast|p500';
  await page.goto(`/stok?item=${encodeURIComponent(key)}`);
  const before = (await page.getByTestId('batch-table').locator('tr').first().getByTestId('batch-left').textContent())!.trim();
  await page.getByRole('tab', { name: 'Stock opname' }).click();
  const form = page.getByTestId('form-opname');
  await form.locator('input[name=actual]').fill('9999');
  await expect(page.getByTestId('opname-warning')).toContainText('lebih besar dari jumlah awal');
  let asked = '';
  page.once('dialog', (d) => { asked = d.message(); void d.dismiss(); });
  await form.getByRole('button', { name: 'Simpan penyesuaian' }).click();
  await expect.poll(() => asked).toContain('Yakin jumlah fisiknya benar?');
  await page.getByRole('tab', { name: 'Batch FIFO' }).click();
  await expect(page.getByTestId('batch-table').locator('tr').first().getByTestId('batch-left')).toHaveText(before);

  // a normal count (no change) saves without asking
  await page.getByRole('tab', { name: 'Stock opname' }).click();
  await form.locator('input[name=actual]').fill(before.replace(/\./g, ''));
  await form.getByRole('button', { name: 'Simpan penyesuaian' }).click();
  await expect(page.getByText('Stock opname tersimpan')).toBeVisible();
  expect(errors).toEqual([]);
});

test('S7: pouches are received per size and packing uses them', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByTestId('login-produksi').click();
  await page.goto('/penerimaan');
  await page.getByRole('tab', { name: 'Kemasan (pouch)' }).click();
  const stock200 = async () => Number((await page.getByTestId('pouch-p200').locator('.text-lg').textContent())!.replace(/\./g, ''));
  const before = await stock200();
  expect(before).toBeGreaterThan(0);
  const f = page.getByTestId('form-kemasan');
  await f.locator('select[name=pack]').selectOption({ label: '200 g' });
  await f.locator('input[name=pcs]').fill('250');
  await f.locator('input[name=price]').fill('1600');
  await f.getByRole('button', { name: 'Simpan penerimaan kemasan' }).click();
  await expect.poll(stock200).toBe(before + 250);
  await expect(page.getByTestId('kemasan-history').locator('tr').first()).toContainText('250');
  await expect.poll(async () => (await readDb(page)).receipts.some((r: { qty: number; packId?: string }) => r.qty === 250 && r.packId === 'p200')).toBe(true);

  // packing 10 × 200 g takes 10 pouches
  await page.goto('/produksi');
  await page.getByRole('tab', { name: '2. Sangrai' }).click();
  await page.getByTestId('form-sangrai').locator('input[name=greenKg]').fill('5');
  await page.getByTestId('form-sangrai').getByRole('button', { name: 'Simpan sangrai' }).click();
  await expect(page.getByTestId('prod-result')).toContainText(/RB-ARA-/);
  await page.getByRole('tab', { name: '4. Kemas' }).click();
  const km = page.getByTestId('form-kemas');
  await km.locator('select[name=pack]').selectOption({ label: '200 g' });
  await expect(page.getByTestId('pouch-left')).toContainText(`${before + 250} pcs`);
  await km.locator('input[name=qty]').fill('10');
  await km.getByRole('button', { name: 'Simpan kemas' }).click();
  await expect(page.getByTestId('prod-result')).toContainText(/PR-ARA200-/);
  await expect.poll(async () => (await readDb(page)).productions.filter((p: { step: string; outputQty: number }) => p.step === 'pack' && p.outputQty === 10).length).toBeGreaterThan(0);
  await page.goto('/penerimaan');
  await page.getByRole('tab', { name: 'Kemasan (pouch)' }).click();
  await expect.poll(stock200).toBe(before + 240);
  expect(errors).toEqual([]);
});

test('R1: a save made after another tab saved a newer copy is refused, not overwriting it', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await page.goto('/penerimaan');
  await expect(page.getByTestId('form-penerimaan')).toBeVisible();
  // "another tab" saves a newer copy straight into storage (no broadcast reaches this tab)
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const r = indexedDB.open('dopy-scm');
        r.onsuccess = () => {
          const st = r.result.transaction('kv', 'readwrite').objectStore('kv');
          const g = st.get('db');
          g.onsuccess = () => {
            const db = g.result;
            db.rev = (db.rev ?? 0) + 1;
            db.customers.push({ id: 'c-other', name: 'Kafe Dari Tab Lain', segment: 'b2b' });
            st.put(db, 'db').onsuccess = () => resolve();
          };
        };
      }),
  );
  const f = page.getByTestId('form-penerimaan');
  await f.locator('input[name=kg]').fill('10');
  await f.locator('input[name=price]').fill('90000');
  await f.locator('input[name=batch]').fill('E2E-R1');
  await f.getByRole('button', { name: 'Simpan penerimaan' }).click();
  await expect(page.getByText('perubahan terakhir di sini tidak disimpan')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'E2E-R1' })).toHaveCount(0);
  const stored = await readDb(page);
  expect(stored.customers.some((c: { id: string }) => c.id === 'c-other')).toBe(true);
  expect(stored.receipts.some((r: { batchNo: string }) => r.batchNo === 'E2E-R1')).toBe(false);
  // after the refresh, saving works again
  await f.locator('input[name=kg]').fill('10');
  await f.locator('input[name=batch]').fill('E2E-R1B');
  await f.getByRole('button', { name: 'Simpan penerimaan' }).click();
  await expect(page.getByRole('cell', { name: 'E2E-R1B' })).toBeVisible();
  await expect.poll(async () => (await readDb(page)).receipts.some((r: { batchNo: string }) => r.batchNo === 'E2E-R1B')).toBe(true);
  expect(errors).toEqual([]);
});

test('R5: the font is served by the app itself and the chart library is not part of the first load', async ({ page, baseURL }) => {
  const errors = watchErrors(page);
  const external: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(baseURL!) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()); });
  const html = await (await page.request.get('/')).text();
  expect(html).not.toContain('fonts.googleapis.com');
  expect(html).not.toMatch(/charts-[\w-]+\.js/);
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await expect(page.getByTestId('rec-arabika')).toBeVisible();
  await expect(page.locator('.recharts-surface').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px "Plus Jakarta Sans Variable"'))).toBe(true);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test('R2: security headers are sent and the app runs under the CSP without violations', async ({ page }) => {
  const errors = watchErrors(page);
  const res = await page.request.get('/');
  const h = res.headers();
  expect(h['content-security-policy']).toContain("default-src 'self'");
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['x-frame-options']).toBe('DENY');
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  for (const p of ['/', '/penjualan', '/penerimaan', '/produksi', '/stok', '/peramalan', '/rekomendasi', '/pemasok', '/laporan', '/pengaturan']) {
    await page.goto(p);
    await expect(page.locator('main h1')).toBeVisible();
  }
  expect(errors.filter((e) => /Content Security Policy|Refused/i.test(e))).toEqual([]);
  expect(errors).toEqual([]);
});
