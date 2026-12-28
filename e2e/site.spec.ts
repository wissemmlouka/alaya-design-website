import { test, expect } from '@playwright/test'; import AxeBuilder from '@axe-core/playwright'; import { readFileSync, readdirSync } from 'node:fs';
const PAGES = ['/', '/chaises/', ...readdirSync('dist/chaises', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `/chaises/${d.name}/`), '/pieces/', '/commande/', '/mentions/'];
for (const p of PAGES) test(`page ${p}`, async ({ page, request }) => {
  const erreurs: string[] = []; page.on('pageerror', (e) => erreurs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(p); await expect(page.locator('h1')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const urls = await page.evaluate(() => [...new Set([...document.querySelectorAll<HTMLAnchorElement | HTMLImageElement>('a[href],img[src]')].map((e) => 'href' in e ? e.href : e.src).filter((h) => h.startsWith(location.origin)).map((h) => h.split('#')[0]))]);
  for (const h of urls) expect((await request.get(h)).status(), h).toBe(200);
  const axe = await new AxeBuilder({ page: page as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`)).toEqual([]); expect(erreurs).toEqual([]);
});
test('commander deux chaises et envoyer par WhatsApp', async ({ page, context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ body: 'ok' }));
  await page.goto('/chaises/accoudoirs-rabattables/'); await page.locator('input[name=coloris][value=gris]').check({ force: true });
  await page.getByRole('button', { name: 'Ajouter une chaise' }).click(); await page.getByRole('button', { name: 'Ajouter à ma commande' }).click();
  await expect(page.locator('[data-compte]')).toHaveText('2'); await page.goto('/pieces/'); await page.getByRole('button', { name: 'Ajouter à ma commande' }).first().click();
  await page.getByRole('link', { name: 'Voir ma commande' }).click(); await expect(page.locator('[data-total]')).toHaveText('598 DT + prix à confirmer');
  await page.getByRole('button', { name: 'Envoyer par WhatsApp' }).click(); await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Nom et prénom').fill('Test Client'); await page.getByLabel('Téléphone').fill('+216 20 000 000'); await page.getByLabel('Gouvernorat').selectOption('Sousse'); await page.getByLabel('Ville').fill('Sousse'); await page.getByLabel('Adresse').fill('1 rue Test');
  const [pop] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: 'Envoyer par WhatsApp' }).click()]);
  await pop.waitForURL(/wa\.me/); const t = new URL(pop.url()).searchParams.get('text')!;
  expect(pop.url()).toContain('wa.me/21624900993'); expect(t).toContain('2 × Chaise à accoudoirs rabattables (Gris) : 598 DT'); expect(t).toContain('Vérin de rechange : prix à confirmer'); expect(t).toContain('Téléphone : 20000000'); expect(t).toContain('1 rue Test, Sousse, Sousse');
});
test('la 3D attend le premier geste, puis se range sous le bureau', async ({ page }) => {
  const r: string[] = []; page.on('request', (q) => r.push(q.url())); await page.goto('/'); await page.waitForLoadState('networkidle'); expect(r.some((u) => u.endsWith('/3d.js'))).toBe(false);
  await page.getByRole('button', { name: 'Glisser sous le bureau' }).click(); await expect(page.locator('.plateau.vif canvas')).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('button', { name: 'Baisser les accoudoirs' })).toHaveAttribute('aria-pressed', 'true'); await expect(page.getByRole('button', { name: 'Sortir la chaise' })).toBeVisible();
});
test('trouver, filtrer et trier', async ({ page }) => {
  await page.goto('/'); await page.locator('input[name=usage][value=jouer]').check({ force: true }); await expect(page.locator('[data-resultat] h3')).toHaveText('Chaise gaming noir et rouge');
  await page.locator('input[name=budget][value="300"]').check({ force: true }); await expect(page.locator('[data-resultat]')).toContainText('Aucune chaise');
  await page.goto('/chaises/'); await page.locator('[data-tri]').selectOption('1'); await expect(page.locator('.carte h3').first()).toHaveText('Chaise à accoudoirs rabattables'); await page.locator('input[name=f][value=recevoir]').check({ force: true }); await expect(page.locator('.carte:visible')).toHaveCount(2);
});
test('poids de l’accueil', async ({ page }) => { let n = 0; page.on('response', async (r) => { n += (await r.body().catch(() => Buffer.alloc(0))).length; }); await page.goto('/'); await page.waitForLoadState('networkidle'); console.log('accueil', Math.round(n / 1024), 'Ko non compressés'); expect(n).toBeLessThan(700 * 1024); });
test('version hors ligne', async ({ page }) => { test.skip(!readFileSync('package.json')); await page.goto(`file://${process.cwd()}/dist-hors-ligne/index.html`); await page.getByRole('link', { name: 'Chaises', exact: true }).click(); await expect(page.locator('h1')).toHaveText('Les chaises'); await page.locator('.carte a').first().click(); await expect(page.locator('.vues img').first()).toHaveJSProperty('complete', true); expect(await page.locator('.vues img').first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0); });

test('le premier tour de la chaise se voit, même si la 3D met du temps à s’afficher', async ({ page }) => {
  await page.clock.install(); await page.goto('/'); await page.clock.runFor(300); await page.clock.pauseAt(Date.now() + 60_000);
  await page.locator('[data-tourner]').first().evaluate((b: HTMLElement) => b.click());
  await expect.poll(() => page.evaluate(() => 'Alaya3D' in window)).toBe(true);
  await page.clock.runFor(100);
  await expect(page.locator('.plateau').first()).toHaveClass(/vif/);
  const vue = () => page.locator('.plateau canvas').first().screenshot();
  await page.clock.runFor(350); const milieu = await vue();
  await page.clock.runFor(1200); const fin = await vue();
  await page.clock.runFor(400); const repos = await vue();
  expect(milieu.equals(fin)).toBe(false); expect(fin.equals(repos)).toBe(true);
});
