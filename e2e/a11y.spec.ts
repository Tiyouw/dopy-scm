import { expect, test } from '@playwright/test';

const PAGES = ['/', '/penjualan', '/penerimaan', '/produksi', '/stok', '/peramalan', '/rekomendasi', '/pemasok', '/laporan', '/pengaturan'];

/** Visible form fields without an accessible name, and clickable things smaller than 24 × 24 px. */
async function audit(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const visible = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const unlabeled = [...document.querySelectorAll('input:not([type=hidden]), select, textarea')]
      .filter(visible)
      .filter((el) => {
        const e = el as HTMLInputElement;
        return !(e.getAttribute('aria-label')?.trim() || e.getAttribute('aria-labelledby') || (e.labels && e.labels.length) || e.title);
      })
      .map((el) => el.outerHTML.slice(0, 120));
    const small = [...document.querySelectorAll('main button, main a, main summary, main input[type=checkbox]')]
      .filter(visible)
      .filter((el) => {
        const r = el.getBoundingClientRect();
        // a checkbox inside a label counts the label as its target
        const t = el.matches('input[type=checkbox]') && el.closest('label') ? el.closest('label')!.getBoundingClientRect() : r;
        return t.width < 24 || t.height < 24;
      })
      .map((el) => `${el.tagName} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`);
    return { unlabeled, small };
  });
}

test('R3: every form field has a label and every control is at least 24 px', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('login-owner').click();
  const problems: string[] = [];
  for (const p of PAGES) {
    await page.goto(p);
    await expect(page.locator('main h1')).toBeVisible();
    const tabs = await page.locator('main [role=tab]').all();
    const rounds = tabs.length ? tabs : [null];
    for (const t of rounds) {
      if (t) await t.click();
      const r = await audit(page);
      for (const u of r.unlabeled) problems.push(`${p} label: ${u}`);
      for (const s of r.small) problems.push(`${p} small: ${s}`);
    }
  }
  expect([...new Set(problems)]).toEqual([]);
});

test('R4: an unknown role in storage means "not logged in", not an empty menu', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('dopy-scm-role', 'admin'));
  await page.reload();
  await expect(page.getByTestId('login-owner')).toBeVisible();
  await expect(page.getByText('undefined')).toHaveCount(0);
});
