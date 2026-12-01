import type { Metadata } from 'next';
import { Skull } from 'lucide-react';
import Breadcrumbs from '../../../components/Breadcrumbs';
import ArchmonsterChecklist from '../../../components/encyclopedia/ArchmonsterChecklist';
import { latestDb } from '../../../src/load.ts';
import { loadArchmonsters } from '../../../src/encyclopedia.ts';
import { pageMeta } from '../../../src/seo.ts';

export const metadata: Metadata = pageMeta({
  title: 'Archimonstres DOFUS : liste et suivi des captures', path: '/encyclopedie/archimonstres',
  description: 'Tous les archimonstres de DOFUS 3 avec leurs niveaux, leurs zones et l’étape de quête qui demande leur âme. Cochez ceux que votre personnage a capturés.',
});

export default function Page() {
  const db = latestDb();
  const list = db ? loadArchmonsters(db) : [];
  return (
    <div className="h-full overflow-y-auto">
      <header className="relative isolate overflow-hidden border-b border-accent/25 bg-surface">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--color-sec-achievements)_35%,transparent),transparent_65%)]" />
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-3">
          <Breadcrumbs trail={[['Accueil', '/'], ['Encyclopédie', '/encyclopedie'], ['Archimonstres', '/encyclopedie/archimonstres']]} />
          <div className="mt-3 flex items-center gap-3">
            <Skull size={26} className="text-accent" aria-hidden />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#e9c784]">Encyclopédie</p>
              <h1 className="title-hero text-2xl text-white sm:text-[1.75rem]">Archimonstres</h1>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted">Les {list.length} monstres de la famille « Archimonstres » des fichiers du jeu, avec leurs niveaux, les zones où le jeu les place et l’étape de quête qui demande leur âme. Le monstre ordinaire qu’ils remplacent et leur fréquence d’apparition ne sont pas dans les données.</p>
        </div>
      </header>
      {list.length ? <ArchmonsterChecklist list={list} /> : <p className="p-8 text-sm text-muted">Base de jeu absente : lancez l’import.</p>}
    </div>
  );
}
