import type { Metadata } from 'next';
import Link from 'next/link';
import { Package } from 'lucide-react';
import Breadcrumbs from '../../../components/Breadcrumbs';
import ItemIcon from '../../../components/encyclopedia/ItemImage';
import { latestDb } from '../../../src/load.ts';
import { ITEMS_PER_PAGE, itemFilterQuery, loadItemList, parseItemFilter } from '../../../src/encyclopedia.ts';
import { pageMeta } from '../../../src/seo.ts';

export const metadata: Metadata = pageMeta({
  title: 'Objets DOFUS par type et par niveau', path: '/encyclopedie/objets',
  description: 'Tous les objets de DOFUS 3 filtrés par type (anneaux, chapeaux, ressources, armes…) et par niveau, chacun relié à sa fiche : recette, butins et usages.',
});

const fmt = (n: number) => n.toLocaleString('fr-FR');
const field = 'rounded-lg border border-line bg-bg px-2.5 py-1.5 text-sm';

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseItemFilter(await searchParams);
  const db = latestDb();
  const r = db ? loadItemList(db, f) : null;
  const pages = r ? Math.max(1, Math.ceil(r.total / ITEMS_PER_PAGE)) : 1;
  const typeName = r?.types.find((t) => t.id === f.type)?.name;
  const pageHref = (page: number) => `/encyclopedie/objets${itemFilterQuery({ ...f, page })}`;
  return (
    <div className="h-full overflow-y-auto">
      <header className="relative isolate overflow-hidden border-b border-accent/25 bg-surface">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--color-sec-achievements)_35%,transparent),transparent_65%)]" />
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-3">
          <Breadcrumbs trail={[['Accueil', '/'], ['Encyclopédie', '/encyclopedie'], ['Objets', '/encyclopedie/objets']]} />
          <div className="mt-3 flex items-center gap-3">
            <Package size={26} className="text-accent" aria-hidden />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#e9c784]">Encyclopédie</p>
              <h1 className="title-hero text-2xl text-white sm:text-[1.75rem]">Objets par type et niveau</h1>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted">Les types et les niveaux sont ceux des fichiers du jeu. Chaque objet mène à sa fiche : recette, monstres qui le lâchent, usages. « Tous les types » laisse de côté les objets invisibles du jeu (minuteurs, outils de MJ).</p>
          {r && (
            // a plain GET form: the filter lives in the URL, works without JavaScript and can be shared
            <form method="get" action="/encyclopedie/objets" className="mt-4 flex flex-wrap items-end gap-3" aria-label="Filtrer les objets">
              <label className="flex flex-col gap-1 text-xs text-muted">Type
                <select name="type" defaultValue={f.type ?? ''} className={`${field} max-w-[16rem]`}>
                  <option value="">Tous les types</option>
                  {r.types.map((t) => <option key={t.id} value={t.id}>{t.name} ({fmt(t.n)})</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs text-muted">Niveau min.
                <input type="number" name="min" min={1} max={200} defaultValue={f.min} className={`${field} w-20`} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-muted">Niveau max.
                <input type="number" name="max" min={1} max={200} defaultValue={f.max} className={`${field} w-20`} />
              </label>
              <button type="submit" className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-bg hover:brightness-110">Filtrer</button>
            </form>
          )}
        </div>
      </header>
      {!r ? <p className="p-8 text-sm text-muted">Base de jeu absente : lancez l’import.</p> : (
        <div className="mx-auto max-w-6xl px-4 py-6">
          <p className="mb-3 text-sm text-muted" role="status">
            {fmt(r.total)} objet{r.total > 1 ? 's' : ''}{typeName ? ` de type « ${typeName} »` : ''}, niveaux {f.min} à {f.max}
            {pages > 1 && <> · page {Math.min(f.page, pages)} sur {fmt(pages)}</>}
          </p>
          {r.items.length === 0 ? <p className="text-sm text-muted">Aucun objet pour ce filtre.</p> : (
            <ul className="grid overflow-hidden rounded-xl border border-line/80 bg-surface/60 sm:grid-cols-2 lg:grid-cols-3">
              {r.items.map((i) => (
                <li key={i.id}>
                  <Link href={i.href} className="flex items-center gap-2.5 px-3 py-1.5 text-sm hover:bg-surface-2/60">
                    <ItemIcon iconId={i.iconId} size={28} />
                    <span className="min-w-0 flex-1"><span className="block truncate">{i.name}</span>{!f.type && i.type && <span className="block truncate text-xs text-faint">{i.type}</span>}</span>
                    <span className="shrink-0 text-xs tabular-nums text-faint">niv. {i.level}</span>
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
