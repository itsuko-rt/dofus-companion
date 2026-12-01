import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderObjective, type ObjectiveLookups } from '../src/objectives.ts';
import { existsSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { CHECKED_PAGES, matchGuides, nameKey, slugKey } from '../src/guides.ts';
import { latestDb } from '../src/load.ts';
import { dataSkip } from './game-data.ts';

const T: Record<number, string> = {
  1: 'Aller voir #1', 3: 'Ramener à #1 : x#3 #2', 14: 'Vaincre x#2 #1', 12: 'Rapporter #3 âme de #2 à #1.', 16: 'Vaincre x#2 #1 sur la carte #3 en un seul combat',
};
const L: ObjectiveLookups = {
  template: (t) => T[t],
  npc: (id) => ({ 2894: 'Caporale Mynerve' } as Record<number, string>)[id],
  item: (id) => ({ 1746: 'Plume de Tofu' } as Record<number, string>)[id],
  monster: (id) => ({ 68: 'Bouftou' } as Record<number, string>)[id],
  subarea: () => undefined, text: () => undefined,
};

test('objectives read like the game', () => {
  assert.equal(renderObjective(1, [2894], L), 'Aller voir Caporale Mynerve');
  assert.equal(renderObjective(3, [2894, 1746, 5], L), 'Ramener à Caporale Mynerve: x5 Plume de Tofu');
  assert.equal(renderObjective(14, [68, 5], L), 'Vaincre x5 Bouftou');
  assert.equal(renderObjective(12, [999, 68, 1], L), 'Rapporter 1 âme de Bouftou à PNJ n°999.');
  assert.equal(renderObjective(16, [68, 1, 149165056], L), 'Vaincre x1 Bouftou sur la carte une carte précise en un seul combat');
  assert.equal(renderObjective(99, [], L), 'Objectif (type 99)');
});

test('DPLN slugs and quest names share a key', () => {
  assert.equal(slugKey('au-delagrave-du-mur.html'), 'au dela du mur');
  assert.equal(nameKey('Au-delà du mur'), 'au dela du mur');
  assert.equal(nameKey("Traître ou pas traître, telle est la question..."), 'traitre ou pas traitre telle est la question');
  assert.equal(slugKey('traicirctre-ou-pas-traicirctre-telle-est-la-question.html'), 'traitre ou pas traitre telle est la question');
});

test('only exact, unambiguous matches get a link', () => {
  const base = 'https://www.dofuspourlesnoobs.com/';
  const m = matchGuides(
    [{ id: 1, name: 'Au-delà du mur' }, { id: 2, name: 'Les chasseurs' }, { id: 3, name: 'Inconnue' }, { id: 4, name: 'Doublon' }],
    [`${base}au-delagrave-du-mur.html`, `${base}les-chasseurs.html`, `${base}doublon.html`, `${base}doublon-.html`],
  );
  assert.deepEqual(m, [{ questId: 1, url: `${base}au-delagrave-du-mur.html`, rule: 'exact' }, { questId: 2, url: `${base}les-chasseurs.html`, rule: 'exact' }]);
});

const base = 'https://www.dofuspourlesnoobs.com/';
const linkOf = (quests: string[], slugs: string[]) =>
  Object.fromEntries(matchGuides(quests.map((name, i) => ({ id: i, name })), slugs.map((s) => base + s)).map((g) => [quests[g.questId], `${g.rule} ${g.url.slice(base.length)}`]));

test('slug spellings: apostrophe dropped or written "rsquo", initials without dots', () => {
  assert.equal(slugKey('lrsquoetoile-du-sapik.html'), 'l etoile du sapik');
  assert.deepEqual(linkOf(["L'élite squelettique", "L'Étoile du Sapik", 'G.O. pardi !', "Qui sème le vent récolte l'Artempeth"],
    ['leacutelite-squelettique.html', 'lrsquoetoile-du-sapik.html', 'go-pardi.html', 'qui-seme-le-vent-recolte-l-artempeth.html']), {
    "L'élite squelettique": 'exact leacutelite-squelettique.html', "L'Étoile du Sapik": 'exact lrsquoetoile-du-sapik.html',
    'G.O. pardi !': 'exact go-pardi.html', "Qui sème le vent récolte l'Artempeth": 'exact qui-seme-le-vent-recolte-l-artempeth.html' });
});

test('variant: a plural « s » or a split number still matches, unless another quest reads the same', () => {
  assert.deepEqual(linkOf(['Crocs en jambe', 'Où est passée la 7e compagnie ?'], ['crocs-en-jambes.html', 'ougrave-est-passeacutee-la-7-e-compagnie.html']), {
    'Crocs en jambe': 'variant crocs-en-jambes.html', 'Où est passée la 7e compagnie ?': 'variant ougrave-est-passeacutee-la-7-e-compagnie.html' });
  // « Le dragon » and « Les dragons » are both quests: neither gets the page of the other
  assert.deepEqual(linkOf(['Le dragon', 'Les dragons'], ['les-dragon.html']), {});
  // short names stay exact: « Pious » does not take a « piou » page
  assert.deepEqual(linkOf(['Pious', 'Le grand dragon'], ['piou.html', 'le-grand-dragons.html']), { 'Le grand dragon': 'variant le-grand-dragons.html' });
});

test('series: one page spelling out the sibling quests links each of them, nothing else', () => {
  const quests = ['Kilukru pour touriste', 'Kilukru pour amateur', 'Kilukru pour spécialiste', 'Kilukru pour expert', 'Kilukru pour légende', 'Le dragon', 'Le cochon'];
  assert.deepEqual(linkOf(quests, ['kilukru-pour-touristeamateurspeacutecialisteexpert.html', 'le-dragoncochon.html']), Object.fromEntries(
    quests.slice(0, 4).map((q) => [q, 'series kilukru-pour-touristeamateurspeacutecialisteexpert.html']))); // one-word prefix « le »: no series
  assert.deepEqual(linkOf(['Kilukru pour touriste', 'Kilukru pour amateur'], ['kilukru-pour-touristeamateurexpert.html']), {}); // « expert » is no sibling
});

test('calendar: unlinked Almanax offerings get the single calendar page, nothing else does', () => {
  assert.deepEqual(linkOf(['Offrande à Moomoo', 'Offrande à Kosal', "L'offrande perdue", 'Le dragon'], ['offrande-agrave-kosal.html', 'calendrier-de-lalmanax.html']), {
    'Offrande à Moomoo': 'calendar calendrier-de-lalmanax.html', 'Offrande à Kosal': 'exact offrande-agrave-kosal.html' });
  assert.deepEqual(linkOf(['Offrande à Moomoo'], ['calendrier-de-lalmanax.html', 'calendrier-de-lalmanax-.html']), {}); // two calendar pages: no guess
});

test('checked: a page checked by hand links its quest only when unlinked, unambiguous and in the sitemap once', () => {
  assert.deepEqual(linkOf(['Premières armes', 'La fatalité', "L'amour est aveugle", 'Bienvenue au Krazybwork saloon'],
    ['premieres-armes.html', 'premiegraveres-armes.html', 'la-fatalite.html', 'la-fataliteacute-prologue.html']), {
    'Premières armes': 'checked premieres-armes.html', // two exact pages: the exact rule gives none, the checked one picks
    'La fatalité': 'exact la-fatalite.html' }); // an exact page wins; l-amour-aveugle and krazybwok are not in this sitemap
  assert.deepEqual(linkOf(['Premières armes', 'Premières armes'], ['premieres-armes.html', 'premiegraveres-armes.html']), {}); // two quests of that name: no guess
  assert.deepEqual(linkOf(['Premières armes'], ['premieres-armes.html', 'x/premieres-armes.html']), {}); // slug twice: no guess
});

test('real data: DPLN guide coverage of the quests (sitemap cache and game database)', { skip: dataSkip(latestDb()) || (!existsSync('data/raw/dpln-sitemap.xml') && 'no DPLN sitemap cache') }, () => {
  const db = new DatabaseSync(latestDb()!, { readOnly: true });
  const quests = db.prepare('SELECT id, name FROM quest WHERE name IS NOT NULL').all() as { id: number; name: string }[];
  db.close();
  const urls = [...readFileSync('data/raw/dpln-sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.startsWith(base));
  const m = matchGuides(quests, urls);
  const name = new Map(quests.map((q) => [q.id, q.name]));
  const by = (n: string) => m.find((g) => name.get(g.questId) === n);
  // 2026-12-01: 1,390 quests linked by exact titles alone, 1,571 of 1,984 with the spelling, variant and series rules
  assert.ok(m.length >= 1500, `only ${m.length} quests linked`);
  assert.equal(by("L'élite squelettique")?.rule, 'exact');
  assert.equal(by('Formation des première année')?.rule, 'variant');
  assert.equal(by('Kilukru pour expert')?.rule, 'series');
  assert.equal(m.filter((g) => g.rule === 'checked').length, Object.keys(CHECKED_PAGES).length, 'every page checked by hand is still in the sitemap');
  assert.equal(by('Premières armes')?.url, `${base}premieres-armes.html`);
  assert.equal(new Set(m.map((g) => g.questId)).size, m.length, 'one link per quest');
});
