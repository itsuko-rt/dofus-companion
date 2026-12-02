import type { Metadata } from 'next';
import { ScrollText } from 'lucide-react';
import { PageHero, SECTION } from '../../../components/ui';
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
      <PageHero color={SECTION.achievements} width="max-w-6xl" trail={[['Accueil', '/'], ['Encyclopédie', '/encyclopedie'], ['Avis de recherche', '/encyclopedie/avis-de-recherche']]}
        icon={<ScrollText size={26} className="text-accent" aria-hidden />} kicker="Encyclopédie" title="Avis de recherche">
        <p className="max-w-2xl text-sm text-muted">Les {list.length} monstres des familles « Avis de recherche… » des fichiers du jeu, avec leur série, leurs niveaux, les zones où le jeu les place et leur quête « On recherche … » quand son nom correspond. Les niveaux sont ceux des fichiers, y compris ceux des Dimensions au-delà de 200.</p>
      </PageHero>
      {list.length
        ? <ArchmonsterChecklist list={list} kind="avis-de-recherche" verb="vaincu" placeholder="Ex. Qil Bil, Frigost…" questLabel="Quête" />
        : <p className="p-8 text-sm text-muted">Base de jeu absente : lancez l’import.</p>}
    </div>
  );
}
