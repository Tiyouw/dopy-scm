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
  await expect(page.getByTestId('method-compare')).toContainText('Terbaik');

  // 7. Rekomendasi
  await page.goto('/rekomendasi');
  await expect(page.getByTestId('rec-roast')).toContainText('kg');
  await expect(page.getByTestId('rec-steps')).toContainText('SS = z × σ(permintaan mingguan) × √LT');
  await expect(page.getByTestId('rec-steps')).toContainText('roast ÷ yield ÷ (1 − sortasi)');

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
  await page.getByTestId('reset-demo').last().click();
  await expect(page.getByText('Data demo sudah di-reset')).toBeVisible();
  await page.goto('/penerimaan');
  await expect(page.getByRole('cell', { name: 'E2E-RESET' })).toHaveCount(0);
});
