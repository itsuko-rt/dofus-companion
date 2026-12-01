import type { Metadata } from 'next';
import { ScrollText } from 'lucide-react';
import Breadcrumbs from '../../../components/Breadcrumbs';
import ArchmonsterChecklist from '../../../components/encyclopedia/ArchmonsterChecklist';
import { latestDb } from '../../../src/load.ts';
import { loadWanted } from '../../../src/encyclopedia.ts';
import { pageMeta } from '../../../src/seo.ts';

export const metadata: Metadata = pageMeta({
  title: 'Avis de recherche DOFUS : liste et suivi', path: '/encyclopedie/avis-de-recherche',
  description: 'Toutes les cibles d’avis de recherche de DOFUS 3 avec leur série, leurs niveaux, leurs zones et leur quête « On recherche ». Cochez celles que votre personnage a vaincues.',
});

export default function Page() {
  const db = latestDb();
  const list = db ? loadWanted(db) : [];
  return (
    <div className="h-full overflow-y-auto">
      <header className="relative isolate overflow-hidden border-b border-accent/25 bg-surface">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--color-sec-achievements)_35%,transparent),transparent_65%)]" />
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-3">
          <Breadcrumbs trail={[['Accueil', '/'], ['Encyclopédie', '/encyclopedie'], ['Avis de recherche', '/encyclopedie/avis-de-recherche']]} />
          <div className="mt-3 flex items-center gap-3">
            <ScrollText size={26} className="text-accent" aria-hidden />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#e9c784]">Encyclopédie</p>
              <h1 className="title-hero text-2xl text-white sm:text-[1.75rem]">Avis de recherche</h1>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted">Les {list.length} monstres des familles « Avis de recherche… » des fichiers du jeu, avec leur série, leurs niveaux, les zones où le jeu les place et leur quête « On recherche … » quand son nom correspond. Les niveaux sont ceux des fichiers, y compris ceux des Dimensions au-delà de 200.</p>
        </div>
      </header>
      {list.length
        ? <ArchmonsterChecklist list={list} kind="avis-de-recherche" verb="vaincu" placeholder="Ex. Qil Bil, Frigost…" questLabel="Quête" />
        : <p className="p-8 text-sm text-muted">Base de jeu absente : lancez l’import.</p>}
    </div>
  );
}
