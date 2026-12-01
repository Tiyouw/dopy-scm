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
