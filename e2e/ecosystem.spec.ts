import { expect, test } from '@playwright/test';
import { collectErrors, expectNoErrors, seedLocal } from './helpers';

const noOverflow = (page: import('@playwright/test').Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('encyclopaedia: search → monster → its drop → back to the monster, sheets linked both ways', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/encyclopedie');
  await page.getByRole('combobox', { name: 'Rechercher dans l’encyclopédie' }).fill('bouftou');
  await page.getByRole('group', { name: 'Type de fiche' }).getByRole('button', { name: 'Monstres' }).click();
  const first = page.getByRole('option').first();
  await expect(first).toContainText('Bouftou');
  await expect(first).toContainText('Bouftous'); // the regular monster before summons of the same name
  await first.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Bouftou' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Coin des Bouftous/ })).toBeVisible();
  await page.getByRole('link', { name: /Laine de Bouftou/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Laine de Bouftou' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Lâché par' })).toBeVisible();
  await page.getByRole('link', { name: /^Bouftou/ }).first().click();
  await expect(page).toHaveURL(/\/encyclopedie\/monstre\/\d+-bouftou/);
  // drop odds: exact maths, invalid input refused
  const rate = page.getByLabel('Taux par combat (%)');
  // filled as soon as it shows, possibly before hydration: the result must still follow the inputs (L9)
  await rate.fill('1');
  await page.getByLabel('Combats').fill('100');
  await expect(page.getByText('63,4 %')).toBeVisible();
  await rate.fill('abc');
  await expect(page.getByText(/^Un taux entre 0 et 100/)).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  expectNoErrors(errors);
});

test('encyclopaedia: a search typed before the page is interactive still shows its results', async ({ page }) => {
  // hold the scripts until the text is typed, so the typing always happens before hydration
  let release!: () => void;
  const gate = new Promise<void>((r) => { release = r; });
  await page.route('**/_next/static/chunks/**', async (route) => { await gate; await route.continue(); });
  await page.goto('/encyclopedie', { waitUntil: 'commit' });
  await page.getByRole('combobox').first().fill('bouftou');
  release();
  await expect(page.getByRole('option').first()).toBeVisible();
  await expect(page.getByRole('combobox').first()).toHaveValue('bouftou');
});

test('encyclopaedia: unknown sheets are 404, dungeon sheet links its key, bosses and achievements', async ({ page }) => {
  expect((await page.goto('/encyclopedie/monstre/999999999-rien'))?.status()).toBe(404);
  expect((await page.goto('/encyclopedie/objet/abc'))?.status()).toBe(404);
  await page.goto('/encyclopedie/donjon/1-cour-du-bouftou-royal');
  await expect(page.getByRole('link', { name: /Clef de la Cour du Bouftou Royal/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Bouftou Royal/ }).first()).toBeVisible();
  const ach = page.getByRole('heading', { name: 'Succès du donjon' }).locator('xpath=ancestor::section').getByRole('link').first();
  await expect(ach).toHaveAttribute('href', /\/progression\/succes\?c=\d+.*&a=\d+/);
});

test('community links: DofHub, DofusCollection and Doflinks open in a new tab where Atlas has no data', async ({ page }) => {
  const external = async (name: RegExp, href: string) => {
    const l = page.getByRole('link', { name }).first();
    await expect(l).toHaveAttribute('href', href);
    await expect(l).toHaveAttribute('target', '_blank');
    await expect(l).toHaveAttribute('rel', 'noopener noreferrer');
  };
  await page.goto('/a-propos');
  await external(/^DofHub$/, 'https://dofhub.com/en');
  await external(/^DofusCollection$/, 'https://www.dofuscollection.com/accueil');
  await external(/^Doflinks$/, 'https://doflinks.fr/');
  await page.goto('/encyclopedie/donjon/1-cour-du-bouftou-royal');
  await external(/rentabilité sur DofHub/, 'https://dofhub.com/en');
  await page.goto('/metiers');
  await external(/^DofHub$/, 'https://dofhub.com/en');
  await page.goto('/carte');
  await external(/^Doflinks$/, 'https://doflinks.fr/');
  await page.goto('/builds');
  if (test.info().project.name === 'mobile') { // phones: filters and tool links folded behind one button (GUI task 6)
    await expect(page.getByLabel('Trier par')).toBeHidden();
    await page.getByRole('button', { name: /Plus de filtres/ }).click();
    await expect(page.getByLabel('Trier par')).toBeVisible();
  }
  await external(/DofusCollection/, 'https://www.dofuscollection.com/accueil');
});

test('archmonsters: filter, tick a capture, hide captured, survives a reload', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/encyclopedie/archimonstres');
  await page.getByRole('searchbox', { name: 'Nom ou zone' }).fill('ratlbol');
  const box = page.getByRole('checkbox', { name: "Ratlbol l'Aigri capturé" });
  await expect(box).not.toBeChecked();
  await expect(page.getByRole('link', { name: "Ratlbol l'Aigri" })).toHaveAttribute('href', /^\/encyclopedie\/monstre\/\d+-ratlbol-l-aigri$/);
  await expect(page.getByRole('link', { name: 'L\'éternelle moisson' })).toHaveAttribute('href', /#quest:439$/);
  await box.check();
  await expect(page.getByText(/^1 \/ \d+$/)).toBeVisible();
  await page.getByRole('checkbox', { name: 'Masquer les capturés' }).check();
  await expect(box).toHaveCount(0);
  await page.reload();
  await page.getByRole('searchbox', { name: 'Nom ou zone' }).fill('ratlbol');
  await expect(page.getByRole('checkbox', { name: "Ratlbol l'Aigri capturé" })).toBeChecked();
  expect(await noOverflow(page)).toBe(true);
  expectNoErrors(errors);
});

test('item list: filter by type and level from the encyclopaedia, next page, then an item sheet', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/encyclopedie');
  await page.getByRole('link', { name: 'Objets par type et niveau' }).click();
  const form = page.getByRole('form', { name: 'Filtrer les objets' });
  const type = form.getByLabel('Type');
  await type.selectOption((await type.locator('option', { hasText: /^Anneau \(/ }).getAttribute('value'))!);
  await form.getByLabel('Niveau min.').fill('50');
  await form.getByLabel('Niveau max.').fill('150');
  await form.getByRole('button', { name: 'Filtrer' }).click();
  await expect(page).toHaveURL(/type=\d+&min=50&max=150/);
  await expect(page.getByRole('status')).toContainText('de type « Anneau », niveaux 50 à 150 · page 1 sur');
  await page.getByRole('link', { name: 'Suivante →' }).click();
  await expect(page.getByRole('status')).toContainText('page 2 sur');
  expect(await noOverflow(page)).toBe(true);
  await page.locator('a[href^="/encyclopedie/objet/"]').first().click();
  await expect(page.getByText(/^Niveau \d+$/)).toBeVisible();
  await expect(page.getByText('Anneau', { exact: true }).first()).toBeVisible();
  expectNoErrors(errors);
});

test('monster list: filter by race and level from the encyclopaedia, then a monster sheet', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/encyclopedie');
  await page.getByRole('link', { name: 'Monstres par race et niveau' }).click();
  await expect(page.getByRole('status')).toContainText('niveau 1 et plus · page 1 sur');
  const form = page.getByRole('form', { name: 'Filtrer les monstres' });
  await form.getByLabel('Race').selectOption('Tofus');
  await form.getByLabel('Niveau max.').fill('60');
  await form.getByRole('button', { name: 'Filtrer' }).click();
  await expect(page).toHaveURL(/race=Tofus&min=1&max=60|race=Tofus.*max=60/);
  await expect(page.getByRole('status')).toContainText('de race « Tofus », niveaux 1 à 60');
  expect(await noOverflow(page)).toBe(true);
  await page.locator('a[href^="/encyclopedie/monstre/"]').first().click();
  await expect(page.getByText('Tofus').first()).toBeVisible();
  // the sheet's race leads back to the list of that race
  await page.getByRole('link', { name: 'Tous les monstres de race « Tofus »' }).click();
  await expect(page).toHaveURL(/\/encyclopedie\/monstres\?race=Tofus$/);
  await expect(page.getByRole('status')).toContainText('de race « Tofus », niveau 1 et plus');
  expectNoErrors(errors);
});

test('wanted posters: series filter, tick a target, kept apart from archmonsters', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/encyclopedie/avis-de-recherche');
  await page.getByRole('combobox', { name: 'Série' }).selectOption('Avis de recherche');
  await page.getByRole('searchbox', { name: 'Nom ou zone' }).fill('qil bil');
  const box = page.getByRole('checkbox', { name: 'Qil Bil vaincu' });
  await expect(page.getByRole('link', { name: 'On recherche Qil Bil' })).toHaveAttribute('href', /#quest:32$/);
  await box.check();
  await expect(page.getByText(/^1 \/ \d+$/)).toBeVisible();
  await page.goto('/encyclopedie/archimonstres');
  await expect(page.getByText(/^0 \/ \d+$/)).toBeVisible();
  await page.goto('/encyclopedie/avis-de-recherche');
  await expect(page.getByText(/^1 \/ \d+$/)).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  expectNoErrors(errors);
});

test('atelier: an item sheet adds to the list, totals follow "J’ai" and done crafts', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/encyclopedie/objet/8463-abracaska-ancestral');
  await page.getByRole('button', { name: /Ajouter « Abracaska Ancestral » à l’atelier/ }).click();
  await page.getByRole('link', { name: 'voir l’atelier' }).click();
  await expect(page.getByRole('link', { name: 'Abracaska Ancestral' })).toBeVisible();
  await expect(page.getByText('Tailleur niv. 114')).toBeVisible();
  const missing = page.getByText(/manquantes/);
  await expect(missing).toBeVisible();
  const before = Number((await missing.innerText()).replace(/\D/g, ''));
  // "J'ai" on the first resource lowers what is missing
  const have = page.getByLabel(/déjà possédée/).first();
  await have.fill('1');
  await expect.poll(async () => Number((await missing.innerText()).replace(/\D/g, ''))).toBe(before - 1);
  // the list survives a reload (per character, this browser)
  await page.reload();
  await expect(page.getByRole('link', { name: 'Abracaska Ancestral' })).toBeVisible();
  await page.getByRole('checkbox', { name: 'Abracaska Ancestral : fait' }).check();
  await expect(page.getByText('Tous les crafts sont faits.')).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  expectNoErrors(errors);
});

test('companion: a Dofus guide step by step, position kept, quest marked in the tracker', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/guides/dofus/argente');
  await page.getByRole('link', { name: /Suivre pas à pas dans le compagnon/ }).click();
  await expect(page.getByText(/^Étape 1 \/ \d+/)).toBeVisible({ timeout: 20_000 });
  const first = await page.locator('article h2').innerText();
  await page.getByRole('button', { name: 'Quête terminée' }).click();
  await expect(page.getByText(/^Étape 2 \/ \d+/)).toBeVisible();
  await page.keyboard.press('ArrowLeft'); // keyboard navigation
  await expect(page.getByText(/^Étape 1 \/ \d+/)).toBeVisible();
  await expect(page.getByText('Faite', { exact: true })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.reload();
  await expect(page.getByText(/^Étape 2 \/ \d+/)).toBeVisible({ timeout: 20_000 }); // position saved per character
  const store = await page.evaluate(() => JSON.parse(localStorage.getItem('dofus-companion:characters:v2')!).characters[0].done as string[]);
  expect(store.some((d) => d.startsWith('quest:'))).toBe(true);
  expect(first.length).toBeGreaterThan(0);
  // "Ouvrir au premier plan": an always-on-top window, else a popup, else a visible message: never a silent failure
  await page.getByRole('button', { name: 'Ouvrir au premier plan' }).click();
  await expect(page.getByText(/ouvert dans sa fenêtre|fenêtre normale|a refusé d’ouvrir/).first()).toBeVisible();
  expectNoErrors(errors);
});

test('achievement link from another page opens it; its dungeon row leads to the dungeon sheet', async ({ page, isMobile }) => {
  await seedLocal(page);
  await page.goto('/progression/succes?c=3&s=11&a=33');
  const details = page.getByRole('region', { name: 'Détails : Crypte de Kardorim' });
  await expect(details).toBeVisible({ timeout: 20_000 });
  await details.getByRole('link', { name: /Donjon : Crypte de Kardorim/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Crypte de Kardorim' })).toBeVisible();
  if (isMobile) expect(await noOverflow(page)).toBe(true);
});

test('game-data answers: the browser revalidates them, a 304 while the database is unchanged, a full answer for another version', async ({ request }) => {
  const url = '/api/quests/18'; // a quest with a guide link
  const first = await request.get(url);
  expect(first.status()).toBe(200);
  expect(first.headers()['cache-control']).toBe('public, no-cache');
  const etag = first.headers()['etag'];
  expect(etag).toMatch(/^"game-.+\.sqlite-/);
  expect((await first.json()).guides.length).toBeGreaterThan(0);
  expect((await request.get(url, { headers: { 'if-none-match': etag } })).status()).toBe(304);
  // what a browser holding an answer from before a re-import sends: it gets the current one
  const stale = await request.get(url, { headers: { 'if-none-match': '"game-0.sqlite-old"' } });
  expect(stale.status()).toBe(200);
  expect(stale.headers()['etag']).toBe(etag);
  expect((await stale.json()).id).toBe(18);
});
