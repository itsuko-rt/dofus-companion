import type { Metadata } from 'next';
import Breadcrumbs from '../../components/Breadcrumbs';
import ProfessionsIndex from '../../components/professions/ProfessionsIndex';
import { PageHero } from '../../components/ui';
import { latestDb } from '../../src/load.ts';
import { pageMeta } from '../../src/seo.ts';
import { DOFHUB } from '../../src/community-links.ts';
import { loadJobs } from '../../src/professions.ts';

export const metadata: Metadata = pageMeta({
  title: 'Métiers',
  description: 'Tous les métiers de DOFUS : ressources débloquées niveau par niveau, zones de récolte, recettes et origine de chaque ingrédient, avec votre progression par personnage.',
  path: '/metiers',
});

export default function Page() {
  const db = latestDb();
  const jobs = db ? loadJobs(db) ?? [] : [];
  return (
    <div className="h-full overflow-y-auto">
      <PageHero color="#5b6236" kicker="Carnet du récolteur" title="Métiers">
        <p className="max-w-2xl text-sm text-white/80">Les ressources débloquées à chaque niveau, où les récolter et ce qu’on en fabrique, d’après les données officielles du jeu.</p>
      </PageHero>
      <div className="mx-auto max-w-4xl px-4 py-6">
        <Breadcrumbs trail={[['Accueil', '/'], ['Métiers', '/metiers']]} />
        <p className="mt-3 text-sm text-muted">Prix des ressources et rentabilité des fabrications : Atlas ne les calcule pas, voyez <a href={DOFHUB} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-2 hover:underline">DofHub</a> (site externe, nouvel onglet).</p>
        {jobs.length ? <div className="mt-4"><ProfessionsIndex jobs={jobs} /></div>
          : <p className="mt-4 text-sm text-muted">Données des métiers absentes : lancez <code>npm run import</code>.</p>}
      </div>
    </div>
  );
}
