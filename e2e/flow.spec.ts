import { expect, test } from '@playwright/test';

test('receive → sortasi → sangrai → kemas → jual FIFO → forecast → recommendation', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // 1. Penerimaan green bean
  await page.goto('/penerimaan');
  const form = page.getByTestId('form-penerimaan');
  await form.locator('select[name=supplier]').selectOption({ label: 'KT Argopuro Arabika' });
  await form.locator('input[name=kg]').fill('30');
  await form.locator('input[name=price]').fill('95000');
  await form.locator('input[name=batch]').fill('E2E-ARA-001');
  await form.getByRole('button', { name: 'Simpan penerimaan' }).click();
  await expect(page.getByRole('cell', { name: 'E2E-ARA-001' })).toBeVisible();

  // 2. Sortasi
  await page.goto('/produksi');
  const sort = page.getByTestId('form-sortasi');
  const opt = sort.locator('select[name=lot] option', { hasText: 'E2E-ARA-001' });
  await sort.locator('select[name=lot]').selectOption(await opt.getAttribute('value') as string);
  await sort.locator('input[name=defect]').fill('1.2');
  await sort.getByRole('button', { name: 'Simpan sortasi' }).click();
  await expect(page.getByTestId('prod-result')).toContainText('E2E-ARA-001');
  await expect(page.getByTestId('prod-result')).toContainText('28,80');

  // 3. Sangrai: 20 kg green × 82% = 16,40 kg roast, green cut FIFO
  await page.getByRole('tab', { name: '2. Sangrai' }).click();
  const sg = page.getByTestId('form-sangrai');
  await sg.locator('input[name=greenKg]').fill('20');
  await expect(sg).toContainText('16,40 kg');
  await sg.getByRole('button', { name: 'Simpan sangrai' }).click();
  await expect(page.getByTestId('prod-result')).toContainText('16,40');
  await expect(page.getByTestId('prod-result')).toContainText(/RB-ARA-/);

  // 4. Kemas 50 × roast Arabika 200 g
  await page.getByRole('tab', { name: '4. Kemas' }).click();
  const km = page.getByTestId('form-kemas');
  await km.locator('select[name=pack]').selectOption({ label: '200 g' });
  await km.locator('input[name=qty]').fill('50');
  await km.getByRole('button', { name: 'Simpan kemas' }).click();
  const result = page.getByTestId('prod-result');
  await expect(result).toContainText(/PR-ARA200-/);
  const newBatch = (await result.locator('b.font-mono').first().textContent())!.trim();

  // 5. Penjualan: older batches must be cut before the new one (FIFO)
  await page.goto('/penjualan');
  const tile = page.getByTestId('sku-S|arabika|roast|p200');
  const stockText = await tile.textContent();
  const total = Number(/Stok (\d+) pcs/.exec(stockText ?? '')![1]);
  const older = total - 50;
  await tile.click();
  await page.getByLabel('Jumlah').fill(String(older + 5));
  await page.getByTestId('pay').click();
  const detail = page.getByTestId('sale-detail');
  await expect(detail).toBeVisible();
  await expect(detail).toContainText(`${newBatch} −5`);
  const chips = await detail.locator('span.font-mono.rounded-md').allTextContents();
  expect(chips[chips.length - 1]).toBe(`${newBatch} −5`);
  if (older > 0) expect(chips.length).toBeGreaterThan(1);

  // 6. Peramalan: Tabel 2 reproduced for roast bean Arabika 200 g
  await page.goto('/peramalan');
  await expect(page.getByTestId('mape')).toHaveText('6,0025%');
  await expect(page.getByTestId('next-forecast')).toHaveText('20,50');
  const table = page.getByTestId('sma-table');
  for (const v of ['19,50', '20,00', '20,50', '11,36', '7,89', '4,76']) await expect(table).toContainText(v);
  await expect(page.getByText('Sangat akurat (highly accurate)').first()).toBeVisible();
  // Dewi: SMA-4 only, MAPE only — no comparison methods, no MAD, no adaptive note while MAPE < 10%
  await expect(page.getByTestId('method-compare-box')).toHaveCount(0);
  await expect(page.getByTestId('mad')).toHaveCount(0);
  await expect(page.getByTestId('adaptive-note')).toHaveCount(0);
  for (const t of ['WMA', 'SES', 'MAD', 'MAPE terkecil']) await expect(page.locator('main')).not.toContainText(t);

  // 7. Rekomendasi
  await page.goto('/rekomendasi');
  await expect(page.getByTestId('rec-roast')).toContainText('kg');
  await expect(page.getByTestId('rec-steps')).toContainText('SS = z × σ × √(lead time sangrai)');
  await expect(page.getByTestId('rec-steps')).toContainText('roast ÷ yield ÷ (1 − sortasi)');
  // the calculation reads on its own: a short line per step, no "apa ini?" buttons; terms in one collapsible section
  await expect(page.getByTestId('step-hint')).toHaveCount(14);
  await expect(page.getByText('apa ini?')).toHaveCount(0);
  await expect(page.getByTestId('buy-by')).toContainText('beli paling lambat');
  await expect(page.getByTestId('rec-steps')).toContainText('Sudah terjual minggu ini');
  await expect(page.getByTestId('rec-steps')).toContainText('SS_green = z × σ_green × √(lead time pemasok ÷ 7)');
  const glossary = page.getByTestId('glossary');
  await expect(glossary.getByText('Reorder point (ROP)')).toBeHidden();
  await glossary.locator('summary').click();
  for (const t of ['Safety stock (SS)', 'z (tingkat layanan)', 'σ (sigma)', 'Lead time', 'Reorder point (ROP)', 'Yield sangrai']) await expect(glossary.getByText(t, { exact: true })).toBeVisible();

  expect(errors).toEqual([]);
});

test('kasir role cannot open Peramalan', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('login-kasir').click();
  await page.goto('/peramalan');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await page.goto('/penjualan');
  await expect(page.getByRole('heading', { name: 'Penjualan' })).toBeVisible();
});

test('Reset data demo rebuilds the seed', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  await page.goto('/penerimaan');
  const form = page.getByTestId('form-penerimaan');
  await form.locator('input[name=kg]').fill('10');
  await form.locator('input[name=price]').fill('90000');
  await form.locator('input[name=batch]').fill('E2E-RESET');
  await form.getByRole('button', { name: 'Simpan penerimaan' }).click();
  await expect(page.getByRole('cell', { name: 'E2E-RESET' })).toBeVisible();
  await page.goto('/pengaturan');
  page.once('dialog', (d) => d.accept());
  await page.locator('main').getByTestId('reset-demo').click();
  await expect(page.getByText('Data demo sudah di-reset')).toBeVisible();
  await page.goto('/penerimaan');
  await expect(page.getByRole('cell', { name: 'E2E-RESET' })).toHaveCount(0);
});

test('kasir sale cuts the oldest batch and Stok & Batch shows it, also in another tab (Dewi #1)', async ({ page, context }) => {
  const key = 'S|robusta|roast|p500';
  await page.goto('/');
  await page.getByTestId('login-kasir').click();

  // a second tab already open on Stok & Batch (e.g. owner checking stock)
  const other = await context.newPage();
  await other.goto(`/stok?item=${encodeURIComponent(key)}`);
  const firstRow = other.getByTestId('batch-table').locator('tr').first();
  const before = Number((await firstRow.getByTestId('batch-left').textContent())!.replace(/\./g, ''));
  const oldestBatch = (await firstRow.getByTestId('batch-no').textContent())!.trim();

  await page.goto('/penjualan');
  await page.getByTestId(`sku-${key}`).click();
  await page.getByLabel('Jumlah').fill('2');
  await page.getByTestId('pay').click();
  await expect(page.getByTestId('sale-detail')).toContainText(`${oldestBatch} −2`);

  // the other tab updates without a reload
  await expect(other.getByTestId('batch-table').locator('tr').first().getByTestId('batch-left')).toHaveText(String(before - 2));

  // the sale links straight to the right item, with "Terpakai" and a per-batch log
  await page.getByTestId('see-batch').first().click();
  await expect(page.getByRole('heading', { name: 'Stok & Batch' })).toBeVisible();
  const row = page.getByTestId(`batch-row-${oldestBatch}`);
  await expect(row.getByTestId('batch-left')).toHaveText(String(before - 2));
  await expect(row).toContainText('Penjualan');
  await expect(row).toContainText('hari ini');
  await row.click();
  await expect(page.getByTestId('batch-log')).toContainText(/INV-\d{6}-\d{4}/);

  // and a fresh visit to Stok & Batch opens on the item just sold
  await page.goto('/stok');
  await expect(page.locator('select[name=item]')).toHaveValue(key);
});
