import type { Metadata } from 'next';
import { Skull } from 'lucide-react';
import { PageHero, SECTION } from '../../../components/ui';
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
      <PageHero color={SECTION.achievements} width="max-w-6xl" trail={[['Accueil', '/'], ['Encyclopédie', '/encyclopedie'], ['Archimonstres', '/encyclopedie/archimonstres']]}
        icon={<Skull size={26} className="text-accent" aria-hidden />} kicker="Encyclopédie" title="Archimonstres">
        <p className="max-w-2xl text-sm text-muted">Les {list.length} monstres de la famille « Archimonstres » des fichiers du jeu, avec leurs niveaux, les zones où le jeu les place et l’étape de quête qui demande leur âme. Le monstre ordinaire qu’ils remplacent et leur fréquence d’apparition ne sont pas dans les données.</p>
      </PageHero>
      {list.length ? <ArchmonsterChecklist list={list} /> : <p className="p-8 text-sm text-muted">Base de jeu absente : lancez l’import.</p>}
    </div>
  );
}
