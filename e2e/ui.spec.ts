import { expect, test } from '@playwright/test';
import { character, collectErrors, expectNoErrors, localStore, seedLocal, STORE } from './helpers';

// The sitemap (≈ 620 pages since the encyclopaedia dungeons and zones) is checked in 6 equal batches so each test stays far from its timeout when workers run in
// parallel; the batch size follows the sitemap, so a growing sitemap never leaves pages unchecked.
const SITEMAP_BATCHES = 6;

// Pages scroll inside their own `overflow-y-auto` container, not the document (GUI « Next » 3, item 1): any vertical scroller
// that also scrolls sideways is a bug. Boxes that ask for sideways scrolling (`overflow-x-auto`, `overflow-auto`: tables,
// the quest map, carousels) are legit and skipped.
const sidewaysOverflow = (page: import('@playwright/test').Page) => page.evaluate(() => {
  const out: string[] = [];
  const de = document.documentElement;
  if (de.scrollWidth > innerWidth + 1) out.push(`document ${de.scrollWidth} > ${innerWidth}`);
  for (const el of [document.querySelector('main'), ...document.querySelectorAll('main *')] as HTMLElement[]) {
    if (!el || !el.clientWidth || /(^|\s)overflow-(x-)?(auto|scroll)(\s|$)/.test(el.getAttribute('class') ?? '')) continue;
    const { overflowX } = getComputedStyle(el);
    if ((overflowX === 'auto' || overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 1) {
      out.push(`${el.tagName.toLowerCase()}.${(el.getAttribute('class') ?? '').split(/\s+/).slice(0, 3).join('.')} ${el.scrollWidth} > ${el.clientWidth}`);
    }
  }
  return out;
});
for (let b = 0; b < SITEMAP_BATCHES; b++) {
  test(`every sitemap page loads with one h1, no script error and no CSP violation (batch ${b + 1}/${SITEMAP_BATCHES})`, async ({ page, request, isMobile }) => {
    test.setTimeout(120_000);
    const xml = await (await request.get('/sitemap.xml')).text();
    const all = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    expect(all.length).toBeGreaterThan(100);
    const size = Math.ceil(all.length / SITEMAP_BATCHES);
    const paths = all.slice(b * size, (b + 1) * size);
    await seedLocal(page);
    const errors = collectErrors(page);
    const bad: string[] = [];
    for (const p of paths) {
      const r = await page.goto(p, { waitUntil: 'domcontentloaded' });
      if (r?.status() !== 200) bad.push(`${p}: ${r?.status()}`);
      const h1 = await page.locator('h1').count();
      if (h1 !== 1 && !/^\/(progression\/quetes|progression\/scan)/.test(p)) bad.push(`${p}: ${h1} h1`);
      if (isMobile) {
        await page.waitForLoadState('load'); // client-rendered lists (Dofus cards…) are there by then
        for (const o of await sidewaysOverflow(page)) bad.push(`${p}: ${o}`);
      }
    }
    expect(bad, bad.join('\n')).toEqual([]);
    expectNoErrors(errors);
  });
}

// Items, monsters and sets (≈ 27,700 sheets) are too many to crawl: robots.txt must list their sitemaps, and a sample of
// each (first, last and three spread between) must load.
test('robots.txt lists the encyclopaedia sitemaps; a sample of their item, monster and set sheets loads', async ({ page, request, isMobile }) => {
  test.setTimeout(120_000);
  const robots = await (await request.get('/robots.txt')).text();
  const errors = collectErrors(page);
  const bad: string[] = [];
  for (const [id, min] of [['objets', 10_000], ['monstres', 2_000], ['panoplies', 500]] as const) {
    const loc = robots.match(new RegExp(`^Sitemap: (\\S+/encyclopedie/sitemap/${id}\\.xml)$`, 'm'))?.[1];
    expect(loc, `robots.txt lists ${id}`).toBeTruthy();
    const r = await request.get(new URL(loc!).pathname);
    expect(r.headers()['content-type']).toContain('xml');
    const all = [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    expect(all.length, id).toBeGreaterThan(min);
    for (const p of [0, 0.25, 0.5, 0.75, 1].map((f) => all[Math.round(f * (all.length - 1))])) {
      const res = await page.goto(p, { waitUntil: 'domcontentloaded' });
      if (res?.status() !== 200) bad.push(`${p}: ${res?.status()}`);
      if (await page.locator('h1').count() !== 1) bad.push(`${p}: not one h1`);
      if (isMobile) { await page.waitForLoadState('load'); for (const o of await sidewaysOverflow(page)) bad.push(`${p}: ${o}`); }
    }
  }
  // pages outside the sitemaps (no index), same sideways check on a phone
  if (isMobile) {
    await seedLocal(page);
    for (const p of ['/compte', '/personnage', '/compagnon']) {
      await page.goto(p, { waitUntil: 'load' });
      for (const o of await sidewaysOverflow(page)) bad.push(`${p}: ${o}`);
    }
  }
  expect(bad, bad.join('\n')).toEqual([]);
  expectNoErrors(errors);
});

test('navigation bar reaches every section; skip link works from the keyboard', async ({ page, isMobile }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Aller au contenu' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await skip.evaluate((el) => (el as HTMLElement).blur()); // a focused skip link sits over the logo
  const nav = page.getByRole('navigation', { name: 'Navigation principale' });
  // ADR-0018: five labelled sections (a bottom tab bar on phones), characters behind the character chip
  for (const [label, url] of [['Progression', /\/progression\/quetes/], ['Métiers', /\/metiers/], ['Builds', /\/builds/], ['Encyclopédie', /\/encyclopedie$/], ['Personnages', /\/personnage/], ['Mon compte', /\/compte/], ['Accueil', /\/$/]] as const) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(url);
    await expect(page.locator('main#contenu')).toBeVisible();
  }
  // the equipment list moved from the bar to the encyclopedia, and stays marked as part of it
  await nav.getByRole('link', { name: 'Encyclopédie' }).click();
  await page.locator('main').getByRole('link', { name: 'Équipement', exact: true }).click();
  await expect(page).toHaveURL(/\/equipement/);
  await expect(nav.getByRole('link', { name: 'Encyclopédie' })).toHaveAttribute('aria-current', 'page');
  // the bar fits the phone width (no horizontal page scroll)
  if (isMobile) expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  // GUI task 4: on phones no footer line; the fan-site notice stays in the bar and opens the info links
  if (isMobile) {
    await expect(page.locator('body > footer')).toBeHidden();
    const notice = nav.locator('summary', { hasText: 'Site de fan, non affilié à Ankama' });
    await expect(notice).toBeVisible();
    await notice.click();
    for (const label of ['Guides', 'À propos', 'Confidentialité et cookies']) await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
    await nav.getByRole('link', { name: 'Mentions légales' }).click();
    await expect(page).toHaveURL(/\/mentions-legales$/);
    await expect(nav.getByRole('link', { name: 'Guides', exact: true })).toBeHidden(); // closed after navigating
  } else {
    await expect(page.locator('body > footer')).toContainText('non affilié à Ankama');
    await expect(page.locator('body > footer').getByRole('link', { name: 'Mentions légales' })).toBeVisible();
  }
  // GUI tasks 3 and 7: the companion link is always in the bar, and the bar does not scroll sideways
  for (const width of [768, 800, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(nav.getByRole('link', { name: 'Compagnon', exact: true })).toBeVisible();
    expect(await nav.evaluate((el) => el.scrollWidth <= el.clientWidth), `bar scrolls at ${width} px`).toBe(true);
  }
  // the home page's « Synchroniser » card links both sync tools
  await page.goto('/');
  const sync = page.getByRole('region', { name: 'Synchroniser' });
  await expect(sync.getByRole('link', { name: 'Scanner une capture' })).toHaveAttribute('href', '/progression/scan');
  await expect(sync.getByRole('link', { name: /Compagnon Windows/ })).toHaveAttribute('href', '/compagnon');
  expectNoErrors(errors);
});

test('quest tracker: search, right-click to complete, undo, persistence', async ({ page, isMobile }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/tutoriel-guide');
  if (isMobile) await page.getByRole('button', { name: 'Carte', exact: true }).click(); // a phone opens on the list
  const node = page.locator('.react-flow__node-quest', { hasText: 'Bien débuter' }).first();
  await expect(node).toBeVisible({ timeout: 20_000 });
  await node.click({ button: 'right' });
  await expect.poll(async () => (await localStore(page)).characters[0].done.length).toBeGreaterThan(0);
  const doneIds = (await localStore(page)).characters[0].done;
  await page.getByRole('button', { name: 'Annuler' }).click();
  await expect.poll(async () => (await localStore(page)).characters[0].done.length).toBe(0);
  await node.click({ button: 'right' });
  await expect.poll(async () => (await localStore(page)).characters[0].done).toEqual(doneIds);
  await page.reload();
  await expect.poll(async () => (await localStore(page)).characters[0].done).toEqual(doneIds);
  if (isMobile) await page.getByRole('button', { name: 'Carte', exact: true }).click();
  // search suggests matching quests
  await page.getByPlaceholder('Rechercher une quête…').fill('Premiers pas');
  await expect(page.locator('ul.absolute li', { hasText: 'Premiers pas' }).first()).toBeVisible();
  await page.getByPlaceholder('Rechercher une quête…').fill('');
  // status filter (behind the « Filtres » button on phones)
  const filters = page.getByRole('button', { name: 'Filtres' });
  if (await filters.isVisible()) await filters.click();
  await page.locator('select', { has: page.locator('option', { hasText: 'Tous les statuts' }) }).selectOption('available');
  expectNoErrors(errors);
});

test('achievements: "Pour vous", search, grouped categories, details, completion, filters, back button', async ({ page, isMobile }) => {
  await seedLocal(page); // a level-50 Crâ
  const errors = collectErrors(page);
  await page.goto('/progression/succes');
  // a first visit lands on "Pour vous": where to start, and suggestions at the character's level with their reason
  await expect(page.getByRole('heading', { name: 'Par où commencer ?' })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('heading', { name: 'À votre niveau' })).toBeVisible();
  await expect(page.getByText(/proche du vôtre \(50\)/).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pour votre classe · Crâ' })).toBeVisible();

  // one search covers names and objectives (a monster named only in objectives), without accents
  const search = page.getByRole('searchbox', { name: /Rechercher un succès/ });
  await search.fill('kardorim');
  await expect(page.getByRole('heading', { name: /résultats? pour « kardorim »/ })).toBeVisible();
  await expect(page.locator('li[id^="ach-"]', { hasText: 'Crypte de Kardorim' }).first()).toBeVisible();
  await search.fill('scoliopode');
  await expect(page.getByText(/Trouvé dans : objectif/).first()).toBeVisible();
  await search.press('Escape');
  await expect(search).toHaveValue('');

  // categories are grouped; on mobile they open from one "Parcourir" button
  const openCategory = async (name: string) => {
    if (isMobile) await page.getByRole('button', { name: /Parcourir/ }).click();
    await page.getByRole('navigation', { name: 'Catégories de succès' }).locator('visible=true').getByRole('button', { name: new RegExp(`^${name}`) }).click();
  };
  await openCategory('Donjons');
  await expect(page.getByRole('heading', { name: 'Donjons' })).toBeVisible();
  await expect(page.getByText('Vaincre les donjons, rangés par tranche de niveaux.')).toBeVisible();
  await page.getByRole('group', { name: 'Sous-catégories' }).getByRole('button', { name: /^Niveaux 1 à 50/ }).click();
  expect(page.url()).toContain('?c=3&s=11');

  const row = page.locator('li[id^="ach-"]', { hasText: 'Crypte de Kardorim' }).first();
  await row.getByRole('button').first().click();
  // details open in the side panel on wide screens, under the entry on narrow ones: the same labelled region either way
  const details = page.getByRole('region', { name: /^Détails : / });
  await expect(details).toContainText('Ce qu’il faut faire'); // the objectives
  await expect(details).toContainText('Donjon : Crypte de Kardorim'); // related content from the game's dungeon data
  if (isMobile) for (const b of [details.getByRole('button', { name: 'Je l’ai obtenu' }), details.getByRole('button', { name: /^Épingler « / })])
    expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44); // touch targets on a phone
  // a mistaken « Je l'ai obtenu » can be taken back from the toast
  await details.getByRole('button', { name: 'Je l’ai obtenu' }).click();
  const toast = page.getByRole('status').filter({ hasText: /marqué obtenu/ });
  await expect(row.getByRole('button').first()).toContainText('Obtenu');
  await toast.getByRole('button', { name: 'Annuler' }).click();
  await expect(toast).toBeHidden();
  await expect(details.getByRole('button', { name: 'Je l’ai obtenu' })).toBeVisible();
  await details.getByRole('button', { name: 'Je l’ai obtenu' }).click();
  await expect(row.getByRole('button').first()).toContainText('Obtenu');
  await page.getByRole('group', { name: 'Filtrer par état' }).getByRole('button', { name: /^Obtenus 1$/ }).click(); // the count follows
  await expect(page.locator('li[id^="ach-"]').first()).toContainText('Kardorim');
  expect((await localStore(page)).characters[0].done.some((d) => d.startsWith('ach:'))).toBe(true);

  // the browser's back button returns to the whole category, then to "Pour vous"
  await page.goBack();
  await expect(page.getByRole('group', { name: 'Sous-catégories' }).getByRole('button', { name: 'Toutes' })).toHaveAttribute('aria-pressed', 'true');
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'À votre niveau' })).toBeVisible();
  // nothing wider than the screen (sub-category chips scroll inside their own row on phones)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expectNoErrors(errors);
});

test('characters: create, switch, independent progression, delete', async ({ page }) => {
  await seedLocal(page, 'Premier');
  const errors = collectErrors(page);
  await page.addInitScript(() => { window.confirm = () => true; });
  await page.goto('/personnage');
  await page.getByRole('button', { name: 'Nouveau personnage' }).click();
  await page.locator('main#contenu button[aria-pressed]').first().click(); // class
  await page.getByPlaceholder('ex. Arkhane').fill('Second');
  for (let i = 0; i < 6; i++) {
    const create = page.getByRole('button', { name: 'Créer mon personnage' });
    if (await create.isVisible()) { await create.click(); break; }
    const next = page.getByRole('button', { name: 'Continuer' });
    if (await next.isDisabled()) await page.locator('main#contenu button[aria-pressed="false"]').first().click(); // e.g. play style
    await next.click();
  }
  await expect.poll(async () => (await localStore(page)).characters.map((c) => c.name)).toEqual(['Premier', 'Second']);
  const store = await localStore(page);
  expect(store.characters[1].done).toEqual([]); // the new one starts empty, the first one keeps its own
  await page.getByRole('button', { name: /Supprimer ce personnage/ }).click();
  await expect.poll(async () => (await localStore(page)).characters.map((c) => c.name)).toEqual(['Premier']);
  expectNoErrors(errors);
});

test('scanner refuses invalid files with a readable message', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/scan');
  await page.locator('input[type=file]').setInputFiles([
    { name: 'virus.exe.png', mimeType: 'image/png', buffer: Buffer.from([0x4d, 0x5a, 0x90, 0]) },
    { name: '<img src=x onerror=alert(1)>.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') },
  ]);
  await expect(page.getByText('Image illisible : utilisez une capture PNG, JPEG ou WebP.')).toHaveCount(2);
  await expect(page.getByText('<img src=x onerror=alert(1)>.txt')).toBeVisible(); // shown as text, not markup
  expectNoErrors(errors);
});

test('builds page shows community builds or an explicit error, never a blank page', async ({ page }) => {
  await seedLocal(page);
  await page.goto('/builds');
  await expect(page.getByText(/Voir l’équipement|Fashionista ne répond pas|Aucun build/i).first()).toBeVisible({ timeout: 45_000 });
});

test('first visit without a saved character: pages opened directly render their content', async ({ page }) => {
  // no seedLocal: a brand-new visitor (these pages stayed blank until 2026-11-20)
  const errors = collectErrors(page);
  await page.goto('/personnage');
  await expect(page.getByText('Quelle est votre classe')).toBeVisible();
  await page.goto('/builds');
  await expect(page.getByText(/Des builds partagés sur Dofus Fashionista/)).toBeVisible();
  expectNoErrors(errors);
});

test('page introuvable: unknown address and unknown sheet id answer 404 with a French page, a search and the sections', async ({ page }) => {
  const errors = collectErrors(page);
  for (const path of ['/cette-page-n-existe-pas', '/encyclopedie/monstre/999999999']) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page introuvable');
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.locator('meta[name=robots]').first().getAttribute('content')).toContain('noindex');
    const sections = page.getByRole('navigation', { name: 'Sections du site' });
    for (const name of ['Accueil', 'Progression', 'Encyclopédie', 'Métiers', 'Builds']) await expect(sections.getByRole('link', { name: new RegExp(`^${name}`) })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.getByRole('combobox').first().fill('Bouftou');
  await expect(page.getByRole('option').first()).toBeVisible({ timeout: 20_000 });
  await page.getByRole('navigation', { name: 'Sections du site' }).getByRole('link', { name: /^Métiers/ }).click();
  await expect(page).toHaveURL(/\/metiers$/);
  // the 404 document itself is logged by the browser as a failed resource; nothing else may be
  expectNoErrors(errors.filter((e) => !/status of 404/.test(e)));
});

test('home of a character without a class:the empty portrait opens the class choice (GUI task 5)', async ({ page }) => {
  await page.addInitScript(([key, c]) => localStorage.setItem(key, JSON.stringify({ activeId: c.id, characters: [c] })),
    [STORE, character('cnoclass', 'Sansclasse', { profile: {} })] as const);
  const errors = collectErrors(page);
  await page.goto('/');
  await page.locator('main').getByRole('link', { name: 'Choisir la classe' }).click();
  await expect(page).toHaveURL(/\/personnage#classe$/);
  await expect(page.locator('select#classe')).toBeVisible();
  expectNoErrors(errors);
});

test('class-aware progression: an Iop sees its class quests and achievements, not the Crâ class quest', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the region list is a drawer on mobile; the logic is the same');
  const errors = collectErrors(page);
  await page.addInitScript(([key, c]) => localStorage.setItem(key, JSON.stringify({ activeId: c.id, characters: [c] })),
    [STORE, character('ciop', 'Iopette', { level: 30, profile: { breed: 8 } })] as const);
  await page.goto('/progression/quetes/astrub');
  const panel = page.getByRole('region', { name: 'Quêtes de classe Iop' });
  await expect(panel).toBeVisible();
  await expect(panel.getByText('Iop et hop')).toBeVisible(); // the Iop's Astrub class quest (PG=8)
  await expect(page.locator('.react-flow__node', { hasText: "C'est pour ta pomme" })).toHaveCount(0); // Crâ only (PG=9)
  await page.goto('/progression/succes');
  await expect(page.getByRole('heading', { name: 'Pour votre classe · Iop' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Dopeul Iop/ })).toBeVisible();
  await expect(page.getByText('Porte le nom de votre classe (Iop) ; ouvert à tous.').first()).toBeVisible(); // the reason is shown
  await expect(page.getByRole('button', { name: /Dopeul Crâ/ })).toHaveCount(0);
  expectNoErrors(errors);
});

test('level page opens at the level an achievement links to (?niveau=)', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/progression/niveau?niveau=176'); // "voir ce niveau" next to the Scoliopode objective
  await expect(page.getByLabel('Niveau', { exact: true })).toHaveValue('176');
  await expect(page.getByText('Catacombres').first()).toBeAttached({ timeout: 20_000 }); // where the Scoliopode lives
  // on a phone, suggestion rows after the first 6 wait behind « Voir tout »
  const more = page.getByRole('button', { name: /^Voir tout/ }).filter({ visible: true });
  while (await more.count()) await more.first().click(); // each click renames its button « Voir moins »
  await expect(page.getByText('Catacombres').first()).toBeVisible();
  expectNoErrors(errors);
});

test('level page: the game suggestions, zones and dungeons follow the chosen level', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/progression/niveau');
  await page.getByLabel('Niveau', { exact: true }).fill('50');
  await expect(page.getByText('Donjon des Forgerons', { exact: true }).first()).toBeVisible(); // suggested by the game at 50
  await expect(page.getByRole('heading', { name: 'Zones et monstres de votre niveau' })).toBeVisible();
  await page.getByLabel('Niveau', { exact: true }).fill('200');
  await expect(page.getByText('Donjon des Forgerons', { exact: true })).toHaveCount(0); // ("Expédition - Donjon des Forgerons" is a 190–200 dungeon)
  expectNoErrors(errors);
});

test('quest drawer shows where objective monsters live and where items come from', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/9#quest:64'); // Alignement Bonta
  await expect(page.getByRole('heading', { name: 'Où trouver' })).toBeVisible();
  await expect(page.getByText(/vit en Champs de Cania/)).toBeVisible();
  await expect(page.getByText(/butin : Sanglier agressif/)).toBeVisible();
  // the dropping monster opens its encyclopaedia sheet
  await expect(page.getByRole('link', { name: 'Sanglier agressif' }).first()).toHaveAttribute('href', /^\/encyclopedie\/monstre\/\d+-sanglier-agressif$/);
  expectNoErrors(errors);
});

test('quest deep link opened while the map has no size (hidden pane) does not crash the map', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  // the map section is not laid out for the first 2 s, like a page loaded in a hidden or just-opened window
  await page.addInitScript(() => {
    const s = document.createElement('style');
    s.textContent = 'section[aria-label="Carte des quêtes"]{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.append(s));
    setTimeout(() => s.remove(), 2000);
  });
  await page.goto('/progression/quetes/27#quest:1317');
  await page.waitForTimeout(3000);
  await expect(page.locator('.react-flow__viewport')).not.toHaveAttribute('style', /NaN/);
  await expect(page.locator('.react-flow__node').first()).toBeVisible();
  expectNoErrors(errors);
});

test('quest drawer: guide link says what kind of page it is, or that there is none', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/31#quest:955'); // Offrande à Moomoo: the shared Almanax calendar page
  await expect(page.getByRole('link', { name: /Voir le calendrier de l’Almanax/ })).toHaveAttribute('href', 'https://www.dofuspourlesnoobs.com/calendrier-de-lalmanax.html', { timeout: 20_000 });
  await expect(page.getByText(/Pas de page pour cette offrande en particulier/)).toBeVisible();
  // its day from the game calendar (entry 16, every 1 October), not a hard-coded year
  await expect(page.getByTestId('offering-day')).toContainText(/(1 octobre \d{4}|d’aujourd’hui)/);
  await expect(page.getByTestId('offering-day')).toContainText('Bonus du jour');
  await page.goto('/progression/quetes/9#quest:64'); // same title on DPLN
  await expect(page.getByRole('link', { name: /Lire le guide complet/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/page au titre identique/)).toBeVisible();
  // the guide comes before the steps, so a phone reader finds it without scrolling past them
  const guideBox = await page.getByTestId('quest-guide').boundingBox();
  const stepsBox = await page.getByRole('heading', { name: 'Étapes et objectifs' }).boundingBox();
  expect(guideBox!.y).toBeLessThan(stepsBox!.y);
  await page.goto('/progression/quetes/9#quest:56'); // La serveuse Dame Cloude: its page has an older title in its address, checked by hand
  await expect(page.getByRole('link', { name: /Lire le guide complet/ })).toHaveAttribute('href', 'https://www.dofuspourlesnoobs.com/la-tenanciegravere-dame-cloude.html', { timeout: 20_000 });
  await expect(page.getByText(/nous l’avons ouverte à la main/)).toBeVisible();
  await page.goto('/progression/quetes/32#quest:1457'); // Apprentissage en tirage d'oreilles: DPLN has no page for it
  await expect(page.getByText(/Aucun tutoriel n’a été trouvé/)).toBeVisible({ timeout: 20_000 });
  expectNoErrors(errors);
});

test('quest drawer: « Copier le lien » copies the address that reopens the quest', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/9#quest:64'); // Alignement Bonta
  await page.getByRole('button', { name: 'Copier le lien' }).click();
  await expect(page.getByRole('button', { name: 'Lien copié' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/^http:\/\/[^/]+\/progression\/quetes\/[^/#]+#quest:64$/);
  await page.goto('/'); // a real page load, not a hash change
  await page.goto(copied);
  await expect(page.getByRole('heading', { name: 'Alignement Bonta' })).toBeVisible({ timeout: 20_000 });
  expectNoErrors(errors);
});

test('quest tracker: the guide filter dims the quests that do not match it', async ({ page, isMobile }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/32'); // Justiciers
  if (isMobile) await page.getByRole('button', { name: 'Carte', exact: true }).click(); // a phone opens on the list
  const guided = page.locator('.react-flow__node-quest > div', { hasText: 'Stage de combat improvisé' }).first(); // quest 1456, has a guide
  const unguided = page.locator('.react-flow__node-quest > div', { hasText: 'Apprentissage en tirage d' }).first(); // quest 1457, none
  await expect(guided).toBeAttached({ timeout: 20_000 }); // may sit outside the phone viewport
  const filters = page.getByRole('button', { name: 'Filtres' });
  if (await filters.isVisible()) await filters.click();
  const select = page.locator('select', { has: page.locator('option', { hasText: 'Avec ou sans guide' }) });
  await expect(select.locator('option', { hasText: /^Avec guide \(\d+\)$/ })).toHaveCount(1);
  await select.selectOption('without');
  await expect(guided).toHaveClass(/opacity-30/);
  await expect(unguided).not.toHaveClass(/opacity-30/);
  await select.selectOption('with');
  await expect(unguided).toHaveClass(/opacity-30/);
  await expect(guided).not.toHaveClass(/opacity-30/);
  expectNoErrors(errors);
});

test('quest tracker: a filter that greys out the whole region says so and resets in one click', async ({ page, isMobile }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/9');
  if (isMobile) await page.getByRole('button', { name: 'Carte', exact: true }).click(); // a phone opens on the list
  await expect(page.locator('.react-flow__node-quest').first()).toBeAttached({ timeout: 20_000 });
  const filters = page.getByRole('button', { name: /^Filtres/ }); // not « Réinitialiser les filtres »
  if (await filters.isVisible()) await filters.click();
  const status =page.locator('select', { has: page.locator('option', { hasText: 'Tous les statuts' }) });
  await status.selectOption('active'); // the seeded character has no quest in progress
  const notice = page.getByRole('status').filter({ hasText: 'Aucune quête de cette région ne correspond aux filtres' });
  await expect(notice).toBeVisible();
  await page.reload(); // the filter is saved: the notice comes back with it
  await expect(notice).toBeVisible({ timeout: 20_000 });
  // on a phone the folded « Filtres » button says a filter is on
  if (await filters.isVisible()) await expect(filters).toHaveAccessibleName(/1 filtre actif/);
  await notice.getByRole('button', { name: 'Réinitialiser les filtres' }).click();
  await expect(notice).toHaveCount(0);
  if (await filters.isVisible()) await expect(filters).toHaveAccessibleName('Filtres');
  if (await filters.isVisible()) await filters.click();
  await expect(status).toHaveValue('all');
  expectNoErrors(errors);
});

test('quest tracker on a phone: the region opens as a list, a quest opens its drawer, the map is one tap away; a deep link opens the map', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'below 640 px only; the desktop keeps the map');
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/tutoriel-guide');
  const list = page.getByRole('region', { name: /^Quêtes de / });
  await expect(list.getByRole('heading', { name: /^Disponibles · \d+$/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.react-flow__node-quest')).toHaveCount(0);
  await list.getByRole('button', { name: /Bien débuter/ }).first().click();
  const drawer = page.locator('aside[role="dialog"]');
  await expect(drawer).toBeVisible();
  await drawer.getByRole('button', { name: 'Fermer' }).click();
  await page.getByRole('button', { name: 'Carte', exact: true }).click();
  await expect(page.locator('.react-flow__node-quest').first()).toBeAttached();
  await page.getByRole('button', { name: 'Liste', exact: true }).click();
  await expect(list).toBeVisible();
  // locked and done quests start folded, with their count
  const locked = list.getByRole('button', { name: /Verrouillées · \d+/ });
  await expect(locked).toHaveAttribute('aria-expanded', 'false');
  const before = await list.getByRole('listitem').count();
  await locked.click();
  await expect(locked).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => list.getByRole('listitem').count()).toBeGreaterThan(before);
  await page.goto('/progression/quetes/9#quest:64'); // a deep link: map and drawer, as on the desktop
  await expect(drawer).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.react-flow__node-quest').first()).toBeAttached();
  await expect(page.getByRole('button', { name: 'Carte', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expectNoErrors(errors);
});

// The map's zoom (scale of the viewport) and whether a node lies wholly inside the map pane.
const mapFrame = (page: import('@playwright/test').Page, nodeSelector: string) => page.evaluate((sel) => {
  const m = /scale\(([\d.]+)\)/.exec((document.querySelector('.react-flow__viewport') as HTMLElement | null)?.style.transform ?? '');
  const pane = document.querySelector('section[aria-label="Carte des quêtes"]')!.getBoundingClientRect();
  const inside = [...document.querySelectorAll(sel)].some((n) => {
    const r = n.getBoundingClientRect();
    return r.width > 0 && r.left >= pane.left && r.right <= pane.right && r.top >= pane.top && r.bottom <= pane.bottom;
  });
  return { zoom: m ? Number(m[1]) : 0, inside };
}, nodeSelector);

test('quest map on a phone: « Carte » opens on the first quest at a readable zoom (was ~55 %, 7 px names); a deep link still frames its quest', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'below 640 px only; the desktop framing is unchanged');
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/9');
  await expect(page.getByRole('region', { name: /^Quêtes de / })).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Carte', exact: true }).click();
  await expect(page.locator('.react-flow__node-quest').first()).toBeAttached({ timeout: 20_000 });
  // quest names are 12.5 px at zoom 1: at least 12 px on screen, with one quest wholly in view
  await expect.poll(async () => (await mapFrame(page, '.react-flow__node-quest')).zoom).toBeGreaterThanOrEqual(12 / 12.5);
  expect((await mapFrame(page, '.react-flow__node-quest')).inside).toBe(true);
  const name = page.locator('.react-flow__node-quest .line-clamp-2').first();
  expect(parseFloat(await name.evaluate((n) => getComputedStyle(n).fontSize))).toBe(12.5);
  await expect(page.locator('.react-flow__viewport')).not.toHaveAttribute('style', /NaN/);
  // framed near the top, not centred (a third of the pane was empty above it): its chain header and a margin above it
  const gap = await page.evaluate(() => {
    const pane = document.querySelector('section[aria-label="Carte des quêtes"] .react-flow')!.getBoundingClientRect();
    const tops = [...document.querySelectorAll('.react-flow__node-quest')].map((n) => n.getBoundingClientRect())
      .filter((r) => r.top >= pane.top && r.bottom <= pane.bottom && r.left >= pane.left && r.right <= pane.right).map((r) => r.top - pane.top);
    return { first: Math.min(...tops), height: pane.height };
  });
  expect(gap.first).toBeGreaterThanOrEqual(34);
  expect(gap.first).toBeLessThan(gap.height / 5);
  // the zoom buttons are 44 px tap targets on a phone (were 26 px)
  for (const b of await page.locator('.react-flow__controls-button').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  // a deep link frames its own quest, as before
  await page.goto('/progression/quetes/9#quest:64');
  await expect(page.locator('aside[role="dialog"]')).toBeVisible({ timeout: 20_000 });
  await expect.poll(async () => (await mapFrame(page, '.react-flow__node[data-id="quest:64"]')).inside).toBe(true);
  expect((await mapFrame(page, '.react-flow__node-quest')).zoom).toBeGreaterThanOrEqual(0.9);
  expectNoErrors(errors);
});

test('quest drawer: reward items open their item sheet', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/9#quest:1728'); // On se calme
  await expect(page.getByRole('link', { name: 'La Grosse Évasion', exact: true })).toHaveAttribute('href', /^\/encyclopedie\/objet\/17854-/, { timeout: 20_000 });
  expectNoErrors(errors);
});

test('quest drawer: a locked quest names the first quest of its chain the character can do now', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/3#quest:1976'); // Six pieds sous terre ← Ça tombe à l'eau ← Les principes d'Archie m'aident
  const way = page.getByTestId('next-on-the-way');
  await expect(way).toContainText('Il reste 2 étapes', { timeout: 20_000 });
  await way.getByRole('button', { name: /Les principes d'Archie m'aident/ }).click();
  await expect(page.getByRole('heading', { name: "Les principes d'Archie m'aident" })).toBeVisible();
  expectNoErrors(errors);
});

test('quest drawer: « Terminer avec ses prérequis » marks the branch picked at a « OU » choice, and undo restores it', async ({ page, isMobile }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/27#quest:1317'); // Malédiction ! needs La destinée, La fatalité or La rivalité
  const choices = page.getByTestId('way-choices');
  await expect(choices).toBeVisible({ timeout: 20_000 });
  await choices.getByRole('combobox').selectOption('quest:711'); // La fatalité
  // started: the sheet's status pill says « En cours », like the list and the button (it said its graph status)
  const drawer = page.locator('aside[role="dialog"]');
  const startedPill = drawer.getByTitle('Vous avez marqué cette quête comme commencée.');
  await drawer.getByRole('button', { name: 'Je l’ai commencée' }).click();
  await expect(startedPill).toHaveText('En cours');
  await drawer.getByRole('button', { name: 'Plus en cours' }).click();
  await expect(startedPill).toBeHidden();
  await page.getByRole('button', { name: 'Terminer avec ses prérequis' }).click();
  const toast = page.getByRole('status').filter({ hasText: 'et 1 prérequis marqués terminés' });
  await expect(toast).toBeVisible();
  // the toast names the quest in full, on up to two lines (was cut on one line at 375 px)
  expect(await toast.locator('span').first().evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  const saved = async (): Promise<string[]> => (await localStore(page)).characters[0]?.done ?? [];
  await expect.poll(saved).toEqual(expect.arrayContaining(['quest:711', 'quest:1317']));
  expect(await saved()).not.toContain('quest:710');
  if (isMobile) await page.locator('aside[role="dialog"]').getByRole('button', { name: 'Fermer' }).click(); // on a phone the drawer covers the toast
  await toast.getByRole('button', { name: 'Annuler' }).click();
  await expect.poll(saved).not.toContain('quest:711');
  expectNoErrors(errors);
});

test('quest map: Shift + right click on a quest behind a « OU » choice opens its drawer instead of marking the first branch', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Shift + right click needs a mouse and a keyboard');
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/quetes/27#quest:1317'); // the deep link centres the map on « Malédiction ! »
  await expect(page.getByTestId('way-choices')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('rf__node-quest:1317')).toBeInViewport();
  await page.locator('aside[role="dialog"]').getByRole('button', { name: 'Fermer' }).click();
  await expect(page.getByTestId('way-choices')).toBeHidden();
  await page.getByTestId('rf__node-quest:1317').click({ button: 'right', modifiers: ['Shift'] });
  await expect(page.getByTestId('way-choices')).toBeVisible();
  expect((await localStore(page)).characters[0]?.done ?? []).toEqual([]);
  expectNoErrors(errors);
});

test('quest tracker: the « En cours » list opens each quest marked in progress, in its own region', async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.addInitScript(([key, c]) => localStorage.setItem(key, JSON.stringify({ activeId: c.id, characters: [c] })),
    [STORE, character('cact', 'Encours', { level: 70, active: ['quest:18', 'quest:1958'] })] as const);
  await page.goto('/progression/quetes/astrub');
  const openList = async () => { if (isMobile) await page.getByRole('button', { name: 'Régions' }).click(); return page.getByRole('region', { name: 'Mes quêtes en cours' }); };
  let list = await openList();
  await expect(list).toContainText('En cours · 2', { timeout: 20_000 });
  await expect(page.getByRole('link', { name: /^Astrub.*1 quête en cours/ })).toBeVisible(); // the region row counts it
  // the profile box names the regions recommended for level 70, as links (the rows only carry a dot)
  const rec = page.locator('[data-testid="recommended-regions"]:visible'); // on a phone the hidden desktop sidebar holds a copy
  await expect(rec).toContainText(/Conseillées? au niv\. 70 :/);
  await expect(rec).not.toContainText('Frigost'); // half its quests are 120–190: not offered at 70 for its one level-1 quest
  await expect(rec.getByRole('link').first()).toHaveAttribute('href', /^\/progression\/quetes\//);
  await list.getByRole('button', { name: /Les principes d'Archie m'aident/ }).click(); // Astrub: the drawer opens in place
  await expect(page.getByRole('heading', { name: "Les principes d'Archie m'aident" })).toBeVisible();
  await expect(page).toHaveURL(/\/progression\/quetes\/astrub/);
  if (isMobile) await page.locator('aside[role="dialog"]').getByRole('button', { name: 'Fermer' }).click(); // on a phone the drawer covers the screen
  list = await openList();
  await list.getByRole('button', { name: /Wogew l'hewmite/ }).click(); // another region: that region opens on the quest
  await expect(page).toHaveURL(/#quest:18$/);
  await expect(page).not.toHaveURL(/\/astrub/);
  await expect(page.getByRole('heading', { name: "Wogew l'hewmite" })).toBeVisible({ timeout: 20_000 });
  expectNoErrors(errors);
});

test('quest tracker: the « En cours » box shows 5 quests, and a closed group header counts its quests in progress', async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  // 6 Almanax quests (« Annexes et événements », closed by default) and 6 Alignement Bonta quests (levels 31–36)
  const active = [1066, 953, 954, 955, 956, 957, 55, 56, 57, 58, 59, 60].map((id) => `quest:${id}`);
  await page.addInitScript(([key, c]) => localStorage.setItem(key, JSON.stringify({ activeId: c.id, characters: [c] })),
    [STORE, character('ccap', 'Plein', { level: 70, active })] as const);
  await page.goto('/progression/quetes/astrub');
  if (isMobile) await page.getByRole('button', { name: 'Régions' }).click();
  const list = page.getByRole('region', { name: 'Mes quêtes en cours' });
  await expect(list).toContainText('En cours · 12', { timeout: 20_000 });
  await expect(list.getByRole('listitem')).toHaveCount(5); // the seven highest levels wait behind the button
  await expect(list.getByRole('button', { name: /Cartes spéciales d'Amayiro/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^Incarnam/ })).toBeInViewport(); // the region list starts on the first screen
  await list.getByRole('button', { name: 'Voir les 7 autres' }).click();
  await expect(list.getByRole('button', { name: /Cartes spéciales d'Amayiro/ })).toBeVisible();
  await expect(list.getByRole('button', { name: 'Réduire la liste' })).toBeVisible();
  const side = page.getByRole('button', { name: /^Annexes et événements.*6 quêtes en cours/ });
  await expect(side).toHaveAttribute('aria-expanded', 'false');
  await side.click(); // open: the rows carry the count, not the header
  await expect(page.getByRole('link', { name: /^Almanax.*6 quêtes en cours/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Annexes et événements/ })).not.toContainText('●');
  expectNoErrors(errors);
});

test('quest drawer: each soul of « L\'éternelle moisson » opens its monster sheet', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/encyclopedie/archimonstres');
  await page.getByRole('link', { name: 'L\'éternelle moisson' }).first().click();
  const steps = page.getByRole('heading', { name: 'Étapes et objectifs' }).locator('xpath=following-sibling::ol');
  // a dungeon boss (regular sheet, not its Expéditions copy) and an archmonster, linked inside the objective text
  await expect(steps.getByRole('link', { name: 'Bouftou Royal', exact: true })).toHaveAttribute('href', /^\/encyclopedie\/monstre\/147-bouftou-royal$/, { timeout: 20_000 });
  await expect(steps.getByRole('link', { name: 'Meulou', exact: true })).toHaveAttribute('href', /^\/encyclopedie\/monstre\/232-meulou$/);
  await expect(steps.getByText('Rapporter 1 âme de Meulou à Assistante d\'Otomaï.')).toBeVisible();
  expectNoErrors(errors);
});

test('equipment cards say how to obtain the item (recipe or drops)', async ({ page }) => {
  await seedLocal(page); // level 50: the level-20 item passes the « portable à mon niveau » filter
  await page.goto('/equipement');
  await page.getByPlaceholder('Nom d’un objet…').fill('Coiffe du Bouftou');
  const card = page.locator('li', { has: page.getByRole('heading', { name: 'Coiffe du Bouftou', exact: true }) });
  await expect(card.getByText(/fabriqué par/)).toBeVisible();
  await expect(card.getByRole('link', { name: /Tailleur niv\. 20/ })).toBeVisible();
  // the name, the set and the ingredients open their encyclopaedia sheets
  await expect(card.getByRole('link', { name: 'Coiffe du Bouftou', exact: true })).toHaveAttribute('href', /^\/encyclopedie\/objet\/\d+-coiffe-du-bouftou$/);
  await expect(card.getByRole('link', { name: /Panoplie du Bouftou/ })).toHaveAttribute('href', /^\/encyclopedie\/panoplie\/\d+-/);
  await expect(card.locator('a[href^="/encyclopedie/objet/"]')).toHaveCount(3); // the name and its 2 recipe ingredients
});

test('class page: official description, class quests with links, linked achievements', async ({ page }) => {
  await page.goto('/personnage/sorts/huppermage');
  const overview = page.getByRole('region', { name: 'La classe Huppermage' });
  await expect(overview.getByText(/vénèrent la Balance Krosmique/)).toBeVisible(); // official description
  await expect(overview.getByRole('link', { name: "Les paroles s'envolent, les aigris restent" })).toHaveAttribute('href', /#quest:1677$/);
  await expect(overview.getByText(/Dopeul Huppermage/)).toBeVisible();
});

test('home page shows the Almanax of the day from the game calendar', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(page.getByText('Almanax du jour')).toBeVisible();
  await expect(page.getByText(/Offrande : \d+ × /)).toBeVisible();
  await expect(page.getByText('Prochains jours')).toBeVisible();
  // the day's offering quest opens its sheet on the quest map
  const quest = page.getByRole('link', { name: /^Offrande à / }).first();
  const name = (await quest.textContent())!;
  await quest.click();
  await expect(page).toHaveURL(/\/progression\/quetes\/almanax#quest:\d+$/);
  await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 20_000 });
  expectNoErrors(errors);
});

test('home « Prochain Dofus »: a locked Dofus quest names the first quest of its chain the character can do now', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/');
  const next = page.getByTestId('dofus-next-step'); // new character: Dofawa, « On marche sur des œufs » is locked
  await expect(next).toContainText('À faire dès maintenant', { timeout: 20_000 });
  const name = (await next.locator('span.text-sm').textContent())!;
  await next.click();
  await expect(page).toHaveURL(/\/progression\/quetes\/[^#]+#quest:\d+$/);
  await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 20_000 });
  expectNoErrors(errors);
});

test('Dofus page: a locked Dofus source names the first quest of its chain the character can do now', async ({ page }) => {
  await seedLocal(page);
  const errors = collectErrors(page);
  await page.goto('/progression/dofus');
  const next = page.getByTestId('dofus-card-next-step').first();
  await expect(next).toContainText('À faire dès maintenant', { timeout: 20_000 });
  const name = (await next.locator('span.block.truncate').last().textContent())!;
  await next.click();
  await expect(page).toHaveURL(/\/progression\/quetes\/[^#]+#quest:\d+$/);
  await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 20_000 });
  expectNoErrors(errors);
});

test('Dofus page on a phone: no sideways scroll, and an egg where an icon file is missing', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/ankama/items/**', (r) => r.fulfill({ status: 404, body: '' })); // as where the icons were never downloaded
  await page.goto('/progression/dofus');
  await expect(page.getByTestId('dofus-card-egg').first()).toBeVisible({ timeout: 20_000 });
  // the page scrolls inside its own container, not the document
  const scroller = page.locator('ul.grid').first().locator('xpath=ancestor::div[contains(@class,"overflow-y-auto")][1]');
  expect(await scroller.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('Compagnon page: the in-browser tools come before Windows pairing below 768 px, after it on desktop', async ({ page }) => {
  for (const [width, toolsFirst] of [[375, true], [1280, false]] as const) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/compagnon');
    const tools = page.getByRole('heading', { name: 'Vos outils, par-dessus le jeu' });
    const pairing = page.getByText('Compagnon Windows', { exact: true });
    await expect(pairing).toBeVisible({ timeout: 20_000 });
    const [t, p] = [(await tools.boundingBox())!.y, (await pairing.boundingBox())!.y];
    expect(t < p, `at ${width} px`).toBe(toolsFirst);
    // keyboard and screen-reader order (the markup) match what is seen
    await expect.poll(() => tools.evaluate((h) => {
      const pair = [...document.querySelectorAll('main *')].find((e) => e.textContent?.trim() === 'Compagnon Windows')!;
      return Boolean(h.compareDocumentPosition(pair) & Node.DOCUMENT_POSITION_FOLLOWING);
    }), { message: `DOM order at ${width} px` }).toBe(toolsFirst);
  }
});

test('quest list header: the region progress bar is readable at 375 px and on desktop (was a 12 px sliver)', async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/progression/quetes');
    const bar = page.locator('header [role=progressbar]').first();
    await expect(bar).toBeVisible({ timeout: 20_000 });
    expect((await bar.boundingBox())!.width, `bar at ${width} px`).toBeGreaterThanOrEqual(64);
  }
});

test('Succès title band on a phone: the line under the title is shown whole (was cut with an ellipsis)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/progression/succes');
  const line = page.locator('header').getByText('Aucun personnage : la progression reste dans ce navigateur.');
  await expect(line).toBeVisible({ timeout: 20_000 });
  expect(await line.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight + 1)).toBe(true);
});

test('Succès chips on a phone are 44 px tap targets (were 30 px and 26 px) and open their category', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/progression/succes');
  const main = page.getByRole('main');
  await expect(main.getByRole('button', { name: 'Exploration', exact: true })).toBeVisible({ timeout: 20_000 });
  for (const n of ['Quêtes', 'Exploration', 'Monstres', 'Donjons']) expect((await main.getByRole('button', { name: n, exact: true }).boundingBox())!.height, n).toBeGreaterThanOrEqual(44);
  expect(await sidewaysOverflow(page)).toEqual([]);
  await main.getByRole('button', { name: 'Donjons', exact: true }).click();
  const subs = page.getByRole('group', { name: 'Sous-catégories' });
  await expect(subs).toBeVisible({ timeout: 20_000 });
  for (const b of await subs.getByRole('button').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test('achievement rows on a phone: titles are shown whole, the status sits under the title (titles had 155 px and were cut)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/progression/succes?c=3&s=11');
  await expect(page.locator('li[id^="ach-"]').first()).toBeVisible({ timeout: 20_000 });
  const titles = page.locator('li[id^="ach-"] button > span.min-w-0 > span:first-child');
  const sizes = await titles.evaluateAll((els) => els.map((el) => ({ w: el.clientWidth, cut: el.scrollHeight > el.clientHeight + 1, name: el.textContent })));
  expect(sizes.length).toBeGreaterThan(5);
  expect(sizes.filter((s) => s.cut)).toEqual([]);
  expect(Math.min(...sizes.map((s) => s.w))).toBeGreaterThanOrEqual(180); // 195 at 375 px (measured), 155 before
  await expect(page.locator('li[id^="ach-"]').first().getByText(/· niv\. \d+/)).toBeVisible(); // the status line under the title
});

test('quest sheet on a phone: the close button is a 44 px touch target (was 26 px) and closes the sheet', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/progression/quetes#quest:18');
  await expect(page.getByRole('heading', { name: "Wogew l'hewmite" })).toBeVisible({ timeout: 20_000 });
  const close = page.locator('aside[role="dialog"]').getByRole('button', { name: 'Fermer' });
  // polled: the sheet rises in with a transform, which shrinks the box while it runs
  await expect.poll(async () => { const b = (await close.boundingBox())!; return Math.min(b.width, b.height); }).toBeGreaterThanOrEqual(43.5);
  await close.click();
  await expect(page.locator('aside[role="dialog"]')).toHaveCount(0);
});

test('character backup: export, wipe the browser, import the file back: the progress returns', async ({ page }) => {
  await page.addInitScript(([key, c]) => {
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(key, JSON.stringify({ activeId: c.id, characters: [c] })); }
  }, [STORE, character('cbackup', 'Sauvegardé', { done: ['quest:1', 'ach:2'], checklists: { archimonstres: [2554] } })] as const);
  const errors = collectErrors(page);
  await page.goto('/personnage');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter' }).click();
  const file = await (await download).path();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Nouveau personnage' })).toBeVisible();
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.getByRole('status').filter({ hasText: '1 personnage importé' })).toBeVisible();
  const saved = (await localStore(page)).characters as { name: string; done: string[]; checklists?: object }[];
  expect(saved.map((c) => [c.name, c.done, c.checklists])).toEqual([['Sauvegardé', ['quest:1', 'ach:2'], { archimonstres: [2554] }]]);
  expectNoErrors(errors);
});

test('Compte on a phone: two one-line tabs, « Mot de passe oublié ? » is a link under the login form (was a third tab that wrapped)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/compte');
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveText(['Connexion', 'Créer un compte'], { timeout: 20_000 });
  for (const t of await tabs.all()) expect(await t.evaluate((b) => b.scrollHeight <= parseFloat(getComputedStyle(b).lineHeight) * 1.5 + 16)).toBe(true);
  await page.getByRole('button', { name: 'Mot de passe oublié ?' }).click();
  await expect(page.getByRole('tab', { name: 'Connexion' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('input[type=password]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Recevoir un lien' })).toBeVisible();
  await page.getByRole('button', { name: 'Retour à la connexion' }).click();
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
});

test('home of a character with progress on a phone: no sideways scroll (a long truncated quest name widened the column to 559 px)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(([key, c]) => localStorage.setItem(key, JSON.stringify({ activeId: c.id, characters: [c] })),
    [STORE, character('cphone', 'Telephone', { level: 60, profile: { breed: 9, playstyle: 'pvm-solo', element: 'agility' } })] as const);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Donjons à votre niveau' })).toBeVisible({ timeout: 20_000 });
  await page.waitForLoadState('load');
  expect(await sidewaysOverflow(page)).toEqual([]);
});

test('no scroll box inside the page on a phone: the class choice and « Que faire à mon niveau » (were 448 and 288 px boxes)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const zobal = page.getByRole('button', { name: /Zobal/ });
  await zobal.click();
  const box = await page.locator('fieldset .grid').evaluate((el) => getComputedStyle(el).overflowY);
  expect(box).toBe('visible');
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeInViewport(); // the bar sticks to the bottom of the page
  await page.goto('/progression/niveau?niveau=60');
  const more = page.locator('button[aria-controls^="sugg-"]').first();
  await expect(more).toHaveAttribute('aria-expanded', 'false', { timeout: 20_000 });
  const list = page.locator(`[id="${await more.getAttribute('aria-controls')}"]`);
  expect(await list.evaluate((el) => getComputedStyle(el).overflowY)).toBe('visible');
  const shown = () => list.locator('li').evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent).length);
  expect(await shown()).toBe(6);
  await more.click();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  expect(await shown()).toBe(await list.locator('li').count());
  // zones: the first 3, then « Voir les N autres zones », so the dungeons come sooner (GUI « Next » 5, item 4)
  const zones = page.locator('#zones-list > *');
  const visibleZones = () => zones.evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent).length);
  expect(await visibleZones()).toBe(3);
  const allZones = page.getByRole('button', { name: /^Voir les \d+ autres zones$/ });
  await expect(allZones).toHaveAttribute('aria-expanded', 'false');
  expect((await allZones.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await allZones.click();
  await expect(page.getByRole('button', { name: 'Voir moins de zones' })).toHaveAttribute('aria-expanded', 'true');
  expect(await visibleZones()).toBe(await zones.count());
});

test('phone touch targets (GUI « Next » 6, items 1, 2, 4): encyclopedia type chips, breadcrumb links, level page jump line', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/encyclopedie');
  const chips = page.getByRole('group', { name: 'Type de fiche' });
  for (const b of await chips.getByRole('button').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect((await chips.boundingBox())!.height).toBeLessThan(50); // one row that scrolls sideways, not many lines
  expect(await sidewaysOverflow(page)).toEqual([]);
  const home = page.getByRole('navigation', { name: 'Fil d’Ariane' }).getByRole('link', { name: 'Accueil' });
  expect((await home.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.goto('/progression/niveau?niveau=45');
  const jump = page.getByRole('navigation', { name: 'Aller à' });
  await expect(jump).toBeVisible({ timeout: 20_000 });
  for (const b of await jump.getByRole('link').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await jump.getByRole('link', { name: 'Donjons' }).click();
  await expect(page.locator('#donjons')).toBeInViewport();
});

test('Progression pages of a character with progress on a phone: no sideways scroll (quests, open quest sheet, achievements, Dofus, level, scanner)', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(([key, c]) => localStorage.setItem(key, JSON.stringify({ activeId: c.id, characters: [c] })),
    [STORE, character('cprog', 'Progression', { level: 45, profile: { breed: 8 }, done: ['quest:18', 'ach:1678'], active: ['quest:164'] })] as const);
  for (const p of ['/progression/quetes', '/progression/quetes#quest:164', '/progression/succes', '/progression/dofus', '/progression/niveau', '/progression/scan']) {
    await page.goto(p);
    await page.waitForLoadState('networkidle');
    if (p.includes('#quest:')) await expect(page.locator('aside[role="dialog"]')).toBeVisible({ timeout: 20_000 });
    expect(await sidewaysOverflow(page), p).toEqual([]);
  }
});

// Tap targets on the main pages at 375 px. Fails under 24 px (WCAG 2.2, 2.5.8); lists what is under the
// 44 px goal of the UI UX Guidelines as an annotation, so each run shows the next small controls to fix.
// Not counted: links inside a sentence (inline, or a link in a <p>, even a flex one), visually hidden inputs, and a control inside a <label> (the label is the target).
test('tap targets on the main pages at 375 px: none under 24 px; those under 44 px are listed', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone sizes only');
  test.setTimeout(120_000);
  const under44: string[] = [];
  for (const p of ['/', '/progression/quetes', '/progression/succes', '/progression/dofus', '/progression/niveau', '/progression/scan', '/encyclopedie', '/metiers', '/builds', '/guides', '/compte', '/compagnon']) {
    await page.goto(p);
    await page.waitForLoadState('networkidle');
    const small = await page.evaluate(() => [...document.querySelectorAll('main :is(a[href], button, input, select, textarea, [role="button"])')].flatMap((el) => {
      if (getComputedStyle(el).display === 'inline' || el.classList.contains('sr-only') || (el.tagName === 'A' && el.parentElement?.tagName === 'P')) return [];
      const r = (el.closest('label') ?? el).getBoundingClientRect();
      if (!r.width || !r.height || r.height >= 44) return [];
      return [{ h: Math.round(r.height), name: (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.tagName).trim().slice(0, 40) }];
    }));
    expect(small.filter((s) => s.h < 24), p).toEqual([]);
    under44.push(...small.map((s) => `${p} ${s.h}px «${s.name}»`));
  }
  test.info().annotations.push({ type: 'under 44 px', description: `${under44.length}: ${under44.slice(0, 40).join(' | ')}` });
});
