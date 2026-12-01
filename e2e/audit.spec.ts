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
  const values = await select.locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
  let found = false;
  for (const v of values) {
    await select.selectOption(v);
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
