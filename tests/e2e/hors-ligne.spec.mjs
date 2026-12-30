import { test, expect, ouvrir } from './base.mjs';

test.use({ serviceWorkers: 'allow', viewport: { width: 420, height: 800 } });

test('après une visite, le site s’ouvre sans réseau et ne sollicite aucun site extérieur', async ({ page, context, baseURL }) => {
  const externes = [];
  page.on('request', (r) => { if (!r.url().startsWith(baseURL)) externes.push(r.url()); });
  await ouvrir(page, 'moto');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  expect(await page.evaluate(async () => !!(await navigator.serviceWorker.ready).active)).toBe(true);
  const fichiers = await page.evaluate(async () => { const k = await caches.keys(); return (await (await caches.open(k[0])).keys()).length; });
  expect(fichiers).toBeGreaterThan(50);
  const polices = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
  expect(polices.length).toBeGreaterThan(0);
  expect(externes, 'requêtes vers d’autres sites sans compte connecté').toEqual([]);
  await expect(page.locator('link[rel=manifest]')).toHaveAttribute('href', /manifest/);

  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveTitle(/Mes cours/);
  expect(await page.locator('#p-moto section').count()).toBeGreaterThan(5);

  await page.goto('/#majorsystem');
  await expect(page.locator('#p-majorsystem:not([hidden])')).toBeVisible();
  await page.locator('#p-majorsystem img').first().scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('#p-majorsystem img')].filter((i) => i.complete && i.naturalWidth > 0).length)).toBeGreaterThan(0);

  /* les photos de motos, jamais ouvertes avant la coupure */
  await page.goto('/#marques');
  await page.locator('#p-marques .pr a', { hasText: 'Honda' }).click();
  const photo = page.locator('#mq-honda-legendes .ph img').first();
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(300);
});
