import type { Metadata } from 'next';
import Link from 'next/link';
import { Skull } from 'lucide-react';
import Breadcrumbs from '../../../components/Breadcrumbs';
import { latestDb } from '../../../src/load.ts';
import { ITEMS_PER_PAGE, loadMonsterList, monsterFilterQuery, parseMonsterFilter } from '../../../src/encyclopedia.ts';
import { pageMeta } from '../../../src/seo.ts';

export const metadata: Metadata = pageMeta({
  title: 'Monstres DOFUS par race et par niveau', path: '/encyclopedie/monstres',
  description: 'Tous les monstres de DOFUS 3 filtrés par race (Bouftous, Tofus, Kwaks…) et par niveau, chacun relié à sa fiche : zones, butins, donjons et quêtes.',
});

const fmt = (n: number) => n.toLocaleString('fr-FR');
const field = 'rounded-lg border border-line bg-bg px-2.5 py-1.5 text-sm';
const levels = (lo: number | null, hi: number | null) => (lo == null ? 'niv. ?' : lo === hi ? `niv. ${lo}` : `niv. ${lo}–${hi}`);

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseMonsterFilter(await searchParams);
  const db = latestDb();
  const r = db ? loadMonsterList(db, f) : null;
  const pages = r ? Math.max(1, Math.ceil(r.total / ITEMS_PER_PAGE)) : 1;
  const pageHref = (page: number) => `/encyclopedie/monstres${monsterFilterQuery({ ...f, page })}`;
  const option = (x: { name: string; n: number }) => <option key={x.name} value={x.name}>{x.name} ({fmt(x.n)})</option>;
  return (
    <div className="h-full overflow-y-auto">
      <header className="relative isolate overflow-hidden border-b border-accent/25 bg-surface">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--color-sec-achievements)_35%,transparent),transparent_65%)]" />
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-3">
          <Breadcrumbs trail={[['Accueil', '/'], ['Encyclopédie', '/encyclopedie'], ['Monstres', '/encyclopedie/monstres']]} />
          <div className="mt-3 flex items-center gap-3">
            <Skull size={26} className="text-accent" aria-hidden />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#e9c784]">Encyclopédie</p>
              <h1 className="title-hero text-2xl text-white sm:text-[1.75rem]">Monstres par race et niveau</h1>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted">Les races et les niveaux sont ceux des fichiers du jeu ; un monstre apparaît si l’un de ses grades est dans la fourchette. « Toutes les races » laisse de côté les monstres de quête, archimonstres, avis de recherche, dopeuls et invocations : choisissez leur race pour les voir.</p>
          {r && (
            // a plain GET form: the filter lives in the URL, works without JavaScript and can be shared
            <form method="get" action="/encyclopedie/monstres" className="mt-4 flex flex-wrap items-end gap-3" aria-label="Filtrer les monstres">
              <label className="flex flex-col gap-1 text-xs text-muted">Race
                <select name="race" defaultValue={f.race ?? ''} className={`${field} max-w-[16rem]`}>
                  <option value="">Toutes les races</option>
                  <optgroup label="Population des zones">{r.races.filter((x) => x.regular).map(option)}</optgroup>
                  <optgroup label="Quêtes, archimonstres, avis, dopeuls, invocations">{r.races.filter((x) => !x.regular).map(option)}</optgroup>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs text-muted">Niveau min.
                <input type="number" name="min" min={1} defaultValue={f.min} className={`${field} w-20`} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-muted">Niveau max.
                <input type="number" name="max" min={1} defaultValue={f.max ?? ''} placeholder="aucun" className={`${field} w-20`} />
              </label>
              <button type="submit" className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-bg hover:brightness-110">Filtrer</button>
            </form>
          )}
        </div>
      </header>
      {!r ? <p className="p-8 text-sm text-muted">Base de jeu absente : lancez l’import.</p> : (
        <div className="mx-auto max-w-6xl px-4 py-6">
          <p className="mb-3 text-sm text-muted" role="status">
            {fmt(r.total)} monstre{r.total > 1 ? 's' : ''}{f.race ? ` de race « ${f.race} »` : ''}, {f.max == null ? `niveau ${f.min} et plus` : `niveaux ${f.min} à ${f.max}`}
            {pages > 1 && <> · page {Math.min(f.page, pages)} sur {fmt(pages)}</>}
          </p>
          {r.monsters.length === 0 ? <p className="text-sm text-muted">Aucun monstre pour ce filtre.</p> : (
            <ul className="grid overflow-hidden rounded-xl border border-line/80 bg-surface/60 sm:grid-cols-2 lg:grid-cols-3">
              {r.monsters.map((m) => (
                <li key={m.id}>
                  <Link href={m.href} className="flex items-center gap-2.5 px-3 py-1.5 text-sm hover:bg-surface-2/60">
                    <span className="min-w-0 flex-1"><span className="block truncate">{m.name}</span>{!f.race && m.race && <span className="block truncate text-xs text-faint">{m.race}</span>}</span>
                    <span className="shrink-0 text-xs tabular-nums text-faint">{levels(m.lo, m.hi)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {pages > 1 && (
            <nav aria-label="Pages" className="mt-4 flex items-center justify-center gap-4 text-sm">
              {f.page > 1 ? <Link href={pageHref(Math.min(f.page, pages) - 1)} className="text-accent underline-offset-2 hover:underline">← Précédente</Link> : <span className="text-faint">← Précédente</span>}
              {f.page < pages ? <Link href={pageHref(f.page + 1)} className="text-accent underline-offset-2 hover:underline">Suivante →</Link> : <span className="text-faint">Suivante →</span>}
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
